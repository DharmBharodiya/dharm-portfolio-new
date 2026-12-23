import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

/** What lists and cards need. The body stays out so it isn't sent to them. */
export type Post = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
  tags: string[];
  /** Reading time in minutes */
  minutes: number;
};

const BLOG_DIR = path.join(process.cwd(), "content/blog");
const WORDS_PER_MINUTE = 200;

function readPost(file: string) {
  const { data, content } = matter(
    fs.readFileSync(path.join(BLOG_DIR, file), "utf8"),
  );
  const slug = file.replace(/\.md$/, "");
  // YAML turns an unquoted date into a Date object
  const date =
    data.date instanceof Date
      ? data.date.toISOString().slice(0, 10)
      : String(data.date);

  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(
      `content/blog/${file}: the file name becomes the URL, so use only lowercase letters, numbers and dashes.`,
    );
  }
  if (!data.title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) {
    throw new Error(
      `content/blog/${file}: the frontmatter needs a title and a date like "2026-12-15".`,
    );
  }

  const words = content.trim().split(/\s+/).length;
  const post: Post = {
    slug,
    title: String(data.title),
    date,
    summary: String(data.summary ?? ""),
    tags: (data.tags ?? []) as string[],
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  };
  return { post, content, draft: data.draft === true };
}

function readPublished() {
  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md"))
    .map(readPost)
    .filter(({ draft }) => !draft);
}

/** Every published post, newest first. Server only: it reads from disk. */
export function getPosts(): Post[] {
  return readPublished()
    .map(({ post }) => post)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** One published post with its markdown body, or undefined. */
export function getPost(slug: string) {
  return readPublished().find(({ post }) => post.slug === slug);
}
