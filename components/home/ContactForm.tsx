"use client";

import { type FormEvent, useEffect, useState } from "react";
import { site } from "@/content/site";
import styles from "./ContactForm.module.css";

/** Opens the visitor's email app with the message filled in. */
function composeEmail(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = String(data.get("name"));
  const subject = encodeURIComponent(`Hello from ${name}`);
  const body = encodeURIComponent(
    `${data.get("message")}\n\n${name}\n${data.get("email")}`,
  );
  window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
}

export default function ContactForm() {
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

  return (
    <form className={styles.form} onSubmit={composeEmail}>
      <label>
        Your name
        <input name="name" autoComplete="name" placeholder="Ada Lovelace" required />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          rows={5}
          placeholder="Tell me about the role, the project or the idea."
          required
        />
      </label>
      <div className={styles.actions}>
        <button type="submit" className={styles.send}>
          Send message
        </button>
        <button type="button" className={styles.copy} onClick={copyEmail}>
          <span aria-live="polite">{copied ? "Copied ✓" : "Copy email"}</span>
        </button>
      </div>
    </form>
  );
}
