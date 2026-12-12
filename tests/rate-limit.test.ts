import "./setup-env";
import test from "node:test";
import assert from "node:assert/strict";

import { getClientIp, rateLimitResponse } from "../lib/rate-limit";

test("getClientIp extracts first forwarded IP or falls back cleanly", () => {
  const reqForwarded = new Request("http://localhost:3000/api/auth/login", {
    headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
  });
  assert.equal(getClientIp(reqForwarded), "203.0.113.10");

  const reqRealIp = new Request("http://localhost:3000/api/auth/login", {
    headers: { "x-real-ip": "198.51.100.42" },
  });
  assert.equal(getClientIp(reqRealIp), "198.51.100.42");

  const reqNoIp = new Request("http://localhost:3000/api/auth/login");
  assert.equal(getClientIp(reqNoIp), "unknown");
});

test("rateLimitResponse returns 429 with Retry-After header", async () => {
  const res = rateLimitResponse(45);
  assert.equal(res.status, 429);
  assert.equal(res.headers.get("Retry-After"), "45");
  const body = (await res.json()) as { error?: string };
  assert.ok(body.error && body.error.length > 0);
});
