import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format-date";
import { getPost, getPosts } from "@/lib/posts";
import { contentType, shareImage, size } from "@/lib/share-image";

export { contentType, size };
export const alt = "A post on Dharm Bharodiya's blog";

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const found = getPost((await params).slug);
  if (!found) notFound();
  const words = found.post.title.replace(/([^.?!…])$/, "$1.").split(" ");
  const accent = words.pop();
  return shareImage({
    label: formatDate(found.post.date),
    title: words.join(" "),
    accent,
  });
}
