"use client";

import { type FormEvent, useEffect, useState } from "react";
import { site } from "@/content/site";
import { MAX } from "@/lib/contact";
import styles from "./ContactForm.module.css";

const OFFLINE = "That didn't go through. Are you online?";

type State =
  | { step: "writing" | "sending" | "sent" }
  /** Nothing is lost: the message can still go out by email */
  | { step: "failed"; error: string; mailto: string };

/** A link that opens the visitor's email app with the message filled in. */
function mailtoLink(data: FormData) {
  const name = String(data.get("name"));
  const subject = encodeURIComponent(`Hello from ${name}`);
  const body = encodeURIComponent(
    `${data.get("message")}\n\n${name}\n${data.get("email")}`,
  );
  return `mailto:${site.email}?subject=${subject}&body=${body}`;
}

export default function ContactForm() {
  const [state, setState] = useState<State>({ step: "writing" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
    } catch {
      // Clipboard blocked: the address is still in the list beside the form.
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.step === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const fail = (error: string) =>
      setState({ step: "failed", error, mailto: mailtoLink(data) });

    setState({ step: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (response.ok) {
        form.reset();
        setState({ step: "sent" });
      } else {
        const { error } = await response.json();
        fail(error);
      }
    } catch {
      fail(OFFLINE);
    }
  }

  return (
    <form className={styles.form} onSubmit={send}>
      <label>
        Your name
        <input
          name="name"
          autoComplete="name"
          placeholder="Ada Lovelace"
          maxLength={MAX.name}
          required
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          maxLength={MAX.email}
          required
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          rows={5}
          placeholder="Tell me about the role, the project or the idea."
          maxLength={MAX.message}
          required
        />
      </label>
      {/* A trap for spam bots, which fill in every field they find */}
      <div className={styles.trap} aria-hidden="true">
        <label>
          Leave this empty
          <input name="trap" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className={styles.actions}>
        <button
          type="submit"
          data-snow
          className={styles.send}
          aria-disabled={state.step === "sending"}
        >
          {state.step === "sending" ? "Sending…" : "Send message"}
        </button>
        <button
          type="button"
          data-snow
          className={styles.copy}
          onClick={copyEmail}
        >
          <span aria-live="polite">{copied ? "Copied ✓" : "Copy email"}</span>
        </button>
      </div>
      <p role="status" className={styles.status}>
        {state.step === "sent" && "Sent ✿ Thanks for writing!"}
        {state.step === "failed" && (
          <>
            {state.error}{" "}
            <a href={state.mailto}>Send it from your email app instead</a>
          </>
        )}
      </p>
    </form>
  );
}
