"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Footer.module.css";

export default function Footer() {
  const isHome = usePathname() === "/";

  return (
    <footer className={styles.footer}>
      <div
        className={`art ${styles.art} ${isHome ? styles.tall : ""}`}
        aria-hidden="true"
      />
      <div className={styles.bar}>
        <span>© 2026 dharm bharodiya</span>
        <span className={styles.rainbow}>made with code &amp; colors</span>
        <Link href="/" className={styles.back}>
          <span className="u">{isHome ? "back to top ↑" : "back home ↑"}</span>
        </Link>
      </div>
    </footer>
  );
}
