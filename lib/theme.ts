export type Theme = "dark" | "light";

const STORAGE_KEY = "theme";
const DEFAULT_THEME: Theme = "dark";

/**
 * Runs inline in <head>, before the body is parsed, so the first paint already
 * has the saved theme. It can't import anything, hence a string.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

/** The saved theme, or null if there is none (or storage is blocked). */
export function getSavedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

/** Flips whatever is on screen now, so it works even when storage is blocked. */
export function toggleTheme() {
  const current =
    document.documentElement.getAttribute("data-theme") ?? DEFAULT_THEME;
  const next: Theme = current === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage blocked: the choice still holds until the page is reloaded.
  }
}
