"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { emit } from "@/lib/events";
import Clock from "./Clock";
import styles from "./Header.module.css";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/work", label: "Work" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

/** "/blog" is also active on "/blog/some-post"; "/" only on itself. */
function isActive(href: string, pathname: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export default function Header() {
  const pathname = usePathname();
  const [spins, setSpins] = useState(0);

  function spinMark() {
    const next = spins + 1;
    setSpins(next);
    if (next % 5 === 0) emit("dharm:bloom");
  }

  return (
    <header className={styles.header} data-snow="bottom">
      <div className={styles.inner}>
        <span className={styles.logo}>
          <Link href="/" className={styles.name}>
            dharm
          </Link>
          <button
            type="button"
            className={styles.mark}
            aria-label="Registered mark"
            onClick={spinMark}
            style={{ transform: `rotate(${spins * 72}deg)` }}
          >
            ®
          </button>
        </span>

        <nav className={styles.nav} aria-label="Main">
          {NAV.map(({ href, label }) => {
            const active = isActive(href, pathname);
            return (
              <Link
                key={href}
                href={href}
                className={styles.link}
                aria-current={active ? "page" : undefined}
              >
                <span className={active ? undefined : "u"}>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.side}>
          <span className={styles.place}>
            {pathname === "/" ? <Clock /> : "stony brook, ny"}
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
