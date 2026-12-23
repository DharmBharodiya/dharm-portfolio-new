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

const WORDS_PER_MINUTE = 200;

/** Reads one content/blog file. `file` is its name, e.g. "my-post.md". */
export function parsePost(file: string, raw: string) {
  const { data, content } = matter(raw);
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
    tags: ((data.tags ?? []) as unknown[]).map(String),
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  };
  return { post, content, draft: data.draft === true };
}

type NewFile = Omit<Post, "minutes"> & { draft: boolean; content: string };

/** The opposite: the text of a content/blog file. */
export function buildPost({ content, ...post }: NewFile) {
  // A JSON string is also a valid YAML string, whatever it contains
  const text = JSON.stringify;
  return `---
title: ${text(post.title)}
date: ${text(post.date)}
summary: ${text(post.summary)}
tags: [${post.tags.map((tag) => text(tag)).join(", ")}]
draft: ${post.draft}
slug: ${text(post.slug)}
---

${content.replace(/\r\n?/g, "\n").trim()}
`;
}
