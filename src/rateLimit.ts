import type { IncomingMessage, ServerResponse } from "node:http";

/** Where a client stands in the current window. */
export interface Decision {
  allowed: boolean;
  /** Requests left in the window after this one. */
  remaining: number;
  /** When the window resets, in milliseconds since the epoch. */
  resetAt: number;
}

interface Window {
  count: number;
  resetAt: number;
}

/**
 * A fixed-window limiter: each client gets `limit` requests per `windowMs`.
 * Windows live in memory, so each instance of the server counts on its own.
 */
export class RateLimiter {
  private readonly windows = new Map<string, Window>();

  constructor(
    readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  /** Counts one request from `key` and says whether it may go ahead. */
  take(key: string): Decision {
    const now = this.now();
    let window = this.windows.get(key);
    if (!window || window.resetAt <= now) {
      window = { count: 0, resetAt: now + this.windowMs };
      this.windows.set(key, window);
    }
    window.count += 1;
    return {
      allowed: window.count <= this.limit,
      remaining: Math.max(0, this.limit - window.count),
      resetAt: window.resetAt,
    };
  }

  /** Forgets windows that have ended, so idle clients don't pile up. */
  prune(): void {
    const now = this.now();
    for (const [key, window] of this.windows) {
      if (window.resetAt <= now) this.windows.delete(key);
    }
  }
}

/**
 * The key a request is counted under: its API key when it sends one, else the
 * address it came from. Behind a proxy that's the first X-Forwarded-For entry.
 */
export function clientKey(req: IncomingMessage): string {
  const apiKey = req.headers["x-api-key"];
  if (typeof apiKey === "string" && apiKey.length > 0) return `key:${apiKey}`;
  const forwarded = req.headers["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
  return `ip:${first || req.socket.remoteAddress || "unknown"}`;
}

/**
 * Tells the client where it stands, as GitHub's and IETF's draft headers do, so it
 * can slow down before it's refused. A refused request also says when to retry.
 */
export function writeRateLimitHeaders(
  res: ServerResponse,
  limit: number,
  decision: Decision,
  now = Date.now(),
): void {
  const resetSeconds = Math.max(0, Math.ceil((decision.resetAt - now) / 1000));
  res.setHeader("RateLimit-Limit", limit);
  res.setHeader("RateLimit-Remaining", decision.remaining);
  res.setHeader("RateLimit-Reset", resetSeconds);
  if (!decision.allowed) res.setHeader("Retry-After", resetSeconds);
}
