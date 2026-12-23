import Link from "next/link";
import HoverPreview from "@/components/HoverPreview";
import SectionHead from "@/components/SectionHead";
import { projects } from "@/content/projects";
import styles from "./SelectedWork.module.css";

const twoDigits = (n: number) => String(n).padStart(2, "0");

export default function SelectedWork() {
  return (
    <section id="work" className={`rv later ${styles.work}`}>
      <SectionHead
        title={
          <>
            Selected work{" "}
            <span className="label">({twoDigits(projects.length)})</span>
          </>
        }
      >
        <Link href="/work">
          <span className="u">All work →</span>
        </Link>
      </SectionHead>
      <HoverPreview
        className={styles.list}
        crops={projects.map((project) => project.crop)}
        anchor="center"
      >
        {projects.map((project, i) => (
          <Link
            key={project.name}
            href="/work"
            data-preview={i}
            className={`row ${styles.project}`}
          >
            <span className="label">{twoDigits(i + 1)}</span>
            <span className={styles.name}>{project.name}</span>
            <span className={styles.what}>{project.what}</span>
            <span className={styles.arrow} aria-hidden="true">
              ↗
            </span>
          </Link>
        ))}
      </HoverPreview>
    </section>
  );
}
