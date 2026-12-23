import { notFound } from "next/navigation";
import EditorLoader from "@/components/write/EditorLoader";
import { isOwner } from "@/lib/auth";

export const instant = false;

export default async function NewPost() {
  if (!(await isOwner())) notFound();
  return <EditorLoader />;
}
