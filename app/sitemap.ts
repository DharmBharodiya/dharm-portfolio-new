import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/work", "/gallery", "/blog"].map((path) => ({
      url: new URL(path, siteUrl).href,
    })),
    ...getPosts().map((post) => ({
      url: new URL(`/blog/${post.slug}`, siteUrl).href,
      lastModified: post.date,
    })),
  ];
}
