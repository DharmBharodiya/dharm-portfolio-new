"use client";

import Image from "next/image";
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  useLayoutEffect,
  useRef,
} from "react";
import type { Artwork } from "@/content/gallery";
import styles from "./Viewer.module.css";

type Props = {
  art: Artwork;
  /** 1 for the next piece, -1 for the previous one */
  onStep: (by: 1 | -1) => void;
  onClose: () => void;
};

/**
 * Full-screen viewer. A modal <dialog> keeps focus inside, closes on Escape
 * and hands focus back to the piece it was opened from.
 */
export default function Viewer({ art, onStep, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") onStep(1);
    if (event.key === "ArrowLeft") onStep(-1);
  }

  // Anywhere but the buttons closes it
  function onClick(event: MouseEvent) {
    if (!(event.target as Element).closest("button")) onClose();
  }

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label="Artwork viewer"
      onCancel={onClose}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      <button
        type="button"
        className={`${styles.button} ${styles.close}`}
        aria-label="Close viewer"
        onClick={onClose}
      >
        ×
      </button>
      <figure className={styles.figure}>
        <Image
          key={art.id}
          src={art.src}
          alt={art.alt}
          width={art.width}
          height={art.height}
          sizes={`(max-width: 1100px) 92vw, ${Math.min(art.width, 1100)}px`}
          loading="eager"
          className={styles.image}
          style={
            {
              "--width": `${art.width}px`,
              "--ratio": art.width / art.height,
            } as CSSProperties
          }
        />
        <figcaption className={styles.caption} aria-live="polite">
          <span className={styles.title}>{art.title}</span>
          <span className={styles.medium}>
            {art.category} · {art.medium}
          </span>
        </figcaption>
      </figure>
      <button
        type="button"
        className={`${styles.button} ${styles.previous}`}
        aria-label="Previous piece"
        onClick={() => onStep(-1)}
      >
        ←
      </button>
      <button
        type="button"
        className={`${styles.button} ${styles.next}`}
        aria-label="Next piece"
        onClick={() => onStep(1)}
      >
        →
      </button>
    </dialog>
  );
}
