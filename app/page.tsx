import Curtain from "@/components/Curtain";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <main>
        <section className={styles.hero}>
          <div className={styles.labels}>
            <span>[01] index</span>
            <span>engineering × art</span>
            <span>©2026</span>
          </div>
          <h1 className={styles.headline}>
            <span className="ln">
              <span>Dharm builds full-stack</span>
            </span>{" "}
            <span className="ln">
              <span>
                &amp; applied-AI software{" "}
                <span className={`art ${styles.pill}`} aria-hidden="true" /> that
                holds up,
              </span>
            </span>{" "}
            <span className="ln">
              <span>
                then makes <em>colors speak louder</em>{" "}
                <span
                  className={`art ${styles.pill} ${styles.pillLow}`}
                  aria-hidden="true"
                />
              </span>
            </span>{" "}
            <span className="ln">
              <span>than words.</span>
            </span>
          </h1>
        </section>
      </main>
      <Curtain label="Home" />
    </>
  );
}
