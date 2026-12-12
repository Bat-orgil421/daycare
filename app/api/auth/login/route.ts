import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { setSessionCookie, type SessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "И-мэйл болон нууц үгээ оруулна уу." },
        { status: 400 }
      );
    }

    const res = await query<{
      id: number;
      full_name: string;
      email: string;
      phone: string;
      password_hash: string;
      role: string;
    }>(
      `SELECT id, full_name, email, phone, password_hash, role
       FROM users WHERE email = $1 LIMIT 1`,
      [email]
    );

    if (res.rowCount === 0) {
      return NextResponse.json(
        { error: "И-мэйл эсвэл нууц үг буруу байна." },
        { status: 401 }
      );
    }

    const row = res.rows[0];
    const valid = await bcrypt.compare(password, row.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "И-мэйл эсвэл нууц үг буруу байна." },
        { status: 401 }
      );
    }

    const user: SessionUser = {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      role: row.role === "staff" ? "staff" : "parent",
    };

    await setSessionCookie(user);
    return NextResponse.json({ user });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Нэвтрэхэд алдаа гарлаа." },
      { status: 500 }
    );
  }
}
