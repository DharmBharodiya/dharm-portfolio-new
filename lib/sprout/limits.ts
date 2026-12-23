import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const PER_VISITOR = { questions: 20, window: "1 h" } as const;
/** Everyone together, so a crowd or a bot can't use up the Gemini quota */
const PER_DAY = { questions: 400, window: "1 d" } as const;

type Verdict =
  | { ok: true }
  | { ok: false; reason: "visitor" | "site"; retryAfter: number }
  | { ok: false; reason: "not-set-up" };

function createLimiters() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const redis = new Redis({ url, token });
  return {
    visitor: new Ratelimit({
      redis,
      prefix: "sprout:visitor",
      limiter: Ratelimit.slidingWindow(PER_VISITOR.questions, PER_VISITOR.window),
    }),
    site: new Ratelimit({
      redis,
      prefix: "sprout:site",
      limiter: Ratelimit.fixedWindow(PER_DAY.questions, PER_DAY.window),
    }),
  };
}

// Kept between requests: the limiters remember who is blocked without asking Redis
let limiters: ReturnType<typeof createLimiters> | undefined;

/** Counts one question. Without Upstash keys it only allows local development. */
export async function checkLimits(ip: string): Promise<Verdict> {
  limiters ??= createLimiters();
  if (!limiters) {
    return process.env.NODE_ENV === "development"
      ? { ok: true }
      : { ok: false, reason: "not-set-up" };
  }

  for (const reason of ["visitor", "site"] as const) {
    const result = await limiters[reason].limit(reason === "site" ? "all" : ip);
    // By default a slow Redis lets everyone through; better to pause Sprout
    if (result.reason === "timeout") throw new Error("Upstash timed out");
    if (!result.success) {
      const retryAfter = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
      return { ok: false, reason, retryAfter };
    }
  }
  return { ok: true };
}
