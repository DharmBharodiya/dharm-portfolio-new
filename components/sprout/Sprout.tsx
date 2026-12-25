"use client";

import { usePathname } from "next/navigation";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { Turn } from "@/lib/sprout/gemini";
import { suggestionsFor } from "@/lib/sprout/pages";
import SproutIcon from "./SproutIcon";
import styles from "./Sprout.module.css";

type Message = Turn & {
  id: number;
  /** Greetings and errors are shown, but not sent back as conversation */
  aside?: boolean;
};

const GREETING: Message = {
  id: 0,
  who: "sprout",
  aside: true,
  text: "Hi! I'm Sprout. I've read Dharm's projects, gallery, blog and everything on this site. Ask me anything about him.",
};

const OFFLINE = "I couldn't reach my roots. Check your connection and try again.";
const CUT_OFF = "…oh, I lost my train of thought. Ask me again?";

/** In the root layout, so a conversation carries on from page to page. */
export default function Sprout() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [question, setQuestion] = useState("");
  /** "waiting" until the first words arrive, then "talking" */
  const [state, setState] = useState<"idle" | "waiting" | "talking">("idle");
  const nextId = useRef(1);
  const request = useRef<AbortController>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => () => request.current?.abort(), []);

  // Keep the newest words in view
  useEffect(() => {
    list.current?.scrollTo(0, list.current.scrollHeight);
  }, [messages, state, open]);

  // Ready to type, except on touch screens, where the keyboard would pop up
  useEffect(() => {
    if (open && window.matchMedia("(hover: hover)").matches) input.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    toggle.current?.focus();
  }

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || state !== "idle") return;

    const asked: Message = { id: nextId.current++, who: "visitor", text: trimmed };
    const replyId = nextId.current++;
    const say = (reply: string, aside = false) =>
      setMessages((prev) => [
        ...prev.filter(({ id }) => id !== replyId),
        { id: replyId, who: "sprout", text: reply, aside },
      ]);

    setMessages((prev) => [...prev, asked]);
    setQuestion("");
    setState("waiting");

    const controller = new AbortController();
    request.current = controller;
    let reply = "";
    try {
      const response = await fetch("/api/sprout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: pathname,
          turns: [...messages, asked]
            .filter(({ aside }) => !aside)
            .slice(-7)
            .map(({ who, text }) => ({ who, text })),
        }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const { error } = await response.json();
        say(error, true);
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += value;
        setState("talking");
        say(reply);
      }
    } catch {
      if (!controller.signal.aborted) {
        say(reply ? `${reply} ${CUT_OFF}` : OFFLINE, true);
      }
    } finally {
      setState("idle");
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(question);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && open) close();
  }

  // The private writing pages have their Publish button in this corner
  if (pathname.startsWith("/write")) return null;

  return (
    <div className={styles.sprout} onKeyDown={onKeyDown}>
      {open && (
        <div
          id="sprout"
          role="dialog"
          aria-label="Sprout, Dharm's agent"
          className={styles.panel}
        >
          <div className={styles.head}>
            <span className={`${styles.badge} ${styles.bob}`}>
              <SproutIcon />
            </span>
            <span className={styles.who}>
              <span className={styles.name}>Sprout</span>
              <span className={styles.role}>
                Dharm&apos;s tiny agent · knows this whole site
              </span>
            </span>
            <button
              type="button"
              className={styles.close}
              aria-label="Close Sprout"
              onClick={close}
            >
              ×
            </button>
          </div>

          <div
            ref={list}
            className={styles.messages}
            role="log"
            aria-label="Conversation"
            aria-busy={state !== "idle"}
            tabIndex={0}
          >
            {messages.map(({ id, who, text }) => (
              <p key={id} className={who === "visitor" ? styles.visitor : undefined}>
                {text}
              </p>
            ))}
            {state === "waiting" && (
              <span className={`label ${styles.waiting}`}>sprouting an answer…</span>
            )}
          </div>

          <div className={styles.suggestions}>
            {suggestionsFor(pathname).map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => ask(suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>

          <form className={styles.form} onSubmit={onSubmit}>
            <input
              ref={input}
              aria-label="Ask Sprout"
              placeholder="Ask about Dharm…"
              autoComplete="off"
              maxLength={500}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
            />
            <button type="submit" aria-label="Send">
              ↑
            </button>
          </form>
          <p className={styles.notice}>
            AI answers can be wrong. Questions go to Google Gemini, so please
            don&apos;t share anything private.
          </p>
        </div>
      )}
      <button
        ref={toggle}
        type="button"
        data-snow
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={open ? "sprout" : undefined}
        onClick={() => setOpen(!open)}
      >
        <span className={`${styles.pot} ${styles.bob}`}>
          <SproutIcon />
        </span>
        {open ? "Close" : "Ask Sprout"}
      </button>
    </div>
  );
}
