import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { revokeAllUserSessions } from "@/lib/auth";
import { query } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import { hashToken } from "@/lib/tokens";
import {
  parseJsonBody,
  resetPasswordSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `reset-password:${ip}`,
      limit: 5,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = resetPasswordSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const tokenHash = hashToken(parsed.data.token);
    const consumed = await query<{ user_id: number }>(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE token_hash = $1
         AND used_at IS NULL
         AND expires_at > NOW()
       RETURNING user_id`,
      [tokenHash]
    );

    if (consumed.rowCount === 0) {
      return NextResponse.json(
        { error: "Нууц үг сэргээх холбоос хүчингүй эсвэл хугацаа нь дууссан байна." },
        { status: 400 }
      );
    }

    const userId = consumed.rows[0].user_id;
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    await query(
      `UPDATE users
       SET password_hash = $1
       WHERE id = $2`,
      [passwordHash, userId]
    );

    // Invalidate all active sessions for security after password change
    await revokeAllUserSessions(userId);

    return NextResponse.json({
      ok: true,
      message: "Нууц үг амжилттай шинэчлэгдлээ. Одоо шинэ нууц үгээрээ нэвтэрнэ үү.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { error: "Нууц үг шинэчлэхэд алдаа гарлаа." },
      { status: 500 }
    );
  }
}
