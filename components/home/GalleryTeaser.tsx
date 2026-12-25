import Image from "next/image";
import Link from "next/link";
import { gallery } from "@/content/gallery";
import { site } from "@/content/site";
import styles from "./GalleryTeaser.module.css";

/** Left to right; the CSS places them by position */
const PICKS = ["fairy", "train-feet", "letter-o"];

export default function GalleryTeaser() {
  const pieces = PICKS.flatMap((id) => gallery.filter((art) => art.id === id));

  return (
    <section className={`rv later ${styles.teaser}`}>
      <div className={styles.text}>
        <span className="label">[05] the gallery</span>
        <h2 className={styles.title}>
          Artworks, photographs <em className="serif">&amp; design.</em>
        </h2>
        <p className={styles.body}>
          “{site.motto}”. Paintings, sketches, street photography and design, all
          in one gallery.
        </p>
        <Link href="/gallery" className={styles.button} data-snow>
          Open the gallery →
        </Link>
      </div>
      <Link
        href="/gallery"
        aria-label="Open the gallery"
        className={styles.pile}
      >
        {pieces.map((art, i) => (
          <Image
            key={art.id}
            // the first one lies under the others
            data-snow={i > 0 || undefined}
            src={art.src}
            alt={art.alt}
            width={art.width}
            height={art.height}
            sizes="(max-width: 900px) 44vw, 24vw"
          />
        ))}
        <span className={styles.tape} aria-hidden="true" />
      </Link>
    </section>
  );
}
