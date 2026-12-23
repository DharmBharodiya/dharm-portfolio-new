import type { ReactNode } from "react";
import styles from "./SectionHead.module.css";

export default function SectionHead({
  title,
  children,
}: {
  title: ReactNode;
  /** Right-hand side: a label or a link */
  children: ReactNode;
}) {
  return (
    <div className={styles.head}>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </div>
  );
}
