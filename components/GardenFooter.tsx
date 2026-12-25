"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { listen } from "@/lib/events";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./GardenFooter.module.css";

/**
 * Pixel garden footer.
 * - Day/night art + critters switch with the site theme through CSS ([data-theme] on <html>).
 * - Tap the meadow to grow a pixel flower; click Sprout for a hop, a line and a flower.
 * - The ® easter egg blooms here on every page but Home, where the hero garden has it.
 * - Sizes scale on tablet/phone (see --k in the CSS module).
 * - Animations stop for prefers-reduced-motion (CSS); planting still works.
 */

type Flower = { id: number; x: number; y: number; s: number; kind: number; color: string };

const KINDS = [
  { petal: "M3 0h3v2H3zM0 3h2v3H0zM7 3h2v3H7zM3 7h3v1H3zM1 1h2v2H1zM6 1h2v2H6zM1 6h2v1H1zM6 6h2v1H6z", core: "M3 2h3v5H3zM2 3h5v3H2z" },
  { petal: "M2 2h5v5H2zM2 0h1v2H2zM4 1h1v1H4zM6 0h1v2H6z", core: "M3 3h3v3H3z" },
  { petal: "M3 1h3v1H3zM2 2h5v4H2zM3 6h3v1H3z", core: "M4 3h1v2H4z" },
];
const COLORS = ["pink", "lilac", "peach", "sky", "butter"];
const MAX_SHOWN = 60;
const EGG_FLOWERS = 15;
const SPROUT_LINES = ["hi! I grow when you plant things", "thank you ✿", "more flowers, please", "you found me!"];

export type SocialLink = { label: string; href: string };

// deterministic pseudo-random, so server and client render the same stars/fireflies.
// Rounded because browsers differ in the last digits of Math.sin.
const rnd = (i: number, m: number) =>
  Number((((Math.sin(i * 12.9898 + m * 78.233) * 43758.5453) % 1 + 1) % 1).toFixed(4));
const round = (n: number) => Number(n.toFixed(2));
const STARS = Array.from({ length: 14 }, (_, i) => ({ x: round(rnd(i, 1) * 96 + 2), y: round(rnd(i, 2) * 26 + 3), d: round(rnd(i, 3) * 3) }));
const FLIES = Array.from({ length: 12 }, (_, i) => ({ x: round(rnd(i, 4) * 90 + 5), y: round(rnd(i, 5) * 35 + 45), d: round(rnd(i, 6) * 6), e: round(rnd(i, 7) * 2.4) }));

function Bee() {
  return (
    <svg width="27" height="21" viewBox="0 0 9 7" shapeRendering="crispEdges" aria-hidden="true">
      <g className={styles.wing}>
        <path d="M2 0h2v2H2zM5 0h2v2H5z" fill="#FFFFFF" opacity=".85" />
      </g>
      <path d="M1 2h7v4H1z" fill="#F2C94C" />
      <path d="M3 2h1v4H3zM5 2h1v4H5zM8 3h1v2H8zM7 3h1v1H7z" fill="#2B2620" />
      <path d="M0 3h1v2H0z" fill="#E0B23A" />
    </svg>
  );
}

function Butterfly({ a, b }: { a: string; b: string }) {
  return (
    <svg className={styles.flap} width="27" height="24" viewBox="0 0 9 8" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M0 0h3v1H0zM0 1h4v2H0zM1 3h3v1H1zM5 0h3v1H5zM5 1h4v2H5zM5 3h3v1H5z" fill={a} />
      <path d="M1 4h3v2H1zM5 4h3v2H5z" fill={b} />
      <path d="M4 1h1v6H4zM3 0h1v1H3zM5 0h1v1H5z" fill="#3B3346" />
    </svg>
  );
}

function Cloud() {
  return (
    <svg width="120" height="48" viewBox="0 0 20 8" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M6 1h5v1H6zM4 2h9v1H4zM3 3h13v1H3zM1 4h18v2H1zM2 6h16v1H2z" fill="#FFFFFF" />
      <path d="M2 6h16v1H2zM1 5h18v1H1z" fill="#E6DEFF" />
    </svg>
  );
}

