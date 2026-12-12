import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { getAppBaseUrl, sendVerificationEmail } from "@/lib/mailer";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import { issueEmailVerificationToken } from "@/lib/tokens";

export async function POST(request: Request) {
  try {
    const auth = await requireUser();
    if (auth.error) return auth.error;

    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `resend-verify:${auth.user.id}:${ip}`,
      limit: 3,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const res = await query<{
      id: number;
      full_name: string;
      email: string;
      email_verified_at: Date | null;
    }>(
      `SELECT id, full_name, email, email_verified_at
       FROM users
       WHERE public_id = $1
       LIMIT 1`,
      [auth.user.id]
    );

    if (res.rowCount === 0) {
      return NextResponse.json(
        { error: "Хэрэглэгчийн бүртгэл олдсонгүй." },
        { status: 404 }
      );
    }

    const row = res.rows[0];
    if (row.email_verified_at) {
      return NextResponse.json({
        ok: true,
        alreadyVerified: true,
        message: "Таны и-мэйл хаяг аль хэдийн баталгаажсан байна.",
      });
    }

    const rawToken = await issueEmailVerificationToken(row.id);
    const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${rawToken}`;
    const mailResult = await sendVerificationEmail({
      to: row.email,
      fullName: row.full_name,
      verifyUrl,
    });

    if (!mailResult.success) {
      return NextResponse.json(
        { error: mailResult.error || "И-мэйл илгээж чадсангүй." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Баталгаажуулах холбоосыг таны и-мэйл рүү илгээлээ.",
    });
  } catch (err) {
    console.error("Resend verification error:", err);
    return NextResponse.json(
      { error: "Баталгаажуулах и-мэйл илгээхэд алдаа гарлаа." },
      { status: 500 }
    );
  }
}
