import { notFound } from "next/navigation";
import PageIntro from "@/components/PageIntro";
import { isOwner, signOut } from "@/lib/auth";
import { formatDate } from "@/lib/format-date";
import { listRepoPosts } from "@/lib/github";
import styles from "./page.module.css";

export const instant = false;

async function leave() {
  "use server";
  await signOut({ redirectTo: "/" });
}

async function PostRows() {
  let posts;
  try {
    posts = await listRepoPosts();
  } catch (error) {
    console.error("Writing portal:", error);
    return (
      <p className={styles.problem}>
        Couldn&apos;t read the posts from GitHub. Check that GITHUB_TOKEN is set
        and hasn&apos;t expired.
      </p>
    );
  }
  return (
    <ul className={styles.list}>
      {posts.map((post) => (
        <li key={post.slug}>
          <a href={`/write/edit/${post.slug}`} className={`row ${styles.post}`}>
            <span className={styles.name}>{post.title}</span>
            <span className={`label ${styles.meta}`}>
              {post.draft && <span className={styles.draft}>draft</span>}
              {formatDate(post.date)}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default async function Write() {
  if (!(await isOwner())) notFound();

  return (
    <main>
      <PageIntro
        labels={["[✿] write", "only you can see this", "drafts included"]}
        title={
          <>
            Write<em>.</em>
          </>
        }
      />
      <div className={styles.body}>
        {/* Plain links here: a full load always opens a fresh editor */}
        <a href="/write/new" className={styles.new}>
          New post
        </a>
        <PostRows />
        <form action={leave}>
          <button type="submit" className={styles.leave}>
            <span className="u">Sign out</span>
          </button>
        </form>
      </div>
    </main>
  );
}
