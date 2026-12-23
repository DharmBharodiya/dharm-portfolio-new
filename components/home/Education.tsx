import SectionHead from "@/components/SectionHead";
import { education } from "@/content/site";
import { pastel } from "@/lib/pastels";
import styles from "./Education.module.css";

export default function Education() {
  return (
    <section id="education" className={`rv later ${styles.education}`}>
      <SectionHead title="Education">
        <span className="label">[03] where I learned it</span>
      </SectionHead>
      <div className={styles.grid}>
        {education.map((item) => (
          <article key={item.school} className={`chip ${styles.card}`}>
            <div
              className={styles.top}
              style={{ background: pastel(item.color) }}
            >
              <span className={styles.meta}>
                <span>{item.place}</span>
                <span>{item.when}</span>
              </span>
              <h3 className={styles.school}>{item.school}</h3>
              <span className={styles.degree}>{item.degree}</span>
            </div>
            <div className={styles.bottom}>
              <span className="label">coursework</span>
              <ul className={styles.courses}>
                {item.courses.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ul>
              <span className="label">{item.note}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
