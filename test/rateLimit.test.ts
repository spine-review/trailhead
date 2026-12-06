import assert from "node:assert/strict";
import type { IncomingMessage, ServerResponse } from "node:http";
import { test } from "node:test";
import { clientKey, RateLimiter, writeRateLimitHeaders } from "../src/rateLimit.js";

test("a client gets its limit, then is refused until the window resets", () => {
  let now = 0;
  const limiter = new RateLimiter(2, 1000, () => now);
  assert.equal(limiter.take("a").allowed, true);
  assert.equal(limiter.take("a").remaining, 0);
  assert.equal(limiter.take("a").allowed, false);
  // Another client has its own window.
  assert.equal(limiter.take("b").allowed, true);
  now = 1000;
  assert.equal(limiter.take("a").allowed, true);
});

test("pruning forgets ended windows", () => {
  let now = 0;
  const limiter = new RateLimiter(1, 1000, () => now);
  limiter.take("a");
  now = 2000;
  limiter.prune();
  assert.equal(limiter.take("a").remaining, 0);
});

function request(headers: Record<string, string>, remoteAddress = "10.0.0.1"): IncomingMessage {
  return { headers, socket: { remoteAddress } } as unknown as IncomingMessage;
}

test("an API key names the client before its address", () => {
  assert.equal(clientKey(request({ "x-api-key": "abc" })), "key:abc");
  assert.equal(clientKey(request({ "x-forwarded-for": "203.0.113.7, 10.0.0.2" })), "ip:203.0.113.7");
  assert.equal(clientKey(request({})), "ip:10.0.0.1");
});

test("headers say what's left, and a refusal says when to retry", () => {
  const headers = new Map<string, unknown>();
  const res = { setHeader: (name: string, value: unknown) => headers.set(name, value) } as unknown as ServerResponse;
  writeRateLimitHeaders(res, 60, { allowed: false, remaining: 0, resetAt: 30_500 }, 1_000);
  assert.equal(headers.get("RateLimit-Limit"), 60);
  assert.equal(headers.get("RateLimit-Remaining"), 0);
  assert.equal(headers.get("RateLimit-Reset"), 30);
  assert.equal(headers.get("Retry-After"), 30);
});
