"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { listen } from "@/lib/events";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./PixelGarden.module.css";

const MAX_SHOWN = 40;
const EGG_FLOWERS = 15;
const COLORS = ["pink", "lilac", "peach", "sky", "butter"];
const STEM = "M4 8h1v8H4zM2 11h2v1H2zM5 13h2v1H5z";
/** Pixel paths on a 9 × 16 grid */
const KINDS = [
  {
    petals:
      "M3 0h3v2H3zM0 3h2v3H0zM7 3h2v3H7zM3 7h3v1H3zM1 1h2v2H1zM6 1h2v2H6zM1 6h2v1H1zM6 6h2v1H6z",
    core: "M3 2h3v5H3zM2 3h5v3H2z",
  },
  {
    petals: "M2 2h5v5H2zM2 0h1v2H2zM4 1h1v1H4zM6 0h1v2H6z",
    core: "M3 3h3v3H3z",
  },
  {
    petals: "M3 1h3v1H3zM2 2h5v4H2zM3 6h3v1H3z",
    core: "M4 3h1v2H4z",
  },
];

type Flower = {
  id: number;
  /** Where the stem meets the ground, in % of the garden */
  x: number;
  y: number;
  /** Screen pixels per flower pixel */
  scale: number;
  color: string;
};

const LABELS = {
  hero: (n: number) =>
    n === 0
      ? "tap anywhere to grow a pixel flower ✿"
      : `${n} ${n === 1 ? "flower" : "flowers"} and counting ✿`,
  footer: (n: number) =>
    n === 0
      ? "plant something before you go ✿"
      : `thanks for planting ${n} ✿`,
};

type Props = {
  variant: "hero" | "footer";
  className: string;
  /** False leaves plain art that only flowers for the easter egg */
  plantable?: boolean;
  /** Whether the ® easter egg blooms here */
  blooms?: boolean;
  children?: ReactNode;
};

export default function PixelGarden({
  variant,
  className,
  plantable = true,
  blooms = false,
  children,
}: Props) {
  const garden = useRef<HTMLDivElement>(null);
  const [{ planted, flowers }, setState] = useState({
    planted: 0,
    flowers: [] as Flower[],
  });

  /** Without a spot, picks a random one near the ground. */
  function grow(spot?: { x: number; y: number }) {
    const { x, y } = spot ?? {
      x: 10 + Math.random() * 80,
      y: 60 + Math.random() * 30,
    };
    const scale = 3 + Math.floor(Math.random() * 3);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    setState((prev) => ({
      planted: prev.planted + 1,
      flowers: [
        ...prev.flowers,
        { id: prev.planted, x, y, scale, color },
      ].slice(-MAX_SHOWN),
    }));
  }

  function plant(event: MouseEvent<HTMLButtonElement>) {
    // Enter and Space also fire a click, but without a position
    if (event.detail === 0) return grow();
    const box = event.currentTarget.getBoundingClientRect();
    grow({
      x: ((event.clientX - box.left) / box.width) * 100,
      y: ((event.clientY - box.top) / box.height) * 100,
    });
  }

  useEffect(() => {
    if (!blooms) return;
    const timers = new Set<number>();
    const unlisten = listen("dharm:bloom", () => {
      const calm = prefersReducedMotion();
      const box = garden.current?.getBoundingClientRect();
      if (box && (box.bottom < 120 || box.top > window.innerHeight - 120)) {
        garden.current?.scrollIntoView({
          block: "center",
          behavior: calm ? "auto" : "smooth",
        });
      }
      for (let i = 0; i < EGG_FLOWERS; i++) {
        timers.add(window.setTimeout(() => grow(), calm ? 0 : i * 90));
      }
    });
    return () => {
      unlisten();
      timers.forEach((id) => clearTimeout(id));
    };
  }, [blooms]);

  return (
    <div ref={garden} className={`art ${styles.garden} ${className}`}>
      {flowers.map(({ id, x, y, scale, color }) => {
        const kind = KINDS[id % KINDS.length];
        const width = 9 * scale;
        const height = 16 * scale;
        return (
          <span
            key={id}
            className={styles.flower}
            aria-hidden="true"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width,
              height,
              margin: `-${height}px 0 0 -${width / 2}px`,
            }}
          >
            <svg
              width={width}
              height={height}
              viewBox="0 0 9 16"
              shapeRendering="crispEdges"
            >
              <path d={STEM} fill="var(--flower-stem)" />
              <path d={kind.petals} fill={`var(--flower-${color})`} />
              <path d={kind.core} fill={`var(--flower-${color}-core)`} />
            </svg>
          </span>
        );
      })}
      {plantable && (
        <>
          <button
            type="button"
            className={styles.soil}
            aria-label="Grow a pixel flower"
            onClick={plant}
          />
          <span
            className={`${styles.caption} ${styles[variant]}`}
            aria-live="polite"
          >
            {LABELS[variant](planted)}
          </span>
        </>
      )}
      {children && (
        <span className={`${styles.caption} ${styles.credit}`}>{children}</span>
      )}
    </div>
  );
}
