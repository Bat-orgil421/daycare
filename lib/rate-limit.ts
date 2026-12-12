import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export interface RateLimitOptions {
  key: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Extract client IP address from Vercel / reverse-proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

/**
 * PostgreSQL-backed distributed rate limiter safe for Vercel Serverless functions.
 */
export async function checkRateLimit({
  key,
  limit,
  windowMs,
}: RateLimitOptions): Promise<RateLimitResult> {
  // Opportunistic cleanup of expired buckets (~5% of requests)
  if (Math.random() < 0.05) {
    await query(`DELETE FROM rate_limits WHERE reset_at <= NOW()`).catch(
      () => undefined
    );
  }

  const res = await query<{ count: number; retry_after_sec: number }>(
    `INSERT INTO rate_limits (key, count, reset_at)
     VALUES ($1, 1, NOW() + ($2::text || ' milliseconds')::interval)
     ON CONFLICT (key) DO UPDATE
     SET count = CASE
           WHEN rate_limits.reset_at <= NOW() THEN 1
           ELSE rate_limits.count + 1
         END,
         reset_at = CASE
           WHEN rate_limits.reset_at <= NOW() THEN NOW() + ($2::text || ' milliseconds')::interval
           ELSE rate_limits.reset_at
         END
     RETURNING count,
               GREATEST(1, CEIL(EXTRACT(EPOCH FROM (reset_at - NOW()))))::integer AS retry_after_sec`,
    [key, windowMs]
  );

  const row = res.rows[0];
  const count = row?.count ?? 1;
  const retryAfterSec = row?.retry_after_sec ?? Math.ceil(windowMs / 1000);

  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfterSec,
  };
}

export function rateLimitResponse(retryAfterSec: number): NextResponse {
  return NextResponse.json(
    {
      error:
        "Хэт олон хүсэлт илгээсэн байна. Түр хүлээгээд дахин оролдоно уу.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
      },
    }
  );
}
