import type { Metadata } from "next";
import Link from "next/link";
import Curtain from "@/components/Curtain";
import Experiments from "@/components/work/Experiments";
import WorkList from "@/components/work/WorkList";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "work",
  description:
    "Dharm Bharodiya's projects: software whose behaviour under real constraints can be explained and tested.",
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <>
      <main>
        <WorkList />
        <Experiments />
        <div className={styles.next}>
          <Link href="/gallery">
            Next: <em className="serif">the sketchbook</em> →
          </Link>
        </div>
      </main>
      <Curtain label="Work" />
    </>
  );
}
