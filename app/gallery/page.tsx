import type { Metadata } from "next";
import Curtain from "@/components/Curtain";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import PageIntro from "@/components/PageIntro";
import { site } from "@/content/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "gallery",
  description:
    "Artworks, photographs and design by Dharm Bharodiya.",
  alternates: { canonical: "/gallery" },
};

export default function Gallery() {
  return (
    <>
      <main>
        <PageIntro
          labels={["[03] gallery", "artworks · photographs · design", "2021 — now"]}
          title={
            <>
              Gallery<em>.</em>
            </>
          }
          aside={
            <div className={styles.aside}>
              <p className={styles.motto}>“{site.motto}”</p>
              <div className={styles.stats}>
                {site.stats.map((stat) => (
                  <span key={stat.label} className={styles.stat}>
                    <span className={styles.value}>{stat.value}</span>
                    <span className="label">{stat.label}</span>
                  </span>
                ))}
              </div>
            </div>
          }
        />
        <GalleryGrid />
      </main>
      <Curtain label="Gallery" />
    </>
  );
}
