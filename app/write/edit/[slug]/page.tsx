import { notFound } from "next/navigation";
import EditorLoader from "@/components/write/EditorLoader";
import { isOwner } from "@/lib/auth";
import { readRepoPost } from "@/lib/github";
import { SLUG } from "@/lib/slug";

export const instant = false;

export default async function EditPost({ params }: PageProps<"/write/edit/[slug]">) {
  if (!(await isOwner())) notFound();
  const { slug } = await params;
  const found = SLUG.test(slug) ? await readRepoPost(slug) : null;
  if (!found) notFound();

  const { post, content, draft, sha } = found;
  return (
    <EditorLoader
      post={{
        slug,
        title: post.title,
        summary: post.summary,
        tags: post.tags.join(", "),
        content: content.trim(),
        draft,
        sha,
      }}
    />
  );
}
