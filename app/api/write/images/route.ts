import { commitPhoto, readPhoto } from "@/lib/github";
import { MAX_PHOTO } from "@/lib/photo";
import { SLUG, slugify } from "@/lib/slug";
import { ownerOnly, refuse } from "@/lib/write-api";

/** Vercel accepts request bodies up to 4.5 MB */
const MAX_BYTES = 4_000_000;

/** Commits a photo the browser has already resized. */
export const POST = ownerOnly(async (request) => {
  const query = new URL(request.url).searchParams;
  const slug = query.get("slug") ?? "";
  const [width, height] = ["width", "height"].map((key) => Number(query.get(key)));
  const fits = (n: number) => Number.isInteger(n) && n > 0 && n <= MAX_PHOTO;
  const data = new Uint8Array(await request.arrayBuffer());
  const isJpeg = data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;

  if (!SLUG.test(slug) || !fits(width) || !fits(height) || !isJpeg) {
    return refuse(400, "That photo couldn't be read.");
  }
  if (data.length > MAX_BYTES) return refuse(413, "That photo is too big.");

  // Phones call every photo "image.jpg", so the time keeps names apart
  const name = slugify((query.get("name") ?? "").replace(/\.\w+$/, "")).slice(0, 40);
  const stamp = Date.now().toString(36);
  const path = `/blog/${slug}/${name || "photo"}-${stamp}-${width}x${height}.jpg`;
  await commitPhoto(path, data);
  return Response.json({ path });
});

/** Shows a photo in the preview before the site has it. */
export const GET = ownerOnly(async (request) => {
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!/^\/blog\/[a-z0-9-]+\/[a-z0-9-]+\.jpg$/.test(path)) return refuse(400, "No such photo.");
  return new Response(await readPhoto(path), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" },
  });
});
