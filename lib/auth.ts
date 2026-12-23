import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { connection } from "next/server";
import { createLimit } from "./limits";

/**
 * github.com/DharmBharodiya. The number, not the name: a name can be given up
 * and registered by someone else, the number is for life.
 */
const OWNER_ID = 39424523;

declare module "next-auth" {
  interface Session {
    owner?: boolean;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      // Only the public profile: who it is, and nothing else
      authorization: { params: { scope: "read:user" } },
      profile: ({ id, login }) => ({ id: String(id), name: login }),
    }),
  ],
  pages: { signIn: "/write/sign-in", error: "/write/sign-in" },
  callbacks: {
    // Anyone else gets no session and lands on the same 404 as everybody
    signIn: ({ profile }) => Number(profile?.id) === OWNER_ID || "/write",
    jwt({ token, profile }) {
      if (profile) token.githubId = Number(profile.id);
      return token;
    },
    session: ({ session, token }) => ({
      ...session,
      owner: token.githubId === OWNER_ID,
    }),
  },
});

/** Whether this request comes from Dharm. Every page and route here asks. */
export async function isOwner() {
  // There is a visitor to check only once a request comes in, not in the build
  await connection();
  return (await auth())?.owner === true;
}

/** No daily total: strangers could use it up and lock Dharm out. */
export const checkSignIn = createLimit({ name: "sign-in", perHourEach: 20 });
