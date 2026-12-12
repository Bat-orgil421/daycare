import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: "parent" | "staff";
}

export const COOKIE_NAME = "ln_session";

function getSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET орчны хувьсагч тохируулагдаагүй эсвэл 32-оос цөөн тэмдэгттэй байна."
    );
  }
  return secret;
}

export function signSessionToken(user: SessionUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      ...user,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): SessionUser | null {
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
      decoded.id.length === 0
    ) {
      return null;
    }

    return {
      id: decoded.id,
      fullName: decoded.fullName,
      email: decoded.email,
      phone: decoded.phone || "",
      role: decoded.role === "staff" ? "staff" : "parent",
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = signSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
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
