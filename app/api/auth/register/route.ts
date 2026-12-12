import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { query } from "@/lib/db";
import { setSessionCookie, type SessionUser } from "@/lib/auth";
import { getAppBaseUrl, sendVerificationEmail } from "@/lib/mailer";
import { issueEmailVerificationToken } from "@/lib/tokens";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import {
  parseJsonBody,
  registerSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `register:${ip}`,
      limit: 5,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = registerSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const { fullName, email, phone, password } = parsed.data;

    const existing = await query<{ id: number }>(
      `SELECT id FROM users WHERE email = $1 LIMIT 1`,
      [email]
    );
    if ((existing.rowCount ?? 0) > 0) {
      return NextResponse.json(
        { error: "Энэ и-мэйл хаяг аль хэдийн бүртгэлтэй байна." },
        { status: 409 }
      );
    }

    const publicId = nanoid(12);
    const passwordHash = await bcrypt.hash(password, 10);
    const inserted = await query<{
      id: number;
      public_id: string;
      full_name: string;
      email: string;
      phone: string;
      role: string;
    }>(
      `INSERT INTO users (public_id, full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5, 'parent')
       RETURNING id, public_id, full_name, email, phone, role`,
      [publicId, fullName, email, phone, passwordHash]
    );

    const row = inserted.rows[0];
    const user: SessionUser = {
      id: row.public_id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      role: "parent",
      emailVerified: false,
    };

    const verifyToken = await issueEmailVerificationToken(row.id);
    const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${verifyToken}`;
    const mailResult = await sendVerificationEmail({
      to: row.email,
      fullName: row.full_name,
      verifyUrl,
    });

    await setSessionCookie(user, row.id);
    return NextResponse.json(
      { user, verificationEmailSent: mailResult.success },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Бүртгэл үүсгэхэд серверийн алдаа гарлаа." },
      { status: 500 }
    );
  }
}
