"use client";

import { type PointerEvent, type ReactNode, useState } from "react";
import styles from "./HoverPreview.module.css";

const WIDTH = 260;
const HEIGHT = 170;

type Props = {
  className: string;
  /** Background position of the dither art for each row */
  crops: string[];
  /** "center" sits on the cursor, "side" to the right of it */
  anchor: "center" | "side";
  /** Rows, each marked with data-preview={index} */
  children: ReactNode;
};

/** A tilted piece of dither art that trails the mouse over a list. */
export default function HoverPreview({ className, crops, anchor, children }: Props) {
  const [spot, setSpot] = useState({ shown: false, row: 0, x: 0, y: 0 });

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const row = (event.target as Element).closest<HTMLElement>("[data-preview]");
    const x = event.clientX - box.left + (anchor === "center" ? -WIDTH / 2 : 24);
    const y = event.clientY - box.top - HEIGHT / 2;
    setSpot((prev) => ({
      shown: prev.shown || row !== null,
      row: row ? Number(row.dataset.preview) : prev.row,
      // Kept inside the list so it never makes the page scroll sideways
      x: Math.min(x, box.width - WIDTH),
      y,
    }));
  }

  const { shown, row, x, y } = spot;
  return (
    <div
      className={`${styles.area} ${className}`}
      onPointerMove={follow}
      onPointerLeave={() => setSpot((prev) => ({ ...prev, shown: false }))}
    >
      {children}
      <div
        className={`art ${styles.preview}`}
        aria-hidden="true"
        style={{
          width: WIDTH,
          height: HEIGHT,
          backgroundPosition: crops[row],
          opacity: shown ? 1 : 0,
          transform: `translate(${x}px, ${y}px) rotate(${row % 2 ? 3 : -3}deg) scale(${shown ? 1 : 0.8})`,
        }}
      />
    </div>
  );
}
