"use client";

import { useLayoutEffect, useState } from "react";
import { listen } from "@/lib/events";
import type { IntroStage } from "@/lib/intro";
import styles from "./Loader.module.css";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Parts of the dither art the little frame flicks through */
const CROPS = ["10% 40%", "45% 30%", "80% 60%", "25% 90%", "65% 100%", "95% 20%"];
const START = { count: 0, leaving: false };

/** The 000 → 100 intro. CSS shows it only while <html data-intro> says so. */
export default function Loader() {
  const [{ count, leaving }, setState] = useState(START);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const setStage = (stage: IntroStage) => {
      root.dataset.intro = stage;
    };
    let ticker: number | undefined;
    let timers: number[] = [];

    function stop() {
      clearInterval(ticker);
      timers.forEach(clearTimeout);
      timers = [];
    }

    function play() {
      stop();
      setStage("play");
      let n = 0;
      ticker = window.setInterval(() => {
        n = Math.min(100, n + 1 + Math.floor(Math.random() * 4));
        setState({ count: n, leaving: false });
        if (n < 100) return;
        clearInterval(ticker);
        timers = [
          window.setTimeout(() => {
            setState({ count: 100, leaving: true });
            setStage("reveal");
          }, 250),
          window.setTimeout(() => {
            setState(START);
            setStage("done");
          }, 1250),
        ];
      }, 45);
    }

    if (root.dataset.intro === "wait") play();
    const unlisten = listen("dharm:replay-intro", () => {
      window.scrollTo(0, 0);
      setState(START);
      play();
    });

    return () => {
      stop();
      unlisten();
      // Interrupted: start over next time Home shows. (Strict Mode does this too.)
      if (root.dataset.intro === "play") setStage("wait");
      else if (root.dataset.intro !== "wait") delete root.dataset.intro;
    };
  }, []);

  return (
    <div
      className={`${styles.loader} ${leaving ? styles.leaving : ""}`}
      aria-hidden="true"
    >
      <div
        className={`art ${styles.frame}`}
        style={{ backgroundPosition: CROPS[Math.floor(count / 9) % CROPS.length] }}
      />
      <span className={`label ${styles.top}`}>dharm® — mixing colors</span>
      <span className={`label ${styles.bottom}`}>
        engineering × art — stony brook, ny
      </span>
      <div className={styles.counter}>
        {[...String(count).padStart(3, "0")].map((digit, place) => (
          <span
            key={place}
            className={styles.reel}
            style={{ transform: `translateY(-${digit}em)` }}
          >
            {DIGITS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
