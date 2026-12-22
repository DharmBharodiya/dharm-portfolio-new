import type { ReactNode } from "react";
import styles from "./PageIntro.module.css";

type Props = {
  /** The three small labels across the top, e.g. "[02] work" */
  labels: [string, string, string];
  title: ReactNode;
  children?: ReactNode;
};

export default function PageIntro({ labels, title, children }: Props) {
  return (
    <section className={styles.intro}>
      <div className={styles.labels}>
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <h1 className={styles.title}>
        <span className="ln">
          <span>{title}</span>
        </span>
      </h1>
      {children}
    </section>
  );
}
