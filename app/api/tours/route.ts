import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireStaff } from "@/lib/auth";

export async function GET() {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const res = await query(
      `SELECT id, parent_name, phone, preferred_date, child_age, status, created_at
       FROM tour_requests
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
    const body = await request.json();
    const parentName = String(body.parentName || "").trim();
    const phone = String(body.phone || "").trim();
    const preferredDate = String(body.preferredDate || "").trim();
    const childAge = String(body.childAge || "").trim();

    if (!parentName || !phone || !preferredDate || !childAge) {
      return NextResponse.json(
        { error: "Бүх талбарыг бүрэн бөглөнө үү." },
        { status: 400 }
      );
    }

    const inserted = await query(
      `INSERT INTO tour_requests (parent_name, phone, preferred_date, child_age)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [parentName, phone, preferredDate, childAge]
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
