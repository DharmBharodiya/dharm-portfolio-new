"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { emit } from "@/lib/events";
import styles from "./Footer.module.css";
import PixelGarden from "./PixelGarden";

export default function Footer() {
  const isHome = usePathname() === "/";

  return (
    <footer className={styles.footer}>
      {/* On Home the egg blooms in the hero garden instead */}
      <PixelGarden
        key={isHome ? "home" : "other"}
        variant="footer"
        className={`${styles.art} ${isHome ? styles.tall : ""}`}
        plantable={isHome}
        blooms={!isHome}
      />
      <div className={styles.bar}>
        <span>© 2026 dharm bharodiya</span>
        <span className={styles.rainbow}>made with code &amp; colors</span>
        {isHome && (
          <button
            type="button"
            className={`${styles.back} ${styles.replay}`}
            onClick={() => emit("dharm:replay-intro")}
          >
            <span className="u">replay intro ↺</span>
          </button>
        )}
        {/* On Home this only shows when motion is reduced: no intro to replay */}
        <Link
          href="/"
          className={`${styles.back} ${isHome ? styles.toTop : ""}`}
        >
          <span className="u">{isHome ? "back to top ↑" : "back home ↑"}</span>
        </Link>
      </div>
    </footer>
  );
}
