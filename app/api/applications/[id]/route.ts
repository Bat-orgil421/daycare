import { NextResponse } from "next/server";
import {
  getCapacitySummary,
  getClassroomLimit,
  TOTAL_CAPACITY,
} from "@/lib/capacity";
import { pool, query } from "@/lib/db";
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

    if (status === "approved") {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        // Serialize concurrent approvals to prevent race conditions against capacity limits
        await client.query("SELECT pg_advisory_xact_lock(77001)");

        const targetRes = await client.query<{
          classroom: string;
          status: string;
        }>(
          `SELECT classroom, status
           FROM applications
           WHERE public_id = $1 AND deleted_at IS NULL
           FOR UPDATE`,
          [publicId]
        );

        if (targetRes.rowCount === 0) {
          await client.query("ROLLBACK");
          return NextResponse.json(
            { error: "Өргөдөл олдсонгүй." },
            { status: 404 }
          );
        }

        const target = targetRes.rows[0];
        if (target.status !== "approved") {
          const countsRes = await client.query<{
            total_approved: number;
            classroom_approved: number;
          }>(
            `SELECT
               COUNT(*)::int AS total_approved,
               COUNT(*) FILTER (WHERE classroom = $1)::int AS classroom_approved
             FROM applications
             WHERE status = 'approved' AND deleted_at IS NULL`,
            [target.classroom]
          );

          const { total_approved, classroom_approved } = countsRes.rows[0];
          if (total_approved >= TOTAL_CAPACITY) {
            await client.query("ROLLBACK");
            return NextResponse.json(
              {
                error: `Цэцэрлэгийн нийт багтаамж (${TOTAL_CAPACITY} хүүхэд) дүүрсэн тул батлах боломжгүй. Хүлээлгийн жагсаалтад оруулна уу.`,
              },
              { status: 409 }
            );
          }

          const roomLimit = getClassroomLimit(target.classroom);
          if (roomLimit > 0 && classroom_approved >= roomLimit) {
            await client.query("ROLLBACK");
            return NextResponse.json(
              {
                error: `"${target.classroom}" ангийн багтаамж (${roomLimit} хүүхэд) дүүрсэн тул батлах боломжгүй. Хүлээлгийн жагсаалтад оруулна уу.`,
              },
              { status: 409 }
            );
          }
        }

        const updated = await client.query(
          `UPDATE applications
           SET status = $1, reviewed_by = $2, updated_at = NOW()
           WHERE public_id = $3 AND deleted_at IS NULL
           RETURNING public_id AS id, parent_name, email, phone, child_name, child_age,
                     classroom, schedule_type, allergies, authorized_pickup, notes,
                     status, created_at, updated_at`,
          [status, staffInternalId, publicId]
        );

        await client.query("COMMIT");
        const capacity = await getCapacitySummary();
        return NextResponse.json({
          application: updated.rows[0],
          capacity,
        });
      } catch (txErr) {
        await client.query("ROLLBACK").catch(() => {});
        throw txErr;
      } finally {
        client.release();
      }
    }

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

    const capacity = await getCapacitySummary();
    return NextResponse.json({ application: updated.rows[0], capacity });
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

    const capacity = await getCapacitySummary();
    return NextResponse.json({ deletedId: publicId, capacity });
  } catch (err) {
    console.error("DELETE application error:", err);
    return NextResponse.json(
      { error: "Устгахад алдаа гарлаа." },
      { status: 500 }
    );
  }
}
