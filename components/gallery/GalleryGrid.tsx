"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import FilterTabs from "@/components/FilterTabs";
import { type Category, gallery } from "@/content/gallery";
import { pastel } from "@/lib/pastels";
import styles from "./GalleryGrid.module.css";
import Viewer from "./Viewer";

type Filter = "all" | Category;

const countOf = (category: Category) =>
  gallery.filter((art) => art.category === category).length;

const FILTERS = [
  { key: "all" as Filter, label: "All", dot: pastel("butter"), count: gallery.length },
  { key: "artwork" as Filter, label: "Artworks", dot: pastel("lilac"), count: countOf("artwork") },
  { key: "photograph" as Filter, label: "Photographs", dot: pastel("mint"), count: countOf("photograph") },
  { key: "design" as Filter, label: "Design", dot: pastel("pink"), count: countOf("design") },
];

export default function GalleryGrid() {
  const [filter, setFilter] = useState<Filter>("all");
  const pieces = gallery.filter(
    (art) => filter === "all" || art.category === filter,
  );

  /** Position of the piece in the viewer, or null when it is closed */
  const [viewing, setViewing] = useState<number | null>(null);

  // Next keeps a page's state when you leave it; don't come back to an open viewer
  useEffect(() => () => setViewing(null), []);

  return (
    <div>
      <div className={styles.bar} data-snow-cover>
        <FilterTabs
          label="Filter gallery"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
        <span className={`label ${styles.hint}`}>hover for details</span>
      </div>
      <section aria-label="Gallery" className={styles.columns}>
        {pieces.map((art, i) => (
          <figure
            key={art.id}
            className={styles.tile}
            data-snow={i % 2 === 0 || undefined}
          >
            <button
              type="button"
              className={styles.open}
              aria-label={`View ${art.title}. ${art.alt}`}
              onClick={() => setViewing(i)}
            >
              <Image
                src={art.src}
                alt={art.alt}
                width={art.width}
                height={art.height}
                sizes="(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 25vw"
                loading="eager"
              />
            </button>
            <figcaption className={styles.caption}>
              <span className={styles.title}>{art.title}</span>
              <span className={styles.medium}>
                {art.category} · {art.medium}
              </span>
            </figcaption>
          </figure>
        ))}
      </section>
      {viewing !== null && (
        <Viewer
          art={pieces[viewing]}
          onStep={(by) =>
            setViewing((viewing + by + pieces.length) % pieces.length)
          }
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}
