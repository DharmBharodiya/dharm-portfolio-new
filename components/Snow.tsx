"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./Snow.module.css";

/**
 * Seasonal snowfall for the whole site.
 * - Only shows between SEASON_START and SEASON_END (Dec 1 → Jan 6 by default).
 * - Visitors can turn it off; the choice is saved in localStorage.
 * - Off automatically for prefers-reduced-motion.
 * - Pauses when the tab is hidden; fewer flakes on small screens.
 * - pointer-events: none, so it never blocks clicks.
 * - Snow settles on top of any element marked data-snow (footer, buttons, cards)
 *   and slowly melts away. data-snow="bottom" is for the sticky header: nothing
 *   can be seen on top of it, so snow gathers along its bottom edge instead.
 * - Small things (buttons, chips, photos) start with a dusting and keep it longer.
 * - Moving the pointer over a pile brushes it off.
 * - data-snow-cover marks a sticky bar that hides what scrolls under it.
 */

const SEASON_START = { month: 11, day: 1 }; // Dec 1 (months are 0-based)
const SEASON_END = { month: 0, day: 6 }; // Jan 6
const STORAGE_KEY = "snow";
const PIXEL = true; // square "pixel" flakes to match the dithered style; false = soft round flakes
const SETTLE = true; // let snow pile up on elements marked data-snow
const BIN = 3; // width of one pile column in px
// share: how many of the flakes that hit it stick; melt: px per second
const WIDE = { share: 0.35, melt: 0.12 };
const SMALL = { share: 0.9, melt: 0.02 };
const SMALL_WIDTH = 460; // px
const DUSTING_SPEED = 5; // px per second, how fast the first snow appears
const BRUSH = 15; // px cleared on either side of the pointer
const MAX_PUFFS = 120;

const FLAKE =
  "M4 0h1v9H4zM0 4h9v1H0zM3 3h3v3H3zM1 1h1v1H1zM2 2h1v1H2zM7 1h1v1H7zM6 2h1v1H6zM1 7h1v1H1zM2 6h1v1H2zM7 7h1v1H7zM6 6h1v1H6z";
const CLOUD = "M3 1h3v1H3zM2 2h5v1H2zM1 3h7v1H1zM0 4h9v2H0zM1 6h7v1H1z";

type Flake = {
  x: number;
  y: number;
  r: number; // size in px
  vy: number; // fall speed
  sway: number; // horizontal sway amplitude
  phase: number;
  alpha: number;
};

/** Snow knocked loose by the pointer */
type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number };

/** Column heights in px, and what is still to appear of the first dusting. */
type Pile = { heights: Float32Array; dusting: Float32Array };

type Target = {
  el: HTMLElement;
  /** Snow gathers on the bottom edge (the header) */
  ledge: boolean;
  small: boolean;
  /** Tallest a pile can get in px */
  max: number;
  radius: number;
  /** Sticky bar this can scroll under */
  cover: HTMLElement | null;
};

type Surface = {
  target: Target;
  pile: Pile;
  /** Where snow lands: a line across the screen, which may be tilted */
  y: number;
  slope: number;
  left: number;
  right: number;
  /** How far below the line the pointer still brushes snow off */
  reach: number;
  /** Rounded corners, so snow follows the curve */
  radius: number;
};

/** How far a rounded corner has dropped, x px in from either side. */
function cornerDrop(x: number, width: number, radius: number) {
  const inset = radius - Math.min(x, width - x);
  return inset <= 0 ? 0 : radius - Math.sqrt(Math.max(0, radius * radius - inset * inset));
}

/** The line snow lies on at this x. */
function lineAt({ y, slope, left, right, radius }: Surface, x: number) {
  return y + slope * (x - left) + cornerDrop(x - left, right - left, radius);
}

/** Piles get lower where a rounded corner gets steeper. */
function maxAt({ target, left, right, radius }: Surface, x: number) {
  return radius ? target.max * (1 - cornerDrop(x - left, right - left, radius) / radius) : target.max;
}

function makePile(bins: number, target: Target, before?: Pile): Pile {
  const heights = new Float32Array(bins);
  const dusting = new Float32Array(bins);
  if (before) {
    // same thing, new width (a button whose text changed): keep its snow
    const scale = before.heights.length / bins;
    for (let i = 0; i < bins; i++) heights[i] = before.heights[Math.floor(i * scale)];
  } else if (target.small) {
    const phase = Math.random() * 6;
    for (let i = 0; i < bins; i++) {
      const drift = 0.45 + 0.3 * Math.sin(i / 5 + phase) + 0.15 * Math.sin(i / 2.3 + phase * 2);
      dusting[i] = target.max * Math.max(0, drift + (Math.random() - 0.5) * 0.15);
    }
  }
  return { heights, dusting };
}