function SproutSprite() {
  return (
    <svg viewBox="0 0 10 12" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1 1h3v1H1zM2 2h3v1H2zM6 0h3v1H6zM5 1h3v1H5z" fill="#7FCB95" />
      <path d="M1 1h1v1H1zM8 0h1v1H8zM4 2h2v3H4z" fill="#509F75" />
      <path d="M1 5h8v1H1zM2 6h6v5H2z" fill="#FFC7AE" />
      <path d="M1 5h8v1H1z" fill="#F59A75" />
      <path d="M3 7h1v1H3zM6 7h1v1H6z" fill="#2B2620" />
      <path d="M4 9h2v1H4z" fill="#E77FA3" />
      <path d="M2 8h1v1H2zM7 8h1v1H7z" fill="#F7B2C8" />
    </svg>
  );
}

// [animation name, duration s, delay s, element, which theme]
const CRITTERS: [string, number, number, "bee" | [string, string], "day" | "night"][] = [
  ["beeA", 14, 2, "bee", "day"],
  ["beeB", 19, 7, "bee", "day"],
  ["flyA", 17, 0, ["#F7B2C8", "#FFD3E2"], "day"],
  ["flyB", 21, 5, ["#B9AEF2", "#DCD3FF"], "day"],
  ["flyC", 15, 9, ["#9CC7F0", "#CFE6FF"], "day"],
  ["flyB", 23, 3, ["#C9BEF2", "#EDB9CC"], "night"],
];

