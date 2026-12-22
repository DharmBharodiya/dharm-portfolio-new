import styles from "./Curtain.module.css";

/**
 * Covers the page in lilac, then lifts. Pure CSS: it plays whenever the page
 * it belongs to appears. Render it after <main>, because Next scrolls to a
 * page's first element on navigation and that shouldn't be a fixed one.
 */
export default function Curtain({ label }: { label: string }) {
  return (
    <div className={styles.curtain} aria-hidden="true">
      {label}
    </div>
  );
}
