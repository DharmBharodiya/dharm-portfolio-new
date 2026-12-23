import type { NextRequest } from "next/server";
import { site } from "@/content/site";
import { MAX } from "@/lib/contact";
import { createLimit } from "@/lib/limits";

const checkLimits = createLimit({ name: "contact", perHourEach: 5, perDayTotal: 50 });

/** Resend's test sender: it only delivers to the Resend account's own address */
const TEST_SENDER = "dharm® <onboarding@resend.dev>";
const MAX_BODY = 30_000;
const TIMEOUT = 10_000;

const FAILED = "That didn't go through, sorry.";

function refuse(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers });
}

function readMessage(raw: string) {
  if (raw.length > MAX_BODY) return null;
  let body: Record<string, unknown> | null;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  const field = (key: string) => {
    const value = body?.[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const message = {
    // The name goes into the subject line, so it stays on one line
    name: field("name").replace(/\s+/g, " "),
    email: field("email"),
    message: field("message"),
    trap: field("trap"),
  };
  const valid =
    message.name &&
    message.name.length <= MAX.name &&
    message.email.length <= MAX.email &&
    /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(message.email) &&
    message.message &&
    message.message.length <= MAX.message;
  return valid ? message : null;
}

export async function POST(request: NextRequest) {
  const message = readMessage(await request.text());
  if (!message) {
    return refuse(400, "Please check your name, email and message.");
  }
  // Only bots fill in the hidden field. Let them think it worked.
  if (message.trap) return Response.json({ ok: true });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("The contact form is off: set RESEND_API_KEY.");
    return refuse(503, FAILED);
  }

  try {
    const verdict = await checkLimits(request.headers);
    if (!verdict.ok) {
      if (verdict.reason === "not-set-up") {
        console.error("The contact form is off: set the UPSTASH_REDIS_REST_* variables.");
        return refuse(503, FAILED);
      }
      return refuse(429, "That's a lot of messages for one day.", {
        "Retry-After": String(verdict.retryAfter),
      });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || TEST_SENDER,
        to: site.email,
        // Replying in the inbox answers the visitor
        reply_to: message.email,
        subject: `Hello from ${message.name}`,
        text: `${message.message}\n\n${message.name}\n${message.email}`,
      }),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (!response.ok) {
      throw new Error(`Resend said ${response.status}: ${await response.text()}`);
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("The contact form couldn't send:", error);
    return refuse(503, FAILED);
  }
}
