export const PASTELS = [
  "peach",
  "lilac",
  "mint",
  "sky",
  "butter",
  "pink",
] as const;

export type Pastel = (typeof PASTELS)[number];

/** The CSS variable for a pastel, by name or by position (wraps around). */
export function pastel(color: Pastel | number) {
  const name =
    typeof color === "number" ? PASTELS[color % PASTELS.length] : color;
  return `var(--${name})`;
}
