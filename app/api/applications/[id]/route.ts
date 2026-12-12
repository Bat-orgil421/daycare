import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireStaff } from "@/lib/auth";

const ALLOWED_STATUSES = new Set([
  "pending",
  "approved",
  "waitlist",
  "rejected",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Буруу ID байна." }, { status: 400 });
    }

    const body = await request.json();
    const status = String(body.status || "");

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Буруу төлөв байна." },
        { status: 400 }
      );
    }

    const updated = await query(
      `UPDATE applications
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, numericId]
    );

    if (updated.rowCount === 0) {
      return NextResponse.json(
        { error: "Өргөдөл олдсонгүй." },
        { status: 404 }
      );
    }

    return NextResponse.json({ application: updated.rows[0] });
  } catch (err) {
    console.error("PATCH application error:", err);
    return NextResponse.json(
      { error: "Төлөв шинэчлэхэд алдаа гарлаа." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Буруу ID байна." }, { status: 400 });
    }

    const deleted = await query(
      `DELETE FROM applications WHERE id = $1 RETURNING id`,
      [numericId]
    );

    if (deleted.rowCount === 0) {
      return NextResponse.json(
        { error: "Өргөдөл олдсонгүй." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: numericId });
  } catch (err) {
    console.error("DELETE application error:", err);
    return NextResponse.json(
      { error: "Устгахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}
