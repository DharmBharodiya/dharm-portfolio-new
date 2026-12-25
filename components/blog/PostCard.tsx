import Link from "next/link";
import { formatDate } from "@/lib/format-date";
import { pastel } from "@/lib/pastels";
import type { Post } from "@/lib/posts";
import styles from "./PostCard.module.css";

type Props = {
  post: Post;
  /** Position in the pastel palette */
  color: number;
  /** Smaller card without tags, for Home */
  compact?: boolean;
};

export default function PostCard({ post, color, compact = false }: Props) {
  // On Home the cards sit below a section heading; on Blog, right below the title
  const Heading = compact ? "h3" : "h2";

  return (
    <article
      data-snow
      className={`${styles.card} ${compact ? `chip ${styles.compact}` : styles.hop}`}
      style={{ background: pastel(color) }}
    >
      <span className={styles.meta}>
        <time dateTime={post.date}>{formatDate(post.date, compact)}</time>
        <span>{post.minutes} min</span>
      </span>
      <Heading className={styles.title}>
        {/* Stretched over the whole card in CSS */}
        <Link href={`/blog/${post.slug}`} prefetch className={styles.link}>
          {post.title}
        </Link>
      </Heading>
      <p className={styles.summary}>{post.summary}</p>
      {!compact && (
        <ul className={styles.tags}>
          {post.tags.map((tag) => (
            <li key={tag}>#{tag}</li>
          ))}
        </ul>
      )}
    </article>
  );
}
