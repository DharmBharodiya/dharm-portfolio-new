export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** "Crème brûlée, twice!" → "creme-brulee-twice" */
export function slugify(title: string) {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 70)
    .replace(/^-|-$/g, "");
}
