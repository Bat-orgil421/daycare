import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null, applications: [] });
    }

    const apps = await query(
      `SELECT id, parent_name, email, phone, child_name, child_age, classroom,
              schedule_type, allergies, authorized_pickup, notes, status, created_at
       FROM applications
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user.id]
    );

    return NextResponse.json({
      user,
      applications: apps.rows,
    });
  } catch (err) {
    console.error("Me error:", err);
    return NextResponse.json({ user: null, applications: [] }, { status: 500 });
  }
}
