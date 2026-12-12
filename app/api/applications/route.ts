import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { getCapacitySummary } from "@/lib/capacity";
import { query } from "@/lib/db";
import {
  getCurrentUser,
  requireStaff,
  setSessionCookie,
  type SessionUser,
} from "@/lib/auth";
import { getAppBaseUrl, sendVerificationEmail } from "@/lib/mailer";
import { issueEmailVerificationToken } from "@/lib/tokens";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import {
  applicationCreateSchema,
  parseJsonBody,
  parsePagination,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.trim() || "";
    const { page, limit, offset } = parsePagination(searchParams, 20, 100);

    const conditions = ["deleted_at IS NULL"];
    const params: unknown[] = [];

    if (status && status !== "all") {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(child_name ILIKE $${idx} OR parent_name ILIKE $${idx} OR email ILIKE $${idx} OR phone ILIKE $${idx})`
      );
    }

    const whereClause = conditions.join(" AND ");

    const countRes = await query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM applications
       WHERE ${whereClause}`,
      params
    );
    const total = countRes.rows[0]?.total ?? 0;

    const listParams = [...params, limit, offset];
    const res = await query(
      `SELECT public_id AS id, parent_name, email, phone, child_name, child_age,
              classroom, schedule_type, allergies, authorized_pickup, notes,
              status, created_at, updated_at
       FROM applications
       WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );

    const [statsRes, capacity] = await Promise.all([
      query<{ total: number; pending: number; approved: number }>(
        `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
           COUNT(*) FILTER (WHERE status = 'approved')::int AS approved
         FROM applications
         WHERE deleted_at IS NULL`
      ),
      getCapacitySummary(),
    ]);

    const stats = statsRes.rows[0] ?? { total: 0, pending: 0, approved: 0 };

    return NextResponse.json({
      applications: res.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      stats,
      capacity,
    });
  } catch (err) {
    console.error("GET applications error:", err);
    return NextResponse.json(
      { error: "Өргөдлүүдийг татахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit({
      key: `applications:${ip}`,
      limit: 5,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = applicationCreateSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const {
      parentName,
      email,
      phone,
      childName,
      childAge,
      classroom,
      scheduleType,
      allergies,
      authorizedPickup,
      notes,
      password,
    } = parsed.data;

    const currentUser = await getCurrentUser();
    let userId: number | null = null;
    if (currentUser) {
      const userRow = await query<{ id: number }>(
        `SELECT id FROM users WHERE public_id = $1 LIMIT 1`,
        [currentUser.id]
      );
      userId = userRow.rows[0]?.id ?? null;
    }

    // If user is not logged in and provided a password, create their parent account only for new emails
    if (!userId && password.length >= 6) {
      const existing = await query<{ id: number }>(
        `SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1`,
        [email]
      );
      if ((existing.rowCount ?? 0) > 0) {
        return NextResponse.json(
          {
            error:
              "Энэ и-мэйл хаяг аль хэдийн бүртгэлтэй байна. Нэвтэрсний дараа өргөдөл илгээнэ үү.",
          },
          { status: 409 }
        );
      }

      const userPublicId = nanoid(12);
      const hash = await bcrypt.hash(password, 10);
      const createdUser = await query<{
        id: number;
        public_id: string;
        full_name: string;
        email: string;
        phone: string;
      }>(
        `INSERT INTO users (public_id, full_name, email, phone, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, 'parent')
         RETURNING id, public_id, full_name, email, phone`,
        [userPublicId, parentName, email, phone, hash]
      );
      const u = createdUser.rows[0];
      userId = u.id;
      const sessionUser: SessionUser = {
        id: u.public_id,
        fullName: u.full_name,
        email: u.email,
        phone: u.phone,
        role: "parent",
        emailVerified: false,
      };
      const verifyToken = await issueEmailVerificationToken(u.id);
      const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${verifyToken}`;
      await sendVerificationEmail({
        to: u.email,
        fullName: u.full_name,
        verifyUrl,
      });
      await setSessionCookie(sessionUser, u.id);
    }

    const appPublicId = nanoid(12);
    const inserted = await query(
      `INSERT INTO applications (
        public_id, user_id, parent_name, email, phone, child_name, child_age,
        classroom, schedule_type, allergies, authorized_pickup, notes, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'pending')
      RETURNING public_id AS id, parent_name, email, phone, child_name, child_age,
                classroom, schedule_type, allergies, authorized_pickup, notes,
                status, created_at, updated_at`,
      [
        appPublicId,
        userId,
        parentName,
        email,
        phone,
        childName,
        childAge,
        classroom,
        scheduleType,
        allergies,
        authorizedPickup,
        notes,
      ]
    );

    return NextResponse.json(
      { application: inserted.rows[0] },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST application error:", err);
    return NextResponse.json(
      { error: "Өргөдөл хадгалахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}