function inSeason(d = new Date()) {
  const m = d.getMonth();
  const day = d.getDate();
  const afterStart = m > SEASON_START.month || (m === SEASON_START.month && day >= SEASON_START.day);
  const beforeEnd = m < SEASON_END.month || (m === SEASON_END.month && day <= SEASON_END.day);
  // The season wraps around New Year, so either side counts.
  return afterStart || beforeEnd;
}

export default function Snow() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [season, setSeason] = useState(false);

  // Decide on the client only (avoids hydration mismatches).
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!inSeason()) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch {}
      setSeason(true);
      setEnabled(!reduce && saved !== "off");
    });
    return () => cancelAnimationFrame(frame);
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
    let targets: Target[] = [];
    let surfaces: Surface[] = [];
    let puffs: Puff[] = [];
    let pointer: { x: number; y: number } | null = null;
    const piles = new WeakMap<HTMLElement, Pile>();
    const refreshTargets = () => {
      // leaves out sections the browser is skipping, so they stay skipped
      const visible = (selector: string) =>
        Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) =>
          el.checkVisibility({ contentVisibilityAuto: true })
        );
      const cover = visible("[data-snow-cover]")[0] ?? null;
      targets = visible("[data-snow]").map((el) => {
        const { offsetWidth: width, offsetHeight: height } = el;
        const ledge = el.dataset.snow === "bottom";
        const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        return {
          el,
          ledge,
          small: !ledge && width < SMALL_WIDTH,
          max: ledge ? 14 : height < 38 ? 6 : height < 60 ? 9 : width < SMALL_WIDTH ? 11 : 14,
          radius: ledge ? 0 : Math.min(radius, width / 2, height / 2),
          cover: cover?.contains(el) ? null : cover,
        };
      });
    };
    refreshTargets();
    const targetTimer = window.setInterval(refreshTargets, 1500);

    const pileFor = (target: Target) => {
      // offsetWidth, because a card that tilts on hover must not lose its snow
      const bins = Math.max(1, Math.ceil(target.el.offsetWidth / BIN));
      const before = piles.get(target.el);
      if (before?.heights.length === bins) return before;
      const pile = makePile(bins, target, before);
      piles.set(target.el, pile);
      return pile;
    };

    /** The surfaces that are on screen right now. */
    const findSurfaces = () => {
      const boxes = targets.map((target) => ({ target, r: target.el.getBoundingClientRect() }));
      const cover = targets.find((target) => target.cover)?.cover;
      const barBottom = cover?.getBoundingClientRect().bottom ?? 0;
      let headerBottom = 0;
      for (const { target, r } of boxes) if (target.ledge) headerBottom = Math.max(headerBottom, r.bottom);

      const found: Surface[] = [];
      for (const { target, r } of boxes) {
        const { el, ledge, max, radius } = target;
        if (r.width === 0 || r.top > h + 40) continue;
        // snow on things that scrolled under the header or a sticky bar is out of sight
        const hidden = ledge ? 0 : max + (target.cover ? Math.max(headerBottom, barBottom) : headerBottom);

        let { left, right } = r;
        let y = ledge ? r.bottom : r.top;
        let slope = 0;
        const { transform } = getComputedStyle(el);
        if (!ledge && transform !== "none") {
          // tilted: the top edge runs between two corners turned around the middle
          const { a, b } = new DOMMatrixReadOnly(transform);
          const halfW = el.offsetWidth / 2;
          const halfH = el.offsetHeight / 2;
          left = (r.left + r.right) / 2 - a * halfW + b * halfH;
          right = left + a * halfW * 2;
          y = (r.top + r.bottom) / 2 - b * halfW - a * halfH;
          slope = b / a;
        }
        if (Math.min(y, y + slope * (right - left)) <= hidden) continue;
        found.push({
          target, pile: pileFor(target), y, slope, left, right, radius,
          reach: ledge ? 8 : Math.min(r.height, 48),
        });
      }
      return found;
    };

    /** Whether a point is close enough to a surface's snow to brush it. */
    const touches = (surface: Surface, x: number, y: number) => {
      if (x < surface.left - BRUSH || x > surface.right + BRUSH) return false;
      const line = surface.y + surface.slope * (x - surface.left);
      return y > line - surface.target.max - 8 && y < line + surface.reach;
    };

    const brush = (x: number, y: number, push: number) => {
      for (const surface of surfaces) {
        if (!touches(surface, x, y)) continue;
        const { heights, dusting } = surface.pile;
        const from = Math.max(0, Math.floor((x - BRUSH - surface.left) / BIN));
        const to = Math.min(heights.length - 1, Math.floor((x + BRUSH - surface.left) / BIN));
        for (let i = from; i <= to; i++) {
          if (heights[i] >= 1 && puffs.length < MAX_PUFFS && Math.random() < 0.6) {
            const at = surface.left + i * BIN;
            puffs.push({
              x: at,
              y: lineAt(surface, at) - Math.random() * heights[i],
              vx: push + (Math.random() - 0.5) * 70,
              vy: -20 - Math.random() * 50,
              r: 2 + Math.floor(Math.random() * 2),
              life: 0.6 + Math.random() * 0.5,
            });
          }
          heights[i] = 0;
          dusting[i] = 0;
        }
      }
    };

    const onPointer = (event: PointerEvent) => {
      const { clientX: x, clientY: y } = event;
      const from = event.type === "pointermove" && pointer ? pointer : { x, y };
      const push = Math.max(-90, Math.min(90, (x - from.x) * 6));
      // a fast swipe skips pixels: sweep everything in between
      const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / BRUSH));
      for (let i = 1; i <= steps; i++) {
        brush(from.x + ((x - from.x) * i) / steps, from.y + ((y - from.y) * i) / steps, push);
      }
      pointer = { x, y };
    };
    const onPointerGone = () => (pointer = null);
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") pointer = null; // a finger that left the screen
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
      const sameWidth = w === window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // phones resize whenever the address bar slides away: keep the flakes
      if (sameWidth) return;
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

      surfaces = SETTLE ? findSurfaces() : [];

      for (const f of flakes) {
        f.phase += dt * 1.2;
        const prevY = f.y;
        f.y += f.vy * dt;
        f.x += (Math.sin(f.phase) * f.sway + wind) * dt;

        // did it just reach the top of a surface (or the pile on it)?
        let landed = false;
        for (const surface of surfaces) {
          if (f.x < surface.left || f.x >= surface.right) continue;
          const { heights: p } = surface.pile;
          const i = Math.min(p.length - 1, Math.floor((f.x - surface.left) / BIN));
          const top = lineAt(surface, f.x) - p[i];
          if (prevY + f.r <= top && f.y + f.r >= top) {
            // nothing settles where the pointer is resting
            const swept = pointer && Math.abs(f.x - pointer.x) < BRUSH && touches(surface, pointer.x, pointer.y);
            if (!swept && Math.random() < (surface.target.small ? SMALL : WIDE).share) {
              const add = f.r * 0.7;
              const max = maxAt(surface, f.x);
              p[i] = Math.max(p[i], Math.min(max, p[i] + add));
              if (i > 0) p[i - 1] = Math.max(p[i - 1], Math.min(max, p[i - 1] + add * 0.5));
              if (i < p.length - 1) p[i + 1] = Math.max(p[i + 1], Math.min(max, p[i + 1] + add * 0.5));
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
      for (const surface of surfaces) {
        const { heights, dusting } = surface.pile;
        const { melt } = surface.target.small ? SMALL : WIDE;
        for (let i = 0; i < heights.length; i++) {
          if (dusting[i] > 0) {
            const some = Math.min(dusting[i], DUSTING_SPEED * dt);
            dusting[i] -= some;
            heights[i] += some;
          }
          if (heights[i] <= 0) continue;
          heights[i] = Math.max(0, heights[i] - melt * dt);
          const x = surface.left + i * BIN;
          const ph = Math.round(Math.min(heights[i], maxAt(surface, x)));
          if (ph < 1) continue;
          ctx.fillRect(Math.round(x), Math.round(lineAt(surface, x) - ph), BIN, ph);
        }
      }

      // snow that was just brushed off tumbles down and fades
      puffs = puffs.filter((puff) => (puff.life -= dt) > 0);
      for (const puff of puffs) {
        puff.vy += 320 * dt;
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        ctx.globalAlpha = Math.min(1, puff.life * 2.5);
        ctx.fillRect(Math.round(puff.x), Math.round(puff.y), puff.r, puff.r);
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
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerGone);
    document.documentElement.addEventListener("pointerleave", onPointerGone);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(targetTimer);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerGone);
      document.documentElement.removeEventListener("pointerleave", onPointerGone);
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
      {enabled && <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} />}
      {/* The private writing pages have their Publish bar in this corner */}
      {!pathname.startsWith("/write") && (
        <button
          id="snow-toggle"
          type="button"
          className={styles.toggle}
          onClick={toggle}
          aria-label={enabled ? "Turn snow off" : "Turn snow on"}
          title={enabled ? "Turn snow off" : "Let it snow"}
        >
          {/* ❄ and ☁ as pixels: phones would swap the characters for emoji */}
          <svg width="18" height="18" viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
            <path d={enabled ? FLAKE : CLOUD} fill="currentColor" />
          </svg>
        </button>
      )}
    </>
  );
}
