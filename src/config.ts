/** Settings read once from the environment, with defaults for local runs. */
export interface Config {
  port: number;
  /** Requests each client may make per window. */
  rateLimit: number;
  /** The rate limit's window, in milliseconds. */
  rateWindowMs: number;
  /** Clients that are never limited, by key, such as an internal health checker. */
  unlimitedKeys: Set<string>;
}

function positiveInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer, not ${raw}`);
  }
  return value;
}

export function readConfig(): Config {
  return {
    port: positiveInt("PORT", 3000),
    rateLimit: positiveInt("RATE_LIMIT", 60),
    rateWindowMs: positiveInt("RATE_WINDOW_SECONDS", 60) * 1000,
    unlimitedKeys: new Set(
      (process.env.UNLIMITED_KEYS ?? "")
        .split(",")
        .map((key) => key.trim())
        .filter(Boolean),
    ),
  };
}
