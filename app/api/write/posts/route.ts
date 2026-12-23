import { commitPost, readRepoPost } from "@/lib/github";
import { buildPost } from "@/lib/post-file";
import { SLUG } from "@/lib/slug";
import { ownerOnly, refuse } from "@/lib/write-api";

const MAX_BODY = 300_000;

function readDraft(raw: string) {
  if (raw.length > MAX_BODY) return null;
  let body: Record<string, unknown> | null;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  const line = (value: unknown, max: number) =>
    typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
  const tags = Array.isArray(body?.tags) ? body.tags : [];
  const draft = {
    slug: line(body?.slug, 80),
    title: line(body?.title, 150),
    summary: line(body?.summary, 300),
    tags: [...new Set(tags.map((tag) => line(tag, 30)))].filter(Boolean).slice(0, 10),
    content: typeof body?.content === "string" ? body.content : "",
    // Anything unclear stays a draft
    draft: body?.draft !== false,
    sha: line(body?.sha, 64) || undefined,
  };
  return draft.title && SLUG.test(draft.slug) ? draft : null;
}

/** Creates a post, or updates the version named by `sha`. */
export const POST = ownerOnly(async (request) => {
  const sent = readDraft(await request.text());
  if (!sent) return refuse(400, "The title needs some letters or numbers.");
  const { sha, ...post } = sent;
  if (!post.draft && !post.content.trim()) return refuse(400, "The post is empty.");

  const existing = await readRepoPost(post.slug);
  if (existing && !sha) {
    return refuse(409, `There's already a post at /blog/${post.slug}. Pick another title.`);
  }
  if (existing?.sha !== sha) {
    return refuse(409, "This post changed since you opened it. Copy your text, then reload.");
  }

  // A post is dated the day it goes live. Later edits keep that date.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const date = existing && (!existing.draft || post.draft) ? existing.post.date : today;

  const newSha = await commitPost(
    post.slug,
    post.title,
    buildPost({ ...post, date }),
    sha,
  );
  return Response.json({ sha: newSha });
});
