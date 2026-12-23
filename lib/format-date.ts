/** "dec 15, 2026", or "dec 2026" when compact. Takes YYYY-MM-DD. */
export function formatDate(date: string, compact = false) {
  return new Date(date)
    .toLocaleDateString("en-US", {
      day: compact ? undefined : "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
    .toLowerCase();
}
