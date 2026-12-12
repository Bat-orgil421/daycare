import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import {
  applicationStatusPatchSchema,
  parseJsonBody,
  publicIdSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const idParsed = publicIdSchema.safeParse(id);
    if (!idParsed.success) {
      return NextResponse.json({ error: "Буруу ID байна." }, { status: 400 });
    }
    const publicId = idParsed.data;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsed = applicationStatusPatchSchema.safeParse(parsedJson.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const { status } = parsed.data;

    const staffRes = await query<{ id: number }>(
      `SELECT id FROM users WHERE public_id = $1 LIMIT 1`,
      [auth.user.id]
    );
    const staffInternalId = staffRes.rows[0]?.id ?? null;

    const updated = await query(
      `UPDATE applications
       SET status = $1, reviewed_by = $2, updated_at = NOW()
       WHERE public_id = $3 AND deleted_at IS NULL
       RETURNING public_id AS id, parent_name, email, phone, child_name, child_age,
                 classroom, schedule_type, allergies, authorized_pickup, notes,
                 status, created_at, updated_at`,
      [status, staffInternalId, publicId]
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
    const idParsed = publicIdSchema.safeParse(id);
    if (!idParsed.success) {
      return NextResponse.json({ error: "Буруу ID байна." }, { status: 400 });
    }
    const publicId = idParsed.data;

    const staffRes = await query<{ id: number }>(
      `SELECT id FROM users WHERE public_id = $1 LIMIT 1`,
      [auth.user.id]
    );
    const staffInternalId = staffRes.rows[0]?.id ?? null;

    const deleted = await query(
      `UPDATE applications
       SET deleted_at = NOW(), updated_at = NOW(), reviewed_by = $2
       WHERE public_id = $1 AND deleted_at IS NULL
       RETURNING public_id AS id`,
      [publicId, staffInternalId]
    );

    if (deleted.rowCount === 0) {
      return NextResponse.json(
        { error: "Өргөдөл олдсонгүй." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: publicId });
  } catch (err) {
    console.error("DELETE application error:", err);
    return NextResponse.json(
      { error: "Устгахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}
