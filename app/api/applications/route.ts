import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { query } from "@/lib/db";
import {
  getCurrentUser,
  requireStaff,
  setSessionCookie,
  type SessionUser,
} from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";
import {
  applicationCreateSchema,
  parseJsonBody,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let sql = `
      SELECT public_id AS id, parent_name, email, phone, child_name, child_age,
             classroom, schedule_type, allergies, authorized_pickup, notes,
             status, created_at, updated_at
      FROM applications
      WHERE deleted_at IS NULL
    `;
    const params: unknown[] = [];

    if (status && status !== "all") {
      sql += ` AND status = $1`;
      params.push(status);
    }

    sql += ` ORDER BY created_at DESC`;

    const res = await query(sql, params);
    return NextResponse.json({ applications: res.rows });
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
      };
      await setSessionCookie(sessionUser);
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
