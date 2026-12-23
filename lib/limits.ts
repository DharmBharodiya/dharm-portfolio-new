import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Verdict =
  | { ok: true }
  | { ok: false; reason: "visitor" | "site"; retryAfter: number }
  | { ok: false; reason: "not-set-up" };

type Limits = {
  /** Keeps features apart in Redis */
  name: string;
  perHourEach: number;
  /** Everyone together, so a crowd or a bot can't use up a quota */
  perDayTotal?: number;
};

/**
 * Returns a function that counts one request against the limits. Without
 * Upstash keys it only allows local development.
 */
export function createLimit({ name, perHourEach, perDayTotal }: Limits) {
  function createLimiters() {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) return null;
    const redis = new Redis({ url, token });
    return {
      visitor: new Ratelimit({
        redis,
        prefix: `${name}:visitor`,
        limiter: Ratelimit.slidingWindow(perHourEach, "1 h"),
      }),
      site: perDayTotal
        ? new Ratelimit({
            redis,
            prefix: `${name}:site`,
            limiter: Ratelimit.fixedWindow(perDayTotal, "1 d"),
          })
        : null,
    };
  }

  // Kept between requests: they remember who is blocked without asking Redis
  let limiters: ReturnType<typeof createLimiters> | undefined;

  return async function checkLimits(headers: Headers): Promise<Verdict> {
    limiters ??= createLimiters();
    if (!limiters) {
      return process.env.NODE_ENV === "development"
        ? { ok: true }
        : { ok: false, reason: "not-set-up" };
    }

    // Vercel sets this header itself, so visitors can't fake it there
    const ip = headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    for (const reason of ["visitor", "site"] as const) {
      const result = await limiters[reason]?.limit(reason === "site" ? "all" : ip);
      if (!result) continue;
      // By default a slow Redis lets everyone through; better to pause
      if (result.reason === "timeout") throw new Error("Upstash timed out");
      if (!result.success) {
        const retryAfter = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
        return { ok: false, reason, retryAfter };
      }
    }
    return { ok: true };
  };
}
