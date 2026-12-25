import { experiments } from "@/content/projects";
import { pastel } from "@/lib/pastels";
import styles from "./Experiments.module.css";

export default function Experiments() {
  return (
    <section className={`rv ${styles.experiments}`}>
      <div className={styles.text}>
        <span className="label">[02.1] things i play with</span>
        <h2 className={styles.title}>
          Small experiments, <em className="serif">no roadmap.</em>
        </h2>
      </div>
      <div className={styles.grid}>
        {experiments.map((toy) => (
          <article
            key={toy.name}
            data-snow
            className={styles.toy}
            style={{ background: pastel(toy.color) }}
          >
            <span className={styles.tag}>{toy.tag}</span>
            <h3 className={styles.name}>{toy.name}</h3>
            <p className={styles.what}>{toy.what}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
