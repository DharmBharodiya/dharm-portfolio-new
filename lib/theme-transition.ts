import { prefersReducedMotion } from "./motion";
import { toggleTheme } from "./theme";

const DURATION = 1100;
/** Size of one dither pixel, and how far the edge spreads either way */
const CELL = 8;
const BAND = 150;
/** 4 × 4 Bayer matrix: the order in which pixels fill in as density rises */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ACCENTS = ["--lilac", "--pink", "--mint", "--peach", "--sky", "--butter"];

const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * Switches the theme with a circle that opens from the button. The browser
 * holds a picture of the old page while the new one is clipped to a growing
 * circle; a canvas on top breaks the circle's edge into pixels.
 */
export function toggleThemeFrom(button: HTMLElement) {
  if (!document.startViewTransition || prefersReducedMotion()) {
    toggleTheme();
    return;
  }

  // Left over if the last switch is still running; starting again ends it
  document.querySelector(".dither-canvas")?.remove();

  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach =
    Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    ) + BAND;

  const canvas = document.createElement("canvas");
  canvas.className = "dither-canvas";
  canvas.width = Math.ceil(window.innerWidth / CELL);
  canvas.height = Math.ceil(window.innerHeight / CELL);
  canvas.setAttribute("aria-hidden", "true");

  const oldBg = token("--bg");
  let switched = false;
  const transition = document.startViewTransition(() => {
    if (switched) return;
    switched = true;
    toggleTheme();
    document.body.append(canvas);
  });

  // The animation is a bonus: if the browser is too busy to start or finish it,
  // the theme still switches and the page never stays covered.
  const lateStart = window.setTimeout(() => {
    if (switched) return;
    switched = true;
    toggleTheme();
    transition.skipTransition();
  }, 600);
  const lateEnd = window.setTimeout(() => transition.skipTransition(), DURATION + 1500);

  transition.ready
    .then(() => {
      const reveal = document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${reach}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: DURATION,
          easing: "cubic-bezier(0.7, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
      drawEdge(canvas, reveal, { x, y, reach, oldBg });
    })
    // Skipped, for example in a background tab: the theme still switched
    .catch(() => {});
  const cleanUp = () => {
    clearTimeout(lateStart);
    clearTimeout(lateEnd);
    canvas.remove();
  };
  transition.finished.then(cleanUp, cleanUp);
}

function drawEdge(
  canvas: HTMLCanvasElement,
  reveal: Animation,
  { x, y, reach, oldBg }: { x: number; y: number; reach: number; oldBg: string },
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const { width, height } = canvas;
  const newBg = token("--bg");
  const accents = ACCENTS.map(token);

  function frame() {
    const progress = reveal.effect?.getComputedTiming().progress;
    context!.clearRect(0, 0, width, height);
    if (progress == null || !canvas.isConnected) return;

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        // Distance from the circle's edge: negative inside, positive outside
        const distance =
          Math.hypot(col * CELL + CELL / 2 - x, row * CELL + CELL / 2 - y) -
          progress * reach;
        if (Math.abs(distance) > BAND) continue;

        // Dense at the edge, thinning out. A pixel is drawn once the density
        // there passes its threshold in the matrix.
        const nearness = 1 - Math.abs(distance) / BAND;
        const threshold = (BAYER[(row & 3) * 4 + (col & 3)] + 0.5) / 16;
        if (threshold >= nearness * nearness * 0.92) continue;

        if (threshold < 0.14 * nearness) {
          context!.fillStyle = accents[(col * 3 + row * 5) % accents.length];
        } else {
          // Each side gets specks of the other theme
          context!.fillStyle = distance >= 0 ? newBg : oldBg;
        }
        context!.fillRect(col, row, 1, 1);
      }
    }
    requestAnimationFrame(frame);
  }
  frame();
}
