import { query } from "@/lib/db";
import { CLASSROOM_OPTIONS } from "@/lib/validation";

export const TOTAL_CAPACITY = 16;

export const CLASSROOM_CAPACITY: Record<(typeof CLASSROOM_OPTIONS)[number], number> = {
  "Бяцхан Дэгдээхэй (1.5–2.5 нас)": 4,
  "Сониуч Баавгай (2.5–3.5 нас)": 5,
  "Ухаалаг Шар Шувуу (3.5–5 нас)": 7,
};

export interface ClassroomCapacityItem {
  name: string;
  approved: number;
  capacity: number;
}

export interface CapacitySummary {
  totalApproved: number;
  totalCapacity: number;
  classrooms: ClassroomCapacityItem[];
}

export function getClassroomLimit(classroom: string): number {
  return (
    CLASSROOM_CAPACITY[classroom as (typeof CLASSROOM_OPTIONS)[number]] ?? 0
  );
}

/**
 * Returns the current approved enrollment counts vs capacity limits across all classrooms.
 */
export async function getCapacitySummary(): Promise<CapacitySummary> {
  const res = await query<{ classroom: string; count: number }>(
    `SELECT classroom, COUNT(*)::int AS count
     FROM applications
     WHERE status = 'approved' AND deleted_at IS NULL
     GROUP BY classroom`
  );

  const countsByRoom = new Map<string, number>();
  let totalApproved = 0;

  for (const row of res.rows) {
    countsByRoom.set(row.classroom, row.count);
    totalApproved += row.count;
  }

  const classrooms: ClassroomCapacityItem[] = CLASSROOM_OPTIONS.map((name) => ({
    name,
    approved: countsByRoom.get(name) ?? 0,
    capacity: CLASSROOM_CAPACITY[name],
  }));

  return {
    totalApproved,
    totalCapacity: TOTAL_CAPACITY,
    classrooms,
  };
}
