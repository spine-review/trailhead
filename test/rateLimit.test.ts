import assert from "node:assert/strict";
import type { IncomingMessage } from "node:http";
import { test } from "node:test";
import { clientKey, RateLimiter } from "../src/rateLimit.js";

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
