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
      `SELECT a.public_id AS id, a.parent_name, a.email, a.phone, a.child_name,
              a.child_age, a.classroom, a.schedule_type, a.allergies,
              a.authorized_pickup, a.notes, a.status, a.created_at
       FROM applications a
       INNER JOIN users u ON u.id = a.user_id
       WHERE u.public_id = $1 AND a.deleted_at IS NULL
       ORDER BY a.created_at DESC`,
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
