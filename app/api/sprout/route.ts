import type { NextRequest } from "next/server";
import savedIndex from "@/content/sprout-index.json";
import { createLimit } from "@/lib/limits";
import {
  DIMENSIONS,
  embed,
  EMBEDDING_MODEL,
  streamAnswer,
  type Turn,
} from "@/lib/sprout/gemini";
import { pageAt } from "@/lib/sprout/pages";
import { buildInstructions, NO_ANSWER } from "@/lib/sprout/prompt";
import { pageChunks, type SproutIndex, topChunks } from "@/lib/sprout/search";

const index = savedIndex as SproutIndex;
const checkLimits = createLimit({ name: "sprout", perHourEach: 20, perDayTotal: 400 });
const TOP_K = 5;
const MAX_TURNS = 7;
const MAX_QUESTION = 500;
const MAX_REPLY = 4000;
const MAX_BODY = 40_000;
const TIMEOUT = 25_000;

const RESTING = "Sprout is resting right now. The contact section reaches Dharm directly.";

function refuse(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers });
}

/** The page the visitor is on, if Sprout has notes about it. */
function readPage(body: unknown) {
  const sent = (body as { page?: unknown } | null)?.page;
  const page = typeof sent === "string" ? pageAt(sent) : null;
  return page && index.chunks.some(({ id }) => page.shows(id)) ? page : null;
}

/** The last few turns, starting and ending with the visitor, or null if malformed. */
function readTurns(body: unknown): Turn[] | null {
  const sent = (body as { turns?: unknown } | null)?.turns;
  if (!Array.isArray(sent)) return null;
  const turns: Turn[] = [];
  for (const turn of sent.slice(-MAX_TURNS)) {
    if (typeof turn?.text !== "string" || !turn.text.trim()) return null;
    if (turn.who !== "visitor" && turn.who !== "sprout") return null;
    if (turn.text.length > (turn.who === "visitor" ? MAX_QUESTION : MAX_REPLY)) {
      return null;
    }
    turns.push({ who: turn.who, text: turn.text.trim() });
  }
  while (turns[0]?.who === "sprout") turns.shift();
  return turns.at(-1)?.who === "visitor" ? turns : null;
}

export async function POST(request: NextRequest) {
  const raw = await request.text();
  let turns: Turn[] | null = null;
  let page: ReturnType<typeof readPage> = null;
  try {
    if (raw.length <= MAX_BODY) {
      const body: unknown = JSON.parse(raw);
      turns = readTurns(body);
      page = readPage(body);
    }
  } catch {
    // Not JSON: handled below
  }
  if (!turns) {
    return refuse(400, `Ask me something in up to ${MAX_QUESTION} characters.`);
  }

  // The index must come from the same model as the question's vector
  const indexed =
    index.chunks.length > 0 &&
    index.model === EMBEDDING_MODEL &&
    index.dimensions === DIMENSIONS;
  if (!process.env.GEMINI_API_KEY || !indexed) {
    console.error("Sprout is off: set GEMINI_API_KEY, then run `npm run sprout`.");
    return refuse(503, RESTING);
  }

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT)]);
  try {
    const verdict = await checkLimits(request.headers);
    if (!verdict.ok) {
      if (verdict.reason === "not-set-up") {
        console.error("Sprout is off: set the UPSTASH_REDIS_REST_* variables.");
        return refuse(503, RESTING);
      }
      return refuse(
        429,
        verdict.reason === "visitor"
          ? "That's a lot of questions! Give me a little while to grow new leaves, or ask Dharm in the contact section."
          : "I've answered all I can today. Come back tomorrow, or ask Dharm in the contact section.",
        { "Retry-After": String(verdict.retryAfter) },
      );
    }

    // Search with the previous question too, so "what stack did it use?" works
    const questions = turns.filter(({ who }) => who === "visitor").slice(-2);
    const [vector] = await embed(
      [questions.map(({ text }) => text).join("\n")],
      "QUESTION_ANSWERING",
      signal,
    );
    // The guide to the site, all of the visitor's page, then the closest of the rest
    const always = pageChunks(
      index.chunks,
      (id) => id.startsWith("note-pages-") || !!page?.shows(id),
    );
    const others = index.chunks.filter((chunk) => !always.includes(chunk));
    const instructions = buildInstructions(
      [...always, ...topChunks(vector, others, TOP_K)],
      page?.name,
    );

    // Wait for the first words, so a failure can still be a proper error
    const pieces = streamAnswer(instructions, turns, signal);
    const first = await pieces.next();

    const encoder = new TextEncoder();
    let left = false;
    const reply = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(first.done ? NO_ANSWER : first.value));
        if (first.done) controller.close();
      },
      async pull(controller) {
        try {
          const next = await pieces.next();
          if (next.done) controller.close();
          else controller.enqueue(encoder.encode(next.value));
        } catch (error) {
          if (left || request.signal.aborted) return;
          console.error("Sprout was cut off:", error);
          controller.error(error);
        }
      },
      async cancel() {
        left = true;
        await pieces.return(undefined);
      },
    });
    return new Response(reply, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error("Sprout couldn't answer:", error);
    return refuse(503, RESTING);
  }
}
