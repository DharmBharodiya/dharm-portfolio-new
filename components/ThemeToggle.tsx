"use client";

import { useLayoutEffect } from "react";
import { applyTheme, getSavedTheme } from "@/lib/theme";
import { toggleThemeFrom } from "@/lib/theme-transition";
import styles from "./ThemeToggle.module.css";

const MOON =
  "M2 0h3v1H2zM1 1h2v1H1zM0 2h2v3H0zM1 5h2v1H1zM2 6h3v1H2zM5 5h2v1H5z";
const SUN =
  "M3 0h1v1H3zM3 6h1v1H3zM0 3h1v1H0zM6 3h1v1H6zM2 2h3v3H2zM1 1h1v1H1zM5 1h1v1H5zM1 5h1v1H1zM5 5h1v1H5z";

function Face({ className, glyph, label }: Record<"className" | "glyph" | "label", string>) {
  return (
    <span className={`${styles.face} ${className}`}>
      <span className={styles.icon}>
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 7 7"
          shapeRendering="crispEdges"
        >
          <path d={glyph} fill="currentColor" />
        </svg>
      </span>
      {label}
    </span>
  );
}

export default function ThemeToggle() {
  // In dev, Strict Mode resets <html> to its JSX attributes. No-op in production.
  useLayoutEffect(() => {
    const saved = getSavedTheme();
    if (saved) applyTheme(saved);
  }, []);

  // Both faces are rendered and CSS shows the right one, so the server never
  // has to guess the theme.
  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={(event) => toggleThemeFrom(event.currentTarget)}
      aria-label="Switch light or dark mode"
    >
      <Face className={styles.dark} glyph={MOON} label="dark" />
      <Face className={styles.light} glyph={SUN} label="light" />
    </button>
  );
}
