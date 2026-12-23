/** Messages between the header/footer (in the layout) and the page. */
type SiteEvent =
  /** ® clicked five times */
  | "dharm:bloom"
  /** "replay intro" clicked */
  | "dharm:replay-intro";

export function emit(event: SiteEvent) {
  window.dispatchEvent(new Event(event));
}

/** Starts listening and returns the function that stops. */
export function listen(event: SiteEvent, handler: () => void) {
  window.addEventListener(event, handler);
  return () => window.removeEventListener(event, handler);
}
