import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FlowerButton from "@/components/blog/FlowerButton";
import PostBody from "@/components/blog/PostBody";
import ReadingProgress from "@/components/blog/ReadingProgress";
import Curtain from "@/components/Curtain";
import { formatDate } from "@/lib/format-date";
import { getPost, getPosts } from "@/lib/posts";
import styles from "./page.module.css";

// Every post is a static page; an unknown slug gets a real 404.
export const ensureStatic = "navigation";
// Posts have no loading state to show; PostCard prefetches the whole page.
export const instant = false;

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const found = getPost((await params).slug);
  if (!found) return { title: "not found" };
  const { slug, title, summary, date, tags } = found.post;
  return {
    title,
    description: summary || undefined,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      siteName: "dharm®",
      locale: "en_US",
      publishedTime: date,
      tags,
    },
  };
}

/** Sets the last word in the serif accent and closes it with a full stop. */
function Title({ children }: { children: string }) {
  const text = /[.?!…]$/.test(children) ? children : `${children}.`;
  const split = text.lastIndexOf(" ") + 1;
  return (
    <h1 className={styles.title}>
      {text.slice(0, split)}
      <span className="serif">{text.slice(split)}</span>
    </h1>
  );
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const found = getPost((await params).slug);
  if (!found) notFound();
  const { post, content } = found;

  return (
    <>
      <main className={styles.main}>
        <aside className={`label ${styles.aside}`}>
          <Link href="/blog" className={styles.back}>
            <span className="u">← all notes</span>
          </Link>
        </aside>
        <article className={styles.article}>
          <div className={styles.meta}>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{post.minutes} min read</span>
            {post.tags.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.tags.map((tag) => `#${tag}`).join(" ")}</span>
              </>
            )}
          </div>
          <Title>{post.title}</Title>
          <PostBody markdown={content} />
          <div className={styles.end}>
            <Link href="/blog" className={styles.all}>
              <span className="label">← back</span>
              <span>All notes</span>
            </Link>
            <FlowerButton />
          </div>
        </article>
      </main>
      <ReadingProgress />
      <Curtain label="Blog" />
    </>
  );
}
