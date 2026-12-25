"use client";

import { useState } from "react";
import styles from "./FlowerButton.module.css";

const MAX = 50;

/** Counts this visit's flowers only; nothing is stored or sent. */
export default function FlowerButton() {
  const [count, setCount] = useState(0);

  return (
    <button
      type="button"
      data-snow
      className={`chip ${styles.flower}`}
      onClick={() => setCount((n) => Math.min(n + 1, MAX))}
    >
      <span aria-hidden="true">✿</span>
      <span aria-live="polite">
        {count === 0
          ? "Leave a flower"
          : `${count} ${count === 1 ? "flower" : "flowers"}`}
      </span>
    </button>
  );
}
