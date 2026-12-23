import { notFound } from "next/navigation";
import { isOwner } from "./auth";
import { GitHubError } from "./github";
import { createLimit } from "./limits";

const checkLimits = createLimit({ name: "write", perHourEach: 60 });

export function refuse(status: number, error: string) {
  return Response.json({ error }, { status });
}

/** Wraps a route only Dharm may use. To anyone else it doesn't exist. */
export function ownerOnly(handle: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    if (!(await isOwner())) notFound();
    try {
      // Reading is free; everything that commits is counted
      if (request.method !== "GET") {
        const verdict = await checkLimits(request.headers);
        if (!verdict.ok) {
          return verdict.reason === "not-set-up"
            ? refuse(503, "Set the UPSTASH_REDIS_REST_* variables first.")
            : refuse(429, `Too many saves. Try again in ${Math.ceil(verdict.retryAfter / 60)} min.`);
        }
      }
      return await handle(request);
    } catch (error) {
      console.error("Writing portal:", error);
      if (error instanceof GitHubError) {
        if (error.status === 409 || error.status === 422) {
          return refuse(409, "This post changed since you opened it. Copy your text, then reload.");
        }
        if ([401, 403, 404].includes(error.status)) {
          return refuse(502, "GitHub refused the token. Is GITHUB_TOKEN set, not expired, and allowed to write Contents?");
        }
      }
      return refuse(502, "Couldn't reach GitHub. Try again in a moment.");
    }
  };
}