export default function GardenFooter({ socials, year }: { socials: SocialLink[]; year: number }) {
  const isHome = usePathname() === "/";
  const [{ planted, flowers }, setGarden] = useState({ planted: 0, flowers: [] as Flower[] });
  const [hop, setHop] = useState(false);
  const [said, setSaid] = useState(0);
  const hopTimer = useRef<number | undefined>(undefined);
  const gardenRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(hopTimer.current), []);

  const grow = (x: number, y: number) => {
    const width = gardenRef.current?.clientWidth ?? 1440;
    // whole-pixel scale keeps the sprite crisp; smaller on small screens
    const s = width < 600 ? 2 : width < 900 ? 3 : 3 + Math.floor(Math.random() * 2);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    setGarden((prev) => ({
      planted: prev.planted + 1,
      flowers: [
        ...prev.flowers,
        {
          id: prev.planted,
          x,
          y: Math.max(y, 58), // keep roots in the meadow
          s,
          kind: prev.planted % KINDS.length,
          color,
        },
      ].slice(-MAX_SHOWN),
    }));
  };

  useEffect(() => {
    if (isHome) return;
    const timers = new Set<number>();
    const unlisten = listen("dharm:bloom", () => {
      const calm = prefersReducedMotion();
      const box = gardenRef.current?.getBoundingClientRect();
      if (box && (box.bottom < 120 || box.top > window.innerHeight - 120)) {
        gardenRef.current?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
      }
      for (let i = 0; i < EGG_FLOWERS; i++) {
        timers.add(
          window.setTimeout(() => grow(10 + Math.random() * 80, 62 + Math.random() * 32), calm ? 0 : i * 90)
        );
      }
    });
    return () => {
      unlisten();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [isHome]);

  const plant = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const keyboard = e.clientX === 0 && e.clientY === 0;
    const x = keyboard ? 10 + Math.random() * 80 : ((e.clientX - r.left) / r.width) * 100;
    const y = keyboard ? 70 + Math.random() * 20 : ((e.clientY - r.top) / r.height) * 100;
    grow(x, y);
  };

  const poke = () => {
    setHop(true);
    setSaid((n) => n + 1);
    grow(44 + Math.random() * 12, 80 + Math.random() * 8);
    window.clearTimeout(hopTimer.current);
    hopTimer.current = window.setTimeout(() => setHop(false), 1400);
  };

  const n = planted;
  const label =
    n === 0 ? "plant a flower before you go ✿" : `${n} ${n === 1 ? "flower" : "flowers"} planted. the bees say thanks ✿`;

  return (
    <footer className={styles.footer}>
      <div ref={gardenRef} className={styles.garden}>
        {/* sky */}
        <div className={styles.dayOnly}>
          <div className={styles.cloud} style={{ top: "6%", animationDuration: "90s", animationDelay: "-20s" }}>
            <Cloud />
          </div>
          <div className={styles.cloud} style={{ top: "16%", animationDuration: "130s", animationDelay: "-80s", opacity: 0.8, transform: "scale(0.7)" }}>
            <Cloud />
          </div>
        </div>
        <div className={styles.nightOnly}>
          <svg className={styles.moon} width="54" height="54" viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M3 0h3v1H3zM1 1h7v1H1zM0 2h9v5H0zM1 7h7v1H1zM3 8h3v1H3z" fill="#F2E3A4" />
            <path d="M5 2h2v1H5zM2 5h1v1H2z" fill="#E3D38C" />
          </svg>
          {STARS.map((s, i) => (
            <span key={i} className={styles.star} style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `-${s.d}s` }} />
          ))}
        </div>

        <p className={styles.label} aria-live="polite">
          {label}
        </p>

        {/* art (plain <img>: tiny pixel PNGs scaled with image-rendering: pixelated) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={`${styles.art} ${styles.dayOnlyImg}`} src="/art/garden-day.png" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={`${styles.art} ${styles.nightOnlyImg}`} src="/art/garden-night.png" alt="" />

        <button type="button" className={styles.plantArea} onClick={plant} aria-label="Plant a pixel flower" />

        {flowers.map((f) => {
          const k = KINDS[f.kind];
          const w = 9 * f.s;
          const h = 16 * f.s;
          return (
            <span
              key={f.id}
              className={styles.flower}
              aria-hidden="true"
              style={{ left: `${f.x}%`, top: `${f.y}%`, width: w, height: h, margin: `-${h}px 0 0 -${Math.round(w / 2)}px` }}
            >
              <svg width={w} height={h} viewBox="0 0 9 16" shapeRendering="crispEdges">
                <path d="M4 8h1v8H4zM2 11h2v1H2zM5 13h2v1H5z" fill="var(--sprout-green)" />
                <path d={k.petal} fill={`var(--flower-${f.color})`} />
                <path d={k.core} fill={`var(--flower-${f.color}-core)`} />
              </svg>
            </span>
          );
        })}

        <div className={styles.critters} aria-hidden="true">
          {CRITTERS.map(([anim, dur, delay, kind, when], i) => (
            <div
              key={i}
              className={`${styles.critter} ${when === "day" ? styles.dayOnly : styles.nightOnly}`}
              style={{ animationName: styles[anim] ?? anim, animationDuration: `${dur}s`, animationDelay: `-${delay}s` }}
            >
              <span className={styles.bob}>
                <span className={styles.face} style={{ animationDuration: `${dur * 2}s`, animationDelay: `-${delay}s` }}>
                  {kind === "bee" ? <Bee /> : <Butterfly a={kind[0]} b={kind[1]} />}
                </span>
              </span>
            </div>
          ))}
          <div className={styles.nightOnly}>
            {FLIES.map((g, i) => (
              <span
                key={i}
                className={styles.firefly}
                style={{ left: `${g.x}%`, top: `${g.y}%`, animationDelay: `-${g.d}s, -${g.e}s` }}
              />
            ))}
          </div>
        </div>

        <div className={styles.sprout}>
          <span className={styles.tip} data-show={hop} aria-hidden="true">
            {SPROUT_LINES[said % SPROUT_LINES.length]}
          </span>
          <button type="button" onClick={poke} aria-label="Say hi to Sprout" className={`${styles.sproutBtn} ${hop ? styles.hop : styles.idle}`}>
            <SproutSprite />
          </button>
        </div>
      </div>

      <div className={styles.strip} data-snow>
        <span className={styles.left}>© {year} dharm bharodiya</span>
        <nav aria-label="Social links" className={styles.socials}>
          {socials.map((s, i) => (
            <span key={s.href} className={styles.socialItem}>
              {i > 0 && (
                <span aria-hidden="true" className={styles.dot}>
                  ·
                </span>
              )}
              <a className={styles.soc} href={s.href} {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                {s.label}
              </a>
            </span>
          ))}
        </nav>
        <span className={`${styles.right} ${styles.rainbow}`}>made with code &amp; colors ✿</span>
      </div>
    </footer>
  );
}
