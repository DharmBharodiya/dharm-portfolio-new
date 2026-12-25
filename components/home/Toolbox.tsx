import SectionHead from "@/components/SectionHead";
import { skills } from "@/content/site";
import { pastel } from "@/lib/pastels";
import styles from "./Toolbox.module.css";

/** 8×8 pixel symbols */
const ICONS: Record<(typeof skills)[number]["icon"], string> = {
  languages:
    "M0 3h1v1H0zM1 2h1v1H1zM1 4h1v1H1zM7 3h1v1H7zM6 2h1v1H6zM6 4h1v1H6zM4 1h1v2H4zM3 3h1v2H3zM3 5h1v1H3z",
  frontend: "M0 1h8v6H0zM1 3h6v3H1z",
  backend: "M1 0h6v3H1zM1 4h6v3H1zM2 1h1v1H2zM2 5h1v1H2z",
  data: "M1 0h6v2H1zM1 2h1v4H1zM6 2h1v4H6zM1 6h6v2H1zM2 3h4v1H2z",
  ai: "M3 0h2v2H3zM0 3h2v2H0zM6 3h2v2H6zM3 6h2v2H3zM3 3h2v2H3z",
  tools: "M0 0h3v1H0zM0 1h1v2H0zM2 2h2v2H2zM4 4h2v2H4zM6 6h2v2H6z",
  creative: "M5 0h3v1H5zM4 1h3v1H4zM3 2h3v1H3zM2 3h2v2H2zM0 5h2v3H0zM2 6h1v2H2z",
};

export default function Toolbox() {
  return (
    <section id="skills" className={`rv later ${styles.toolbox}`}>
      <SectionHead title="Toolbox">
        <span className="label">[04] what I reach for</span>
      </SectionHead>
      {skills.map((group, row) => (
        <div key={group.name} className={styles.group}>
          <h3 className={styles.name}>
            <span
              className={styles.icon}
              style={{ background: pastel(group.color) }}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 8 8"
                shapeRendering="crispEdges"
              >
                <path d={ICONS[group.icon]} fill="currentColor" fillRule="evenodd" />
              </svg>
            </span>
            {group.name}
          </h3>
          <ul className={styles.items}>
            {group.items.map((item, i) => (
              // every third one collects snow, a different one in each row
              <li
                key={item}
                className="chip"
                data-snow={(i + row) % 3 === 0 || undefined}
              >
                <span
                  className={styles.dot}
                  style={{ background: pastel(group.color) }}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
