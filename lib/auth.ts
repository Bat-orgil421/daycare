import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: "parent" | "staff";
  emailVerified?: boolean;
}

export interface VerifiedSessionToken extends SessionUser {
  jti: string;
}

export const COOKIE_NAME = "ln_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET орчны хувьсагч тохируулагдаагүй эсвэл 32-оос цөөн тэмдэгттэй байна."
    );
  }
  return secret;
}

/**
 * Signs an HMAC-SHA256 session token bound to a specific DB session `jti`.
 */
export function signSessionToken(user: SessionUser, jti: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      ...user,
      jti,
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

/**
 * Verifies the HMAC signature, expiration, and presence of `jti` on a session token.
 */
export function verifySessionToken(token: string): VerifiedSessionToken | null {
  try {
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;

    const expectedSig = crypto
      .createHmac("sha256", getSecret())
      .update(payload)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (
      !decoded.exp ||
      decoded.exp < Date.now() ||
      typeof decoded.id !== "string" ||
      decoded.id.length === 0 ||
      typeof decoded.jti !== "string" ||
      decoded.jti.length === 0
    ) {
      return null;
    }

    return {
      id: decoded.id,
      jti: decoded.jti,
      fullName: decoded.fullName,
      email: decoded.email,
      phone: decoded.phone || "",
      role: decoded.role === "staff" ? "staff" : "parent",
    };
  } catch {
    return null;
  }
}

/**
 * Persists a new stateful session in PostgreSQL and sets the signed HTTP-only cookie.
 */
export async function setSessionCookie(
  user: SessionUser,
  internalUserId?: number
): Promise<void> {
  let dbUserId = internalUserId;
  if (!dbUserId) {
    const res = await query<{ id: number }>(
      `SELECT id FROM users WHERE public_id = $1 LIMIT 1`,
      [user.id]
    );
    dbUserId = res.rows[0]?.id;
  }
  if (!dbUserId) {
    throw new Error("Хэрэглэгчийн бүртгэл олдсонгүй.");
  }

  const jti = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await query(
    `INSERT INTO sessions (jti, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [jti, dbUserId, expiresAt]
  );

  const token = signSessionToken(user, jti);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Revokes the current cookie's session in PostgreSQL and clears the session cookie.
 */
export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) {
    const verified = verifySessionToken(token);
    if (verified) {
      await query(
        `UPDATE sessions SET revoked_at = NOW() WHERE jti = $1 AND revoked_at IS NULL`,
        [verified.jti]
      );
    }
  }
  await clearSessionCookie();
}

/**
 * Revokes all active sessions for a user (used on password reset or access revocation).
 */
export async function revokeAllUserSessions(internalUserId: number): Promise<void> {
  await query(
    `UPDATE sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`,
    [internalUserId]
  );
}

/**
 * Revokes all active sessions for a user by their `public_id`.
 */
export async function revokeAllUserSessionsByPublicId(publicId: string): Promise<void> {
  await query(
    `UPDATE sessions
     SET revoked_at = NOW()
     WHERE user_id = (SELECT id FROM users WHERE public_id = $1 LIMIT 1)
       AND revoked_at IS NULL`,
    [publicId]
  );
}

/**
 * Verifies the session cookie signature AND confirms the session is active in PostgreSQL.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = verifySessionToken(token);
  if (!verified) return null;

  const res = await query<{
    public_id: string;
    full_name: string;
    email: string;
    phone: string;
    role: string;
    email_verified_at: Date | null;
  }>(
    `SELECT u.public_id, u.full_name, u.email, u.phone, u.role, u.email_verified_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.jti = $1
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()
     LIMIT 1`,
    [verified.jti]
  );

  if (res.rowCount === 0) return null;

  const row = res.rows[0];
  return {
    id: row.public_id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || "",
    role: row.role === "staff" ? "staff" : "parent",
    emailVerified: Boolean(row.email_verified_at),
  };
}

export async function requireUser(): Promise<
  { user: SessionUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Нэвтрэх шаардлагатай." },
        { status: 401 }
      ),
    };
  }
  return { user, error: null };
}

export async function requireStaff(): Promise<
  { user: SessionUser; error: null } | { user: null; error: NextResponse }
> {
  const auth = await requireUser();
  if (auth.error) return auth;
  if (auth.user.role !== "staff") {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Зөвхөн багш, удирдлага хандах эрхтэй." },
        { status: 403 }
      ),
    };
  }
  return auth;
}
