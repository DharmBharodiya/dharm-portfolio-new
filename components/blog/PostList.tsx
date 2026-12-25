"use client";

import { useState } from "react";
import FilterTabs from "@/components/FilterTabs";
import PageIntro from "@/components/PageIntro";
import type { Post } from "@/lib/posts";
import PostCard from "./PostCard";
import styles from "./PostList.module.css";

const ALL = "all";

export default function PostList({ posts }: { posts: Post[] }) {
  const [tag, setTag] = useState(ALL);
  const [query, setQuery] = useState("");

  const tags = [...new Set(posts.flatMap((post) => post.tags))];
  const needle = query.trim().toLowerCase();
  const list = posts.filter(
    (post) =>
      (tag === ALL || post.tags.includes(tag)) &&
      [post.title, post.summary, ...post.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle),
  );

  return (
    <>
      <PageIntro
        big
        labels={["[04] blog", "notes on building & making", "est. 2026"]}
        title={
          <>
            Notes<em>.</em>
          </>
        }
        aside={
          <div className={styles.search}>
            <label htmlFor="blog-search" className="label">
              search posts
            </label>
            <input
              id="blog-search"
              type="search"
              data-snow
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="markdown, systems, art…"
            />
          </div>
        }
      />
      <div className={styles.posts}>
        <FilterTabs
          label="Filter by tag"
          options={[
            { key: ALL, label: "All" },
            ...tags.map((name) => ({ key: name, label: `#${name}` })),
          ]}
          value={tag}
          onChange={setTag}
        />
        <div className={styles.grid}>
          {list.map((post, i) => (
            <PostCard key={post.slug} post={post} color={i + 1} />
          ))}
        </div>
        <p role="status" className={styles.empty}>
          {list.length === 0 && "No posts match that yet."}
        </p>
      </div>
    </>
  );
}
