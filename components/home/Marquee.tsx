import { focusAreas } from "@/content/site";
import { pastel } from "@/lib/pastels";
import styles from "./Marquee.module.css";

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className={styles.row} aria-hidden={hidden}>
      {focusAreas.map((area, i) => (
        <li key={area} style={{ background: pastel(i) }}>
          {area}
        </li>
      ))}
    </ul>
  );
}

/** Two identical rows slide left by one row's width, so the loop is seamless. */
export default function Marquee() {
  return (
    <section aria-label="Focus areas" className={styles.marquee}>
      <div className={styles.track}>
        <Row />
        <Row hidden />
      </div>
    </section>
  );
}
