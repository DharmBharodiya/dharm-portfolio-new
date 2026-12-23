import Link from "next/link";
import PostCard from "@/components/blog/PostCard";
import SectionHead from "@/components/SectionHead";
import { getPosts } from "@/lib/posts";
import styles from "./Notes.module.css";

export default function Notes() {
  const latest = getPosts().slice(0, 3);

  return (
    <section className={`rv later ${styles.notes}`}>
      <SectionHead title="Notes & writing">
        <Link href="/blog">
          <span className="u">All posts →</span>
        </Link>
      </SectionHead>
      <div className={styles.grid}>
        {latest.map((post, i) => (
          <PostCard key={post.slug} post={post} color={i + 1} compact />
        ))}
      </div>
    </section>
  );
}
