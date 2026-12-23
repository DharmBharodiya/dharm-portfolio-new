import type { Metadata } from "next";
import PostList from "@/components/blog/PostList";
import Curtain from "@/components/Curtain";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "blog" };

export default function Blog() {
  return (
    <>
      <main>
        <PostList posts={getPosts()} />
      </main>
      <Curtain label="Blog" />
    </>
  );
}
