import fs from "node:fs";
import path from "node:path";
import { parsePost, type Post } from "./post-file";

export type { Post };

const BLOG_DIR = path.join(process.cwd(), "content/blog");

function readPost(file: string) {
  return parsePost(file, fs.readFileSync(path.join(BLOG_DIR, file), "utf8"));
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
