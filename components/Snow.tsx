"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Seasonal snowfall for the whole site.
 * - Only shows between SEASON_START and SEASON_END (Dec 1 → Jan 6 by default).
 * - Visitors can turn it off; the choice is saved in localStorage.
 * - Off automatically for prefers-reduced-motion.
 * - Pauses when the tab is hidden; fewer flakes on small screens.
 * - pointer-events: none, so it never blocks clicks.
 * - Snow settles on top of any element marked data-snow (footer, buttons, cards)
 *   and slowly melts away.
 */

const SEASON_START = { month: 11, day: 1 }; // Dec 1 (months are 0-based)
const SEASON_END = { month: 0, day: 6 }; // Jan 6
const STORAGE_KEY = "snow";
const PIXEL = true; // square "pixel" flakes to match the dithered style; false = soft round flakes
const SETTLE = true; // let snow pile up on elements marked data-snow
const BIN = 3; // width of one pile column in px
const MAX_PILE = 14; // tallest a pile can get in px
const LAND_CHANCE = 0.35; // share of flakes that stick when they hit a surface
const MELT = 0.12; // px per second

type Flake = {
  x: number;
  y: number;
  r: number; // size in px
  vy: number; // fall speed
  sway: number; // horizontal sway amplitude
  phase: number;
  alpha: number;
};

function inSeason(d = new Date()) {
  const m = d.getMonth();
  const day = d.getDate();
  const afterStart = m > SEASON_START.month || (m === SEASON_START.month && day >= SEASON_START.day);
  const beforeEnd = m < SEASON_END.month || (m === SEASON_END.month && day <= SEASON_END.day);
  // The season wraps around New Year, so either side counts.
  return afterStart || beforeEnd;
}

export default function Snow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [season, setSeason] = useState(false);

  // Decide on the client only (avoids hydration mismatches).
  useEffect(() => {
    const s = inSeason();
    setSeason(s);
    if (!s) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    setEnabled(!reduce && saved !== "off");
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = performance.now();
    let wind = 0;
    let targets: Element[] = [];
    const piles = new WeakMap<Element, Float32Array>();
    const refreshTargets = () => {
      targets = Array.from(document.querySelectorAll("[data-snow]"));
    };
    refreshTargets();
    const targetTimer = window.setInterval(refreshTargets, 1500);

    const pileFor = (el: Element, width: number) => {
      const bins = Math.max(1, Math.ceil(width / BIN));
      let p = piles.get(el);
      if (!p || p.length !== bins) {
        p = new Float32Array(bins);
        piles.set(el, p);
      }
      return p;
    };

    const makeFlake = (startAtTop: boolean): Flake => {
      const r = PIXEL ? 2 + Math.floor(Math.random() * 3) : 1 + Math.random() * 2.6;
      return {
        x: Math.random() * w,
        y: startAtTop ? -10 : Math.random() * h,
        r,
        vy: 18 + r * 14 + Math.random() * 18, // bigger flakes fall a bit faster
        sway: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.5,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(140, (w * h) / 11000)); // ~60 on phones, ~140 on desktops
      flakes = Array.from({ length: count }, () => makeFlake(false));
    };

    const color = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--snow").trim() || "#FFFFFF";

    let fill = color();
    // Re-read the colour when the theme changes.
    const observer = new MutationObserver(() => (fill = color()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05); // clamp so a background tab doesn't jump
      last = now;
      wind += (Math.sin(now / 4000) * 12 - wind) * 0.01; // slow gusts

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = fill;

      // surfaces that are on screen right now
      const surfaces = SETTLE
        ? targets
            .map((el) => ({ el, r: el.getBoundingClientRect() }))
            .filter(({ r }) => r.width > 0 && r.bottom > 0 && r.top < h && r.top > 0)
        : [];

      for (const f of flakes) {
        f.phase += dt * 1.2;
        const prevY = f.y;
        f.y += f.vy * dt;
        f.x += (Math.sin(f.phase) * f.sway + wind) * dt;

        // did it just reach the top of a surface (or the pile on it)?
        let landed = false;
        for (const { el, r } of surfaces) {
          if (f.x < r.left || f.x >= r.right) continue;
          const p = pileFor(el, r.width);
          const i = Math.min(p.length - 1, Math.floor((f.x - r.left) / BIN));
          const top = r.top - p[i];
          if (prevY + f.r <= top && f.y + f.r >= top) {
            if (Math.random() < LAND_CHANCE) {
              const add = f.r * 0.7;
              p[i] = Math.min(MAX_PILE, p[i] + add);
              if (i > 0) p[i - 1] = Math.min(MAX_PILE, p[i - 1] + add * 0.5);
              if (i < p.length - 1) p[i + 1] = Math.min(MAX_PILE, p[i + 1] + add * 0.5);
              landed = true;
            }
            break;
          }
        }
        if (landed || f.y > h + 10) Object.assign(f, makeFlake(true));
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;

        ctx.globalAlpha = f.alpha;
        if (PIXEL) {
          // snap to whole pixels for a crisp dithered look
          ctx.fillRect(Math.round(f.x), Math.round(f.y), f.r, f.r);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // draw and slowly melt the piles
      ctx.globalAlpha = 0.95;
      for (const { el, r } of surfaces) {
        const p = piles.get(el);
        if (!p) continue;
        for (let i = 0; i < p.length; i++) {
          if (p[i] <= 0) continue;
          p[i] = Math.max(0, p[i] - MELT * dt);
          const ph = Math.round(p[i]);
          if (ph < 1) continue;
          ctx.fillRect(Math.round(r.left + i * BIN), Math.round(r.top - ph), BIN, ph);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(targetTimer);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  if (!season) return null;

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {}
  };

  return (
    <>
      {enabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, zIndex: 250, pointerEvents: "none" }}
        />
      )}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={enabled}
        aria-label={enabled ? "Turn snow off" : "Turn snow on"}
        title={enabled ? "Turn snow off" : "Let it snow"}
        style={{
          position: "fixed",
          left: 20,
          bottom: 20,
          zIndex: 60,
          width: 44,
          height: 44,
          borderRadius: "50%",
          border: "1px solid var(--line)",
          background: "var(--card)",
          color: "var(--fg)",
          fontSize: 18,
          cursor: "pointer",
          boxShadow: "0 8px 24px rgba(0,0,0,.18)",
        }}
      >
        {enabled ? "❄" : "☁"}
      </button>
    </>
  );
}
