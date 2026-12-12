import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { setSessionCookie, type SessionUser } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import {
  loginSchema,
  parseJsonBody,
  validationErrorResponse,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `login:${ip}`,
      limit: 10,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = loginSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const { email, password } = parsed.data;

    const res = await query<{
      id: number;
      public_id: string;
      full_name: string;
      email: string;
      phone: string;
      password_hash: string;
      role: string;
      email_verified_at: Date | null;
    }>(
      `SELECT id, public_id, full_name, email, phone, password_hash, role, email_verified_at
       FROM users WHERE email = $1 LIMIT 1`,
      [email]
    );

    if (res.rowCount === 0) {
      return NextResponse.json(
        { error: "И-мэйл эсвэл нууц үг буруу байна." },
        { status: 401 }
      );
    }

    const row = res.rows[0];
    const valid = await bcrypt.compare(password, row.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "И-мэйл эсвэл нууц үг буруу байна." },
        { status: 401 }
      );
    }

    const user: SessionUser = {
      id: row.public_id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      role: row.role === "staff" ? "staff" : "parent",
      emailVerified: Boolean(row.email_verified_at),
    };

    await setSessionCookie(user, row.id);
    return NextResponse.json({ user });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Нэвтрэхэд алдаа гарлаа." },
      { status: 500 }
    );
  }
}
