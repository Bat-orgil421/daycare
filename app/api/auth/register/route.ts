import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { setSessionCookie, type SessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Нэр, и-мэйл болон нууц үгийг бүрэн бөглөнө үү." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Нууц үг хамгийн багадаа 6 тэмдэгттэй байх ёстой." },
        { status: 400 }
      );
    }

    const existing = await query<{ id: number }>(
      `SELECT id FROM users WHERE email = $1 LIMIT 1`,
      [email]
    );
    if ((existing.rowCount ?? 0) > 0) {
      return NextResponse.json(
        { error: "Энэ и-мэйл хаяг аль хэдийн бүртгэлтэй байна." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const inserted = await query<{
      id: number;
      full_name: string;
      email: string;
      phone: string;
      role: string;
    }>(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'parent')
       RETURNING id, full_name, email, phone, role`,
      [fullName, email, phone, passwordHash]
    );

    const row = inserted.rows[0];
    const user: SessionUser = {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      role: "parent",
    };

    // Link any previously submitted applications with the same email
    await query(
      `UPDATE applications SET user_id = $1 WHERE LOWER(email) = $2 AND user_id IS NULL`,
      [user.id, email]
    );

    await setSessionCookie(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Бүртгэл үүсгэхэд серверийн алдаа гарлаа." },
      { status: 500 }
    );
  }
}
