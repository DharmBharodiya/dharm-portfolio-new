"use client";

import { useState } from "react";
import FilterTabs from "@/components/FilterTabs";
import HoverPreview from "@/components/HoverPreview";
import PageIntro from "@/components/PageIntro";
import { type ProjectTag, projects } from "@/content/projects";
import { pastel } from "@/lib/pastels";
import styles from "./WorkList.module.css";

type Tab = "all" | ProjectTag;

const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "systems", label: "Systems" },
  { key: "ai", label: "Applied AI" },
];

const twoDigits = (n: number) => String(n).padStart(2, "0");

export default function WorkList() {
  const [tab, setTab] = useState<Tab>("all");
  /** Position of the open row, or null when all are closed */
  const [open, setOpen] = useState<number | null>(0);
  const list = projects.filter((p) => tab === "all" || p.tag === tab);

  function pickTab(next: Tab) {
    setTab(next);
    setOpen(0);
  }

  return (
    <>
      <PageIntro
        big
        labels={["[02] work", "systems · applied AI · product", "2025 — now"]}
        title={
          <>
            Work<sup className={styles.count}>({twoDigits(list.length)})</sup>
          </>
        }
      >
        <p className={styles.dek}>
          Software whose behaviour under real constraints I can explain and test.
          Click a row to open its notes.
        </p>
      </PageIntro>

      <div className={styles.work}>
        <FilterTabs
          label="Filter work"
          options={TABS}
          value={tab}
          onChange={pickTab}
        />
        <HoverPreview
          className={styles.list}
          crops={list.map((project) => project.crop)}
          anchor="side"
        >
          {list.map((project, i) => {
            const isOpen = open === i;
            const notesId = `notes-${i}`;
            return (
              <article key={project.name} data-snow className={styles.project}>
                <h2 className={styles.heading}>
                  <button
                    type="button"
                    data-preview={i}
                    className={`row ${styles.toggle}`}
                    aria-expanded={isOpen}
                    aria-controls={notesId}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className="label">{twoDigits(i + 1)}</span>
                    <span className={styles.name}>{project.name}</span>
                    <span className={styles.what}>{project.what}</span>
                    <span className={styles.metricCell}>
                      <span
                        className={styles.metric}
                        style={{ background: pastel(i) }}
                      >
                        {project.metric}
                      </span>
                    </span>
                    <span className={styles.plus} aria-hidden="true">
                      +
                    </span>
                  </button>
                </h2>
                <div id={notesId} hidden={!isOpen} className={styles.details}>
                  <ul>
                    {project.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                  <div className={styles.facts}>
                    <span className="label">{project.stack.join(" · ")}</span>
                    {project.link && (
                      <a href={project.link.href} className={styles.link}>
                        <span className="u">{project.link.label} ↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </HoverPreview>
      </div>
    </>
  );
}
