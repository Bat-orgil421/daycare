import "./setup-env";
import test from "node:test";
import assert from "node:assert/strict";

import { signSessionToken, verifySessionToken, type SessionUser } from "../lib/auth";
import { generateRawToken, hashToken } from "../lib/tokens";
import {
  applicationCreateSchema,
  emailSchema,
  parsePagination,
  passwordSchema,
  phoneSchema,
  tourCreateSchema,
} from "../lib/validation";

const SAMPLE_USER: SessionUser = {
  id: "usr_abc12345",
  fullName: "Б. Болормаа",
  email: "bolormaa@example.mn",
  phone: "99112233",
  role: "parent",
};

test("signSessionToken and verifySessionToken roundtrip with jti", () => {
  const token = signSessionToken(SAMPLE_USER, "jti-session-123");
  const verified = verifySessionToken(token);

  assert.ok(verified);
  assert.equal(verified.id, SAMPLE_USER.id);
  assert.equal(verified.email, SAMPLE_USER.email);
  assert.equal(verified.role, "parent");
  assert.equal(verified.jti, "jti-session-123");
});

test("verifySessionToken rejects tampered signature", () => {
  const token = signSessionToken(SAMPLE_USER, "jti-session-123");
  const [payload, sig] = token.split(".");
  const tamperedSig = `${sig.slice(0, -1)}${sig.endsWith("a") ? "b" : "a"}`;
  assert.equal(verifySessionToken(`${payload}.${tamperedSig}`), null);
});

test("verifySessionToken rejects token without jti", () => {
  const payload = Buffer.from(
    JSON.stringify({ ...SAMPLE_USER, exp: Date.now() + 60_000 })
  ).toString("base64url");
  assert.equal(verifySessionToken(`${payload}.invalidsig`), null);
});

test("generateRawToken and hashToken produce deterministic SHA-256 hex", () => {
  const raw = generateRawToken();
  assert.match(raw, /^[a-f0-9]{64}$/);
  const h1 = hashToken(raw);
  const h2 = hashToken(raw);
  assert.equal(h1, h2);
  assert.match(h1, /^[a-f0-9]{64}$/);
  assert.notEqual(h1, raw);
});

test("validation schemas enforce Mongolian 8-digit phone, email, and password", () => {
  assert.equal(emailSchema.parse("  Parent@Example.MN "), "parent@example.mn");
  assert.equal(phoneSchema.parse("99112233"), "99112233");
  assert.throws(() => phoneSchema.parse("9911223"));
  assert.throws(() => phoneSchema.parse("+97699112233"));
  assert.throws(() => phoneSchema.parse("abcdefgh"));

  assert.equal(passwordSchema.parse("secret6"), "secret6");
  assert.throws(() => passwordSchema.parse("12345"));
  assert.throws(() => passwordSchema.parse("a".repeat(73)));
});

test("applicationCreateSchema and tourCreateSchema validate enums and dates", () => {
  const app = applicationCreateSchema.parse({
    parentName: "Д. Тэмүүлэн",
    email: "temuulen@example.mn",
    phone: "88112233",
    childName: "Т. Мишээл",
    childAge: "3 нас",
    classroom: "Сониуч Баавгай (2.5–3.5 нас)",
    scheduleType: "Бүтэн өдөр (08:00–18:00)",
  });
  assert.equal(app.classroom, "Сониуч Баавгай (2.5–3.5 нас)");

  const tour = tourCreateSchema.parse({
    parentName: "Г. Анужин",
    phone: "99001122",
    preferredDate: "2026-12-20",
    childAge: "2 нас",
  });
  assert.equal(tour.preferredDate, "2026-12-20");

  assert.throws(() =>
    tourCreateSchema.parse({
      parentName: "Г. Анужин",
      phone: "99001122",
      preferredDate: "20-12-2026",
      childAge: "2 нас",
    })
  );
});

test("parsePagination clamps page and limit safely", () => {
  const p1 = parsePagination(new URLSearchParams("page=2&limit=15"));
  assert.deepEqual(p1, { page: 2, limit: 15, offset: 15 });

  const p2 = parsePagination(new URLSearchParams("page=-5&limit=500"), 20, 100);
  assert.deepEqual(p2, { page: 1, limit: 100, offset: 0 });
});
