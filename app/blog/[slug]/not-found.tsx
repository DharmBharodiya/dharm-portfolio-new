import Link from "next/link";
import Curtain from "@/components/Curtain";
import PageIntro from "@/components/PageIntro";
import styles from "./not-found.module.css";

export default function PostNotFound() {
  return (
    <>
      <main>
        <PageIntro
          labels={["[04] blog", "404", "nothing here"]}
          title={
            <>
              Not found<em>.</em>
            </>
          }
        >
          <Link href="/blog" className={styles.back}>
            <span className="u">← all notes</span>
          </Link>
        </PageIntro>
      </main>
      <Curtain label="Blog" />
    </>
  );
}
