import { experience, site } from "@/content/site";
import styles from "./About.module.css";

export default function About() {
  return (
    <section id="about" className={`rv ${styles.about}`}>
      <div className={styles.side}>
        <span className="label">[02] about</span>
        {/* Stand-in until there is a portrait photo */}
        <div className={`art ${styles.portrait}`} aria-hidden="true" />
      </div>
      <div className={styles.text}>
        <h2 className={styles.lead}>
          I&apos;m a full-stack and applied-AI engineer doing an M.S. in Computer
          Science at Stony Brook. I like software whose behaviour under pressure
          you can <em className="serif">explain and test</em>.
        </h2>
        <p className={styles.body}>{site.about}</p>
        <ul className={styles.jobs}>
          {experience.map((job) => (
            <li key={job.org}>
              <span className={styles.org}>{job.org}</span>
              <span className="label">{job.when}</span>
              <span className={styles.role}>{job.role}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
