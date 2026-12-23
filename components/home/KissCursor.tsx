"use client";

import { type PointerEvent, type ReactNode, useState } from "react";
import styles from "./KissCursor.module.css";

type Props = { id: string; className: string; children: ReactNode };

/** A section where 😘 trails the mouse. */
export default function KissCursor({ id, className, children }: Props) {
  const [kiss, setKiss] = useState({ seen: false, shown: false, x: 0, y: 0 });

  function follow(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    setKiss({
      seen: true,
      shown: true,
      // Kept inside the card so it never makes the page scroll sideways
      x: Math.min(event.clientX - box.left + 14, box.width - 48),
      y: event.clientY - box.top - 44,
    });
  }

  return (
    <section
      id={id}
      className={`${styles.area} ${className}`}
      onPointerMove={follow}
      onPointerLeave={() => setKiss((prev) => ({ ...prev, shown: false }))}
    >
      {/* Not there until the mouse is: loading the emoji font is slow */}
      {kiss.seen && (
        <span
          className={styles.kiss}
          aria-hidden="true"
          style={{
            opacity: kiss.shown ? 1 : 0,
            transform: `translate(${kiss.x}px, ${kiss.y}px) scale(${kiss.shown ? 1 : 0.4})`,
          }}
        >
          😘
        </span>
      )}
      {children}
    </section>
  );
}
