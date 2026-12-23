"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { listen } from "@/lib/events";
import styles from "./EasterEggs.module.css";

let greeted = false;

/** The console greeting, and the toast for finding the ® easter egg. */
export default function EasterEggs() {
  const [found, setFound] = useState(false);

  useEffect(() => {
    if (greeted) return;
    greeted = true;
    const color = getComputedStyle(document.documentElement).getPropertyValue(
      "--flower-lilac",
    );
    console.log(
      "%c✿ hey, curious one.",
      `font: 600 16px sans-serif; color: ${color}`,
    );
    console.log(
      `Since you're reading the console: I build things like this. Say hi → ${site.email}`,
    );
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    const unlisten = listen("dharm:bloom", () => {
      setFound(true);
      clearTimeout(timer);
      timer = window.setTimeout(() => setFound(false), 3200);
    });
    return () => {
      unlisten();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div role="status">
      {found && (
        <p className={styles.toast}>
          ✿ easter egg found: a little spring, just for you
        </p>
      )}
    </div>
  );
}
