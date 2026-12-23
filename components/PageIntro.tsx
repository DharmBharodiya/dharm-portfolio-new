import type { ReactNode } from "react";
import styles from "./PageIntro.module.css";

type Props = {
  /** The three small labels across the top, e.g. "[02] work" */
  labels: [string, string, string];
  title: ReactNode;
  /** 170px instead of 150px on desktop */
  big?: boolean;
  /** Sits to the right of the title, below it on small screens */
  aside?: ReactNode;
  children?: ReactNode;
};

export default function PageIntro({ labels, title, big, aside, children }: Props) {
  return (
    <section className={styles.intro}>
      <div className={`label ${styles.labels}`}>
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className={styles.head}>
        <h1 className={`${styles.title} ${big ? styles.big : ""}`}>
          <span className="ln">
            <span>{title}</span>
          </span>
        </h1>
        {aside}
      </div>
      {children}
    </section>
  );
}
