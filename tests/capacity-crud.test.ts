import "./setup-env";
import test from "node:test";
import assert from "node:assert/strict";

import {
  CLASSROOM_CAPACITY,
  getClassroomLimit,
  TOTAL_CAPACITY,
} from "../lib/capacity";
import { parseJsonBody } from "../lib/validation";

test("capacity constants sum to TOTAL_CAPACITY (4 + 5 + 7 = 16)", () => {
  const sum = Object.values(CLASSROOM_CAPACITY).reduce((acc, n) => acc + n, 0);
  assert.equal(TOTAL_CAPACITY, 16);
  assert.equal(sum, TOTAL_CAPACITY);
  assert.equal(getClassroomLimit("Бяцхан Дэгдээхэй (1.5–2.5 нас)"), 4);
  assert.equal(getClassroomLimit("Сониуч Баавгай (2.5–3.5 нас)"), 5);
  assert.equal(getClassroomLimit("Ухаалаг Шар Шувуу (3.5–5 нас)"), 7);
  assert.equal(getClassroomLimit("Unknown"), 0);
});

test("parseJsonBody returns 400 on malformed JSON or non-object payload", async () => {
  const badJsonReq = new Request("http://localhost:3000/api/applications", {
    method: "POST",
    body: "{invalid-json",
    headers: { "Content-Type": "application/json" },
  });
  const res1 = await parseJsonBody(badJsonReq);
  assert.equal(res1.data, null);
  assert.equal(res1.error?.status, 400);

  const arrayReq = new Request("http://localhost:3000/api/applications", {
    method: "POST",
    body: JSON.stringify([1, 2, 3]),
    headers: { "Content-Type": "application/json" },
  });
  const res2 = await parseJsonBody(arrayReq);
  assert.equal(res2.data, null);
  assert.equal(res2.error?.status, 400);

  const validReq = new Request("http://localhost:3000/api/applications", {
    method: "POST",
    body: JSON.stringify({ hello: "world" }),
    headers: { "Content-Type": "application/json" },
  });
  const res3 = await parseJsonBody(validReq);
  assert.equal(res3.error, null);
  assert.deepEqual(res3.data, { hello: "world" });
});

test("optional live API auth/CRUD smoke checks when TEST_BASE_URL is set", async (t) => {
  const baseUrl = process.env.TEST_BASE_URL?.trim();
  if (!baseUrl) {
    t.skip("TEST_BASE_URL тохируулагдаагүй тул live HTTP тестийг алгаслаа.");
    return;
  }

  const unauthApps = await fetch(`${baseUrl}/api/applications`);
  assert.equal(unauthApps.status, 401);

  const unauthTours = await fetch(`${baseUrl}/api/tours`);
  assert.equal(unauthTours.status, 401);
});
