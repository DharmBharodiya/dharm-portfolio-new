import { parsePost } from "./post-file";

const REPO = "DharmBharodiya/dharm-portfolio-new";
const BRANCH = "main";
const POSTS = "content/blog";
const TIMEOUT = 15_000;

export class GitHubError extends Error {
  constructor(
    readonly status: number,
    detail: string,
  ) {
    super(`GitHub said ${status}: ${detail}`);
  }
}

/** The repo's Contents API. The deployed files are older: they wait for a build. */
async function contents(path: string, init?: RequestInit) {
  const response = await fetch(
    `https://api.github.com/repos/${REPO}/contents/${path}${init?.method === "PUT" ? "" : `?ref=${BRANCH}`}`,
    {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        ...init?.headers,
      },
    },
  );
  if (!response.ok) throw new GitHubError(response.status, await response.text());
  return response;
}

/** One post as it is in the repo now, or null. `sha` names this exact version. */
export async function readRepoPost(slug: string) {
  try {
    const file = await (await contents(`${POSTS}/${slug}.md`)).json();
    const raw = Buffer.from(file.content, "base64").toString("utf8");
    return { ...parsePost(`${slug}.md`, raw), sha: String(file.sha) };
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) return null;
    throw error;
  }
}

/** Every post in the repo, drafts included, newest first. */
export async function listRepoPosts() {
  const files: { name: string }[] = await (await contents(POSTS)).json();
  const posts = await Promise.all(
    files
      .filter(({ name }) => name.endsWith(".md"))
      .map(({ name }) => readRepoPost(name.replace(/\.md$/, ""))),
  );
  return posts
    .filter((found) => found !== null)
    .map(({ post, draft }) => ({ ...post, draft }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

type Commit = {
  path: string;
  data: string | Uint8Array;
  message: string;
  /** The version being replaced; none for a new file */
  sha?: string;
};

/** Commits one file and returns its new sha. Refused if `sha` is out of date. */
async function commit({ path, data, message, sha }: Commit) {
  const response = await contents(path, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: Buffer.from(data).toString("base64"),
      branch: BRANCH,
      sha,
    }),
  });
  const { content } = await response.json();
  return String(content.sha);
}

export function commitPost(slug: string, title: string, data: string, sha?: string) {
  return commit({
    path: `${POSTS}/${slug}.md`,
    data,
    message: `blog: ${title}`,
    sha,
  });
}

/** vercel.json skips the build for this message: the post's commit follows. */
export function commitPhoto(path: string, data: Uint8Array) {
  return commit({ path: `public${path}`, data, message: `blog image: ${path}` });
}

export async function readPhoto(path: string) {
  const response = await contents(`public${path}`, {
    headers: { Accept: "application/vnd.github.raw+json" },
  });
  return response.arrayBuffer();
}
