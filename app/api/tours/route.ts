import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { query } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import {
  parseJsonBody,
  tourCreateSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET() {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const res = await query(
      `SELECT public_id AS id, parent_name, phone,
              preferred_date::text AS preferred_date, child_age, status, created_at
       FROM tour_requests
       WHERE deleted_at IS NULL
       ORDER BY created_at DESC`
    );
    return NextResponse.json({ tours: res.rows });
  } catch (err) {
    console.error("GET tours error:", err);
    return NextResponse.json(
      { error: "Аялал захиалгуудыг татахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `tours:${ip}`,
      limit: 5,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = tourCreateSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const { parentName, phone, preferredDate, childAge } = parsed.data;

    const publicId = nanoid(12);
    const inserted = await query(
      `INSERT INTO tour_requests (public_id, parent_name, phone, preferred_date, child_age)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING public_id AS id, parent_name, phone,
                 preferred_date::text AS preferred_date, child_age, status, created_at`,
      [publicId, parentName, phone, preferredDate, childAge]
    );

    return NextResponse.json({ tour: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error("POST tour error:", err);
    return NextResponse.json(
      { error: "Цаг захиалахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}
