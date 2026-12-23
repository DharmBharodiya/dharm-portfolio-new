import type { Metadata } from "next";
import Curtain from "@/components/Curtain";
import About from "@/components/home/About";
import Contact from "@/components/home/Contact";
import Education from "@/components/home/Education";
import GalleryTeaser from "@/components/home/GalleryTeaser";
import Loader from "@/components/home/Loader";
import Marquee from "@/components/home/Marquee";
import Notes from "@/components/home/Notes";
import SelectedWork from "@/components/home/SelectedWork";
import Toolbox from "@/components/home/Toolbox";
import PixelGarden from "@/components/PixelGarden";
import Sprout from "@/components/sprout/Sprout";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: { absolute: "dharm® — software engineer & visual artist" },
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <main>
        <section className={styles.hero}>
          <div className={`label ${styles.labels}`}>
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
        <Marquee />
        <section aria-label="Garden">
          <PixelGarden variant="hero" className={styles.garden} blooms>
            dithered by hand, in code
          </PixelGarden>
        </section>
        <About />
        <Education />
        <Toolbox />
        <SelectedWork />
        <GalleryTeaser />
        <Notes />
        <Contact />
        <Sprout />
      </main>
      <div className={styles.curtain}>
        <Curtain label="Home" />
      </div>
      <Loader />
    </>
  );
}
