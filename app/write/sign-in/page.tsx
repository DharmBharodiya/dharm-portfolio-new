import { headers } from "next/headers";
import { redirect } from "next/navigation";
import PageIntro from "@/components/PageIntro";
import { checkSignIn, isOwner, signIn } from "@/lib/auth";
import styles from "../page.module.css";

export const instant = false;

async function start() {
  "use server";
  const verdict = await checkSignIn(await headers());
  if (!verdict.ok) redirect("/write/sign-in?error=busy");
  await signIn("github", { redirectTo: "/write" });
}

/** The only way in. Nothing links here: bookmark it. */
export default async function SignIn({ searchParams }: PageProps<"/write/sign-in">) {
  if (await isOwner()) redirect("/write");
  const { error } = await searchParams;

  return (
    <main>
      <PageIntro
        labels={["[✿]", "staff only", "it's a small staff"]}
        title={
          <>
            Hello<em>.</em>
          </>
        }
      />
      <div className={styles.body}>
        <form action={start}>
          <button type="submit" className={styles.new}>
            Continue with GitHub
          </button>
        </form>
        <p role="status" className={styles.problem}>
          {error === "busy" && "Too many tries. Come back in an hour."}
          {error && error !== "busy" && "That didn't work. Try again."}
        </p>
      </div>
    </main>
  );
}
