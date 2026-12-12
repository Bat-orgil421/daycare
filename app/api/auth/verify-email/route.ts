import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import { hashToken } from "@/lib/tokens";
import {
  parseJsonBody,
  validationErrorResponse,
  verifyEmailSchema,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `verify-email:${ip}`,
      limit: 10,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = verifyEmailSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const tokenHash = hashToken(parsed.data.token);
    const consumed = await query<{ user_id: number }>(
      `UPDATE email_verification_tokens
       SET used_at = NOW()
       WHERE token_hash = $1
         AND used_at IS NULL
         AND expires_at > NOW()
       RETURNING user_id`,
      [tokenHash]
    );

    if (consumed.rowCount === 0) {
      return NextResponse.json(
        { error: "Баталгаажуулах холбоос хүчингүй эсвэл хугацаа нь дууссан байна." },
        { status: 400 }
      );
    }

    const userId = consumed.rows[0].user_id;
    const updatedUser = await query<{ email: string }>(
      `UPDATE users
       SET email_verified_at = COALESCE(email_verified_at, NOW())
       WHERE id = $1
       RETURNING email`,
      [userId]
    );

    const userEmail = updatedUser.rows[0]?.email;
    if (userEmail) {
      // Safely link previously submitted applications only after email ownership is verified
      await query(
        `UPDATE applications
         SET user_id = $1
         WHERE LOWER(email) = LOWER($2)
           AND user_id IS NULL
           AND deleted_at IS NULL`,
        [userId, userEmail]
      );
    }

    return NextResponse.json({
      ok: true,
      message: "И-мэйл хаяг амжилттай баталгаажлаа.",
    });
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.json(
      { error: "И-мэйл баталгаажуулахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}
