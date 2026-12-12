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
  parsePagination,
  tourCreateSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.trim() || "";
    const date = searchParams.get("date")?.trim() || "";
    const { page, limit, offset } = parsePagination(searchParams, 20, 100);

    const conditions = ["deleted_at IS NULL"];
    const params: unknown[] = [];

    if (status && status !== "all") {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      params.push(date);
      conditions.push(`preferred_date = $${params.length}::date`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(`(parent_name ILIKE $${idx} OR phone ILIKE $${idx})`);
    }

    const whereClause = conditions.join(" AND ");

    const countRes = await query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM tour_requests
       WHERE ${whereClause}`,
      params
    );
    const total = countRes.rows[0]?.total ?? 0;

    const listParams = [...params, limit, offset];
    const res = await query(
      `SELECT public_id AS id, parent_name, phone,
              preferred_date::text AS preferred_date, child_age, status, created_at
       FROM tour_requests
       WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );

    return NextResponse.json({
      tours: res.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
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
