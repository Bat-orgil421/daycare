import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAppBaseUrl, sendPasswordResetEmail } from "@/lib/mailer";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import { issuePasswordResetToken } from "@/lib/tokens";
import {
  forgotPasswordSchema,
  parseJsonBody,
  validationErrorResponse,
} from "@/lib/validation";

const GENERIC_SUCCESS_MESSAGE =
  "Хэрэв энэ и-мэйл хаяг бүртгэлтэй бол нууц үг сэргээх холбоос илгээгдлээ.";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `forgot-password:${ip}`,
      limit: 5,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = forgotPasswordSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const { email } = parsed.data;
    const res = await query<{
      id: number;
      full_name: string;
      email: string;
    }>(
      `SELECT id, full_name, email
       FROM users
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email]
    );

    if ((res.rowCount ?? 0) > 0) {
      const user = res.rows[0];
      const rawToken = await issuePasswordResetToken(user.id);
      const resetUrl = `${getAppBaseUrl()}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail({
        to: user.email,
        fullName: user.full_name,
        resetUrl,
      });
    }

    return NextResponse.json({
      ok: true,
      message: GENERIC_SUCCESS_MESSAGE,
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Хүсэлт боловсруулахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}
