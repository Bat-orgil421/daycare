import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import {
  getCurrentUser,
  requireStaff,
  setSessionCookie,
  type SessionUser,
} from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let sql = `
      SELECT id, user_id, parent_name, email, phone, child_name, child_age,
             classroom, schedule_type, allergies, authorized_pickup, notes,
             status, created_at, updated_at
      FROM applications
    `;
    const params: unknown[] = [];

    if (status && status !== "all") {
      sql += ` WHERE status = $1`;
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
    const body = await request.json();
    const parentName = String(body.parentName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const childName = String(body.childName || "").trim();
    const childAge = String(body.childAge || "").trim();
    const classroom = String(
      body.classroom || "Сониуч Баавгай (2.5–3.5 нас)"
    ).trim();
    const scheduleType = String(
      body.scheduleType || "Бүтэн өдөр (08:00–18:00)"
    ).trim();
    const allergies = String(body.allergies || "").trim();
    const authorizedPickup = String(body.authorizedPickup || "").trim();
    const notes = String(body.notes || "").trim();
    const password = String(body.password || "");

    if (!parentName || !email || !phone || !childName || !childAge) {
      return NextResponse.json(
        { error: "Шаардлагатай бүх талбарыг бөглөнө үү." },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUser();
    let userId: number | null = currentUser?.id ?? null;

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

      const hash = await bcrypt.hash(password, 10);
      const createdUser = await query<{
        id: number;
        full_name: string;
        email: string;
        phone: string;
      }>(
        `INSERT INTO users (full_name, email, phone, password_hash, role)
         VALUES ($1, $2, $3, $4, 'parent')
         RETURNING id, full_name, email, phone`,
        [parentName, email, phone, hash]
      );
      const u = createdUser.rows[0];
      userId = u.id;
      const sessionUser: SessionUser = {
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        phone: u.phone,
        role: "parent",
      };
      await setSessionCookie(sessionUser);
    }

    const inserted = await query(
      `INSERT INTO applications (
        user_id, parent_name, email, phone, child_name, child_age,
        classroom, schedule_type, allergies, authorized_pickup, notes, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending')
      RETURNING *`,
      [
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
