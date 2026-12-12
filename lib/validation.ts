import { NextResponse } from "next/server";
import { z } from "zod";

export const CLASSROOM_OPTIONS = [
  "Бяцхан Дэгдээхэй (1.5–2.5 нас)",
  "Сониуч Баавгай (2.5–3.5 нас)",
  "Ухаалаг Шар Шувуу (3.5–5 нас)",
] as const;

export const SCHEDULE_OPTIONS = [
  "Бүтэн өдөр (08:00–18:00)",
  "Өглөөний хагас өдөр (08:00–13:00)",
  "Үдийн хагас өдөр (13:00–18:00)",
] as const;

export const APPLICATION_STATUS_OPTIONS = [
  "pending",
  "approved",
  "waitlist",
  "rejected",
] as const;

export const TOUR_STATUS_OPTIONS = [
  "scheduled",
  "completed",
  "cancelled",
] as const;

export const publicIdSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{8,32}$/, "Буруу ID байна.");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("И-мэйл хаяг буруу байна.")
  .max(150, "И-мэйл хаяг 150-аас ихгүй тэмдэгттэй байх ёстой.");

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{8}$/, "Утасны дугаар 8 оронтой тоо байх ёстой.");

export const passwordSchema = z
  .string()
  .min(6, "Нууц үг хамгийн багадаа 6 тэмдэгттэй байх ёстой.")
  .max(72, "Нууц үг 72-оос ихгүй тэмдэгттэй байх ёстой.");

export const tokenSchema = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{64}$/, "Холбоосын код буруу эсвэл хүчингүй байна.");

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: tokenSchema,
  password: passwordSchema,
});

export const verifyEmailSchema = z.object({
  token: tokenSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Нууц үгээ оруулна уу.")
    .max(72, "Нууц үг 72-оос ихгүй тэмдэгттэй байх ёстой."),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Нэрээ оруулна уу.")
    .max(100, "Нэр 100-аас ихгүй тэмдэгттэй байх ёстой."),
  email: emailSchema,
  phone: z.union([phoneSchema, z.literal("")]).optional().default(""),
  password: passwordSchema,
});

export const applicationCreateSchema = z.object({
  parentName: z
    .string()
    .trim()
    .min(1, "Эцэг эхийн нэрийг оруулна уу.")
    .max(100, "Эцэг эхийн нэр 100-аас ихгүй тэмдэгттэй байх ёстой."),
  email: emailSchema,
  phone: phoneSchema,
  childName: z
    .string()
    .trim()
    .min(1, "Хүүхдийн нэрийг оруулна уу.")
    .max(100, "Хүүхдийн нэр 100-аас ихгүй тэмдэгттэй байх ёстой."),
  childAge: z
    .string()
    .trim()
    .min(1, "Хүүхдийн насыг оруулна уу.")
    .max(50, "Хүүхдийн нас 50-аас ихгүй тэмдэгттэй байх ёстой."),
  classroom: z
    .enum(CLASSROOM_OPTIONS, {
      message: "Зөв анги сонгоно уу.",
    })
    .optional()
    .default("Сониуч Баавгай (2.5–3.5 нас)"),
  scheduleType: z
    .enum(SCHEDULE_OPTIONS, {
      message: "Зөв цагийн хуваарь сонгоно уу.",
    })
    .optional()
    .default("Бүтэн өдөр (08:00–18:00)"),
  allergies: z
    .string()
    .trim()
    .max(500, "Харшлын мэдээлэл 500-аас ихгүй тэмдэгттэй байх ёстой.")
    .optional()
    .default(""),
  authorizedPickup: z
    .string()
    .trim()
    .max(300, "Авах хүний мэдээлэл 300-аас ихгүй тэмдэгттэй байх ёстой.")
    .optional()
    .default(""),
  notes: z
    .string()
    .trim()
    .max(1000, "Нэмэлт тэмдэглэл 1000-аас ихгүй тэмдэгттэй байх ёстой.")
    .optional()
    .default(""),
  password: z.union([passwordSchema, z.literal("")]).optional().default(""),
});

export const applicationStatusPatchSchema = z.object({
  status: z.enum(APPLICATION_STATUS_OPTIONS, {
    message: "Буруу төлөв байна.",
  }),
});

export const tourStatusPatchSchema = z.object({
  status: z.enum(TOUR_STATUS_OPTIONS, {
    message: "Буруу аяллын төлөв байна.",
  }),
});

export const tourCreateSchema = z.object({
  parentName: z
    .string()
    .trim()
    .min(1, "Нэрээ оруулна уу.")
    .max(100, "Нэр 100-аас ихгүй тэмдэгттэй байх ёстой."),
  phone: phoneSchema,
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Огноо YYYY-MM-DD форматтай байх ёстой."),
  childAge: z
    .string()
    .trim()
    .min(1, "Хүүхдийн насыг оруулна уу.")
    .max(50, "Хүүхдийн нас 50-аас ихгүй тэмдэгттэй байх ёстой."),
});

export async function parseJsonBody(
  request: Request
): Promise<
  { data: unknown; error: null } | { data: null; error: NextResponse }
> {
  try {
    const data: unknown = await request.json();
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      return {
        data: null,
        error: NextResponse.json(
          { error: "JSON объект илгээнэ үү." },
          { status: 400 }
        ),
      };
    }
    return { data, error: null };
  } catch {
    return {
      data: null,
      error: NextResponse.json(
        { error: "Буруу JSON өгөгдөл байна." },
        { status: 400 }
      ),
    };
  }
}

export function validationErrorResponse(error: z.ZodError): NextResponse {
  return NextResponse.json(
    {
      error: error.issues[0]?.message || "Оруулсан мэдээлэл буруу байна.",
    },
    { status: 400 }
  );
}

export function parsePagination(
  searchParams: URLSearchParams,
  defaultLimit = 20,
  maxLimit = 100
): { page: number; limit: number; offset: number } {
  const rawPage = Number(searchParams.get("page"));
  const rawLimit = Number(searchParams.get("limit"));

  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), maxLimit)
      : defaultLimit;

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
}
