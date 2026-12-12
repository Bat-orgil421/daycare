# PROGRESS — Төслийн Явц ба Мэдэгдэл

Бүх агент (`planner`, `coder`, `reviewer`) ажлаа дуусмагц доорх хэсгүүдийг заавал шинэчилнэ.

---

## 1. Хэрэглэгчид мэдэгдэх зүйлс (Notices & Decisions Needed)
- **[Шийдвэрлэгдсэн — PRD.md]** Өмнөх 4 асуултын хариуг тусгаж `PRD.md`, `TASKS.md`, `AUDIT_AND_PLAN.txt`-ийг шинэчиллээ:
  1. **Байршуулах орчин:** **Vercel (Serverless)** -> PostgreSQL-д суурилсан distributed Rate Limiter (`3.1`) ашиглана.
  2. **И-мэйл үйлчилгээ:** `lib/mailer.ts` дээр хэрэглэгчийн өгсөн жишээ код (`nodemailer` + Gmail App Password) орсон. **Багц 5 (`5.2`)** дээр шууд холбохгүйгээр "Бяцхан Үүр" цэцэрлэгт тохируулан шинэчилж ажиллагаатай болгоно (энэ зааврыг `.agents/agents/coder.md` дээр нэмсэн).
  3. **Утасны формат:** Зөвхөн Монгол 8 оронтой дугаар (`^[0-9]{8}$`) (`3.2`).
  4. **Хүүхдийн тооны хязгаар:** Нийт **16 хүүхэд** — Бага нас (`Бяцхан Дэгдээхэй`): **4**, Дунд нас (`Сониуч Баавгай`): **5**, Том нас (`Ухаалаг Шар Шувуу`): **7** (`6.3`).
- **[Тодруулга / Дараа хэрэгтэй зүйлс]**
  - Хэрэв `4 / 5 / 7 = 16` хуваарилалтыг өөрчлөх (жишээ нь `3 / 5 / 8` эсвэл `3 / 6 / 7`) эсвэл лимит дүүрсэн үед хатуу хориглохын оронд автоматаар `waitlist` болгох бол **Багц 6 (`6.3`)** эхлэхээс өмнө мэдэгдэнэ үү.
  - **Багц 5 (`5.2`)** дээр Gmail App Password (`EMAIL_USER`, `EMAIL_PASS`) env тохиргоо хэрэгтэй болно.
- **[Одоогийн байдал]** **Багц 4 (`4.1`–`4.4`) бүрэн дууслаа (`15 / 21 даалгавар`)**. `npx tsc --noEmit` болон `npm run lint` хоёулаа **0 алдаатай амжилттай** байна. Дараагийн алхам: **Багц 5 (`5.1`)** — Stateful Session (`sessions` / `token_version`).

---

## 2. Одоогийн Төлөв (Current Status)
- **Одоогийн үе шат:** **Багц 4 дууссан** -> **Багц 5 (Даалгавар 5.1)** эхлэхэд бэлэн.
- **Дууссан даалгавар:** `15 / 21`
- **Сүүлийн шалгалт:** `eslint` (Pass — 0 errors), `tsc` (Pass — 0 errors).

---

## 3. Ажлын Түүх (Activity Log)

### [2026-12-12] — Загварчлалын Заавар Нэмэлт (Architect)
- **Хийсэн зүйл:**
  - [.agents/agents/coder.md](.agents/agents/coder.md) файлд UI хуудас/компонент дээр **зөвхөн Tailwind CSS**, харин и-мэйлийн HTML загвар (`lib/mailer.ts`) гэх мэт зайлшгүй CSS шаардлагатай газарт л inline CSS ашиглах тусгай заавар нэмэв.

### [2026-12-12] — Даалгавар 4.4: PostgreSQL SSL Орчны Тохиргоо (Coder)
- **Хийсэн зүйл:**
  - [lib/db.ts](lib/db.ts) дээрх хатуу бичигдсэн `ssl: { rejectUnauthorized: false }` тохиргоог устгаж, `DATABASE_SSL` (`disable`/`false`/`require`/`verify-full`), `DATABASE_CA_CERT`, `localhost` болон `NODE_ENV`-ээс хамааруулан тохируулдаг `getSslConfig()` функц бичив.
  - [.env.example](.env.example) дээр `DATABASE_SSL`, `DATABASE_CA_CERT` тайлбарыг нэмэв.
- **Шалгалтын үр дүн:**
  - `npx tsc --noEmit`: **Амжилттай (0 алдаа)**.
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - **Багц 4 (`4.1`–`4.4`) бүрэн дууслаа.** Локал `npm run build` шалгаад `git commit` хийнэ үү. Дараагийн алхам: **Багц 5 (`5.1`)**.

### [2026-12-12] — Даалгавар 4.3: DB Constraints, `DATE`, Indexes, `reviewed_by` ба Soft Delete (Coder)
- **Хийсэн зүйл:**
  - [migrations/003_constraints_indexes_soft_delete.sql](migrations/003_constraints_indexes_soft_delete.sql) үүсгэж (`UTF-8` BOM-гүй): `users.role`, `applications.status`, `tour_requests.status` дээр `CHECK` constraint, `tour_requests.preferred_date` баганыг `DATE` төрөл, `reviewed_by` ба `deleted_at` (Soft Delete) баганууд, мөн `idx_applications_*` болон partial `not_deleted` индексүүдийг нэмэв.
  - [lib/validation.ts](lib/validation.ts) дээр `preferredDate`-ийг `YYYY-MM-DD` форматаар шалгадаг болгов.
  - [app/api/applications/route.ts](app/api/applications/route.ts), [app/api/applications/[id]/route.ts](app/api/applications/[id]/route.ts), [app/api/tours/route.ts](app/api/tours/route.ts), [app/api/auth/me/route.ts](app/api/auth/me/route.ts), [app/api/auth/register/route.ts](app/api/auth/register/route.ts) дээр `deleted_at IS NULL` шүүлт, `reviewed_by` тэмдэглэгээ, Soft Delete (`UPDATE ... SET deleted_at = NOW()`) болон `preferred_date::text` буцаадаг болгов.
- **Шалгалтын үр дүн:**
  - `npx tsc --noEmit`: **Амжилттай (0 алдаа)**.
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Шинэ migration-ийг баазад оруулахын тулд `npm run migrate` ажиллуулна уу. Дараагийн алхам: **4.4** (`lib/db.ts` SSL тохиргоо).

### [2026-12-12] — Даалгавар 4.2 (`public_id`) QA Хяналт (QA Engineer)
- **Автомат шалгалт:**
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npm run build`: `node build-css.js` амжилттай (`app/globals.css` 71921 bytes); `next build --webpack` нь sandbox дотор `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа өгөв.
- **Кодын ба Аюулгүй байдлын шалгалт:**
  - `app/api/**/*.ts` дотор `RETURNING *` болон `SELECT id,` үлдээгүй — бүх гадаад API, `ln_session` cookie (`SessionUser.id: string`), UI нь зөвхөн `public_id` (`nanoid(12)`) ашиглаж байна.
  - `migrations/002_public_id.sql` BOM цэвэрлэгдэж, хэрэглэгчийн локал орчинд `npm run migrate` амжилттай суусан (`Migration амжилттай: 002_public_id.sql`).
- **Хэрэглэгчид мэдэгдэх зүйлс:**
  - `npm run migrate` үед гарсан `SECURITY WARNING: The SSL modes 'prefer', 'require'...` анхааруулга нь `pg` сангийн SSL горимын анхааруулга бөгөөд **4.4** дээр `lib/db.ts` SSL тохиргоог засах үед анхаарч цэгцэлнэ.
  - Локал орчинд `npm run build` ажиллуулж баталгаажуулна уу. Дараагийн үлдсэн даалгавар: **4.3** ба **4.4**.

### [2026-12-12] — Даалгавар 4.2: `nanoid` `public_id` Нэвтрүүлэх (Coder)
- **Хийсэн зүйл:**
  - [migrations/002_public_id.sql](migrations/002_public_id.sql) үүсгэж `users`, `applications`, `tour_requests` хүснэгтүүдэд `public_id` (`NOT NULL`, `UNIQUE INDEX`) нэмэв.
  - [lib/auth.ts](lib/auth.ts) (`SessionUser.id: string`, cookie verify), [lib/validation.ts](lib/validation.ts) (`publicIdSchema`), [scripts/seed-staff.ts](scripts/seed-staff.ts) (`nanoid(12)`) шинэчлэв.
  - Бүх API route-ууд ([app/api/auth/login/route.ts](app/api/auth/login/route.ts), [app/api/auth/register/route.ts](app/api/auth/register/route.ts), [app/api/auth/me/route.ts](app/api/auth/me/route.ts), [app/api/applications/route.ts](app/api/applications/route.ts), [app/api/applications/[id]/route.ts](app/api/applications/[id]/route.ts), [app/api/tours/route.ts](app/api/tours/route.ts)) болон UI хуудсууд ([app/register/page.tsx](app/register/page.tsx), [app/sign-in/page.tsx](app/sign-in/page.tsx), [app/staff/dashboard/page.tsx](app/staff/dashboard/page.tsx)) дээр гадаад `id`-г `public_id` болгов.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Шинэ migration-ийг баазад суулгахын тулд `npm run migrate` ажиллуулна уу. Мөн өмнөх тоон ID-тай session cookie-г дахин нэвтэрч шинэчлэнэ үү.

### [2026-12-12] — Багц 3 (3.1–3.2) ба Даалгавар 4.1 QA Хяналт (QA Engineer)
- **Автомат шалгалт:**
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npm run build`: `node build-css.js` амжилттай (`app/globals.css` 71921 bytes); `next build --webpack` нь **2.6s-д амжилттай compile хийгдсэн** бөгөөд зөвхөн `lib/mailer.ts(1,24)` (`nodemailer`) дээр type check зогссон.
- **Кодын ба Аюулгүй байдлын шалгалт:**
  - **3.1 (`lib/rate-limit.ts`):** Atomic PostgreSQL `INSERT ... ON CONFLICT DO UPDATE` ашигласан тул Vercel Serverless орчинд race condition-гүй зөв ажиллана. `login` (10/мин), `register` (5/мин), `applications` (5/мин), `tours` (5/мин) бүгд хамгаалагдсан, `429` + `Retry-After` буцаана.
  - **3.2 (`lib/validation.ts`):** `parseJsonBody()` нь буруу JSON болон массив/null ирэхэд `400` буцаана. `zod` схемүүд нь `^[0-9]{8}$` утас, `6..72` нууц үг, `maxLength`, `CLASSROOM_OPTIONS`/`SCHEDULE_OPTIONS`/`APPLICATION_STATUS_OPTIONS` enum-ийг зөв шалгаж байна.
  - **4.1 (`migrations/001_initial_schema.sql`, `scripts/migrate.ts`, `lib/db.ts`):** Runtime `ensureSchema()` бүрэн устгагдсан, `schema_migrations` хүснэгт болон `BEGIN`/`COMMIT`/`ROLLBACK` transaction-тай migration runner цэвэр бичигдсэн.
- **Илэрсэн анхааруулга ба Хэрэглэгчид мэдэгдэх зүйлс:**
  - **[Анхаарах — `package.json`]** `zod` сан одоогоор `node_modules`-д дам суусан тул `tsc`/`build` давж байгаа ч [package.json](package.json)-ийн `dependencies` дотор бичигдээгүй байна. Локал орчинд `npm install zod` заавал ажиллуулж албан ёсоор нэмнэ үү.
  - **[Анхаарах — CLI скрипт]** [scripts/migrate.ts](scripts/migrate.ts) болон [scripts/seed-staff.ts](scripts/seed-staff.ts) дотор `../lib/db` гэж `.ts` өргөтгөлгүй import хийсэн байгаа тул локал Node орчинд `npm run migrate` ажиллаж байгаа эсэхийг шалгана уу (хэрэв `ERR_MODULE_NOT_FOUND` гарвал `.ts` өргөтгөл эсвэл `tsx` ашиглах шаардлагатай болно).
  - **[Дараагийн ажил]** Багц 4-ийн `4.2` (`nanoid` `public_id`), `4.3` (`CHECK`/`DATE`/`INDEX`/Soft Delete), `4.4` (`lib/db.ts` SSL тохиргоо) даалгаврууд үлдсэн байна.

### [2026-12-12] — Даалгавар 4.1: SQL Migration Систем ба Runtime `ensureSchema()` Устгах (Coder)
- **Хийсэн зүйл:**
  - [migrations/001_initial_schema.sql](migrations/001_initial_schema.sql) үүсгэж `users`, `applications`, `tour_requests`, `rate_limits` хүснэгтүүдийг албан ёсны SQL migration болгов.
  - [scripts/migrate.ts](scripts/migrate.ts) CLI migration runner (`schema_migrations` хяналтын хүснэгттэй, transaction-тай) болон [package.json](package.json)-д `npm run migrate` команд нэмэв.
  - [lib/db.ts](lib/db.ts)-ээс runtime `initSchema()` / `ensureSchema()`-г устгаж, [scripts/seed-staff.ts](scripts/seed-staff.ts)-ээс `ensureSchema()` дуудлагыг салгав.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Шинэ өгөгдлийн сан дээр ажиллуулахдаа эхлээд `npm run migrate` ажиллуулж хүснэгтүүдийг үүсгэнэ үү (оролт гаргалтын дараа `git commit` хийхэд бэлэн). Дараагийн алхам: **4.2** (`nanoid` `public_id`).

### [2026-12-12] — Багц 3 (3.1–3.2): Rate Limiting ба Input Validation (Coder)
- **Хийсэн зүйл:**
  - **3.1:** [lib/db.ts](lib/db.ts)-д `rate_limits` хүснэгт болон индекс нэмж, [lib/rate-limit.ts](lib/rate-limit.ts) (PostgreSQL-backed distributed rate limiter: `getClientIp`, `checkRateLimit`, `rateLimitResponse`) үүсгэв. Үүнийг `/api/auth/login` (10/мин), `/api/auth/register` (5/мин), `/api/applications` (5/мин), `/api/tours` (5/мин) дээр холбов.
  - **3.2:** [lib/validation.ts](lib/validation.ts) үүсгэж `parseJsonBody` (буруу JSON үед `400`), `zod` схемүүд (`emailSchema`, Монгол 8 оронтой утас `^[0-9]{8}$`, нууц үг `6..72`, талбарын `maxLength`, `CLASSROOM_OPTIONS`/`SCHEDULE_OPTIONS` enum) бичээд [app/api/auth/login/route.ts](app/api/auth/login/route.ts), [app/api/auth/register/route.ts](app/api/auth/register/route.ts), [app/api/applications/route.ts](app/api/applications/route.ts), [app/api/applications/[id]/route.ts](app/api/applications/[id]/route.ts), [app/api/tours/route.ts](app/api/tours/route.ts) дээр холбов.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm install zod`: Sandbox орчинд интернет холболт хаалттай тул `ENOTFOUND registry.npmjs.org` алдаа гарсан (`node_modules`-д дам суусан `zod`-оор `tsc` давсан ч `package.json`-д шууд хамаарал болгож нэмэх шаардлагатай).
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Локал терминал дээрээ `npm install zod` ажиллуулж `package.json`-д албан ёсоор нэмнэ үү. Дараа нь `git commit` хийгээд **Багц 4 (`4.1`)** рүү орж болно.

### [2026-12-12] — Багц 2 (2.1–2.5) QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Автомат шалгалт:**
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npm run build`: `node build-css.js` амжилттай (`app/globals.css` 71921 bytes); `next build --webpack` нь sandbox дотор `EPERM: operation not permitted, mkdir '...\daycare\.next\types\app\api'` алдаа өгөв.
- **Кодын ба Аюулгүй байдлын шалгалт:**
  - **2.1–2.5** бүгд `project-rules.md`-ийн дагуу зөв хэрэгжсэн (`requireStaff()`, `proxy.ts` + `app/staff/layout.tsx` давхар хамгаалалт, нийтийн цэс цэвэрлэгээ, `POST /api/applications` 409 шалгалт, `GET /api/auth/me` `WHERE user_id = $1`, `CSP`/`HSTS` ба CSRF `Origin`/`Referer` шалгалт).
- **Илэрсэн анхааруулга ба Хэрэглэгчид мэдэгдэх зүйлс:**
  - **[Анхааруулга — IDOR эрсдэл]** [app/api/auth/register/route.ts](app/api/auth/register/route.ts#L62-L66) дээр шинэ бүртгэл үүсгэхэд `WHERE LOWER(email) = $2 AND user_id IS NULL` өргөдлүүдийг и-мэйл баталгаажуулалтгүйгээр автоматаар холбож байгаа хэвээр байна (**5.2** и-мэйл баталгаажуулалт нэмэхэд эсвэл тусад нь хаах шаардлагатай).
  - **[Тэмдэглэл — CSRF]** [proxy.ts](proxy.ts) дахь `hasValidOrigin()` нь `Origin` болон `Referer` хоёулаа ирээгүй хүсэлтийг зөвшөөрдөг (автомат тест/curl-д зориулсан; browser-оос ирэх хүсэлтэд `Origin` шалгагдана).
  - Локал терминал дээрээ `npm run build` ажиллуулж production build-ийг баталгаажуулна уу.

### [2026-12-12] — Багц 2 (2.1–2.5): Аюулгүй байдал — Auth, Authorization & Bypass Хаах (Coder)
- **Хийсэн зүйл:**
  - **2.1:** [lib/auth.ts](lib/auth.ts)-д `COOKIE_NAME`, `requireUser()`, `requireStaff()` helper-үүд нэмж, [app/api/applications/route.ts](app/api/applications/route.ts) (`GET`), [app/api/applications/[id]/route.ts](app/api/applications/[id]/route.ts) (`PATCH`, `DELETE`), [app/api/tours/route.ts](app/api/tours/route.ts) (`GET`) API-уудыг `requireStaff()`-аар хамгаалав.
  - **2.2:** [proxy.ts](proxy.ts) дээр `/staff` болон `/staff/*` руу ороход HMAC token-ийг `verifySessionToken`-оор шалгаж `role === 'staff'` биш бол `/sign-in` руу redirect хийх хамгаалалт, мөн [app/staff/layout.tsx](app/staff/layout.tsx) Server Component дээр давхар `getCurrentUser()` шалгалт нэмэв.
  - **2.3:** [components/public/SiteHeader.tsx](components/public/SiteHeader.tsx) болон [components/public/SiteFooter.tsx](components/public/SiteFooter.tsx)-ээс нийтийн `"Багшийн самбар"` холбоосыг хасав. [app/sign-in/page.tsx](app/sign-in/page.tsx) дээр `staff` нэвтрэхэд `/staff/dashboard` руу redirect болон товч нэмж, [app/staff/dashboard/page.tsx](app/staff/dashboard/page.tsx) дээр `401/403` ирэхэд `/sign-in` руу буцаадаг болгов.
  - **2.4:** [app/api/applications/route.ts](app/api/applications/route.ts) (`POST`) дээр бүртгэлтэй и-мэйл рүү нэвтрэлгүй автоматаар `user_id` холбодог IDOR цоорхойг хааж `409` буцаадаг болгов; [app/api/auth/me/route.ts](app/api/auth/me/route.ts) дээр `OR LOWER(email) = $2`-ийг хасаж зөвхөн `WHERE user_id = $1`-ээр шүүдэг болгов.
  - **2.5:** [proxy.ts](proxy.ts) дээр `Content-Security-Policy`, production `Strict-Transport-Security` header болон `/api/*` `POST/PATCH/PUT/DELETE` хүсэлтүүдэд CSRF `Origin`/`Referer` host шалгалт нэмэв.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Багц 2 бүрэн дууссан тул шалгаад `git commit` хийнэ үү. Дараагийн алхам **Багц 3 (`3.1`)** эхлэхэд бэлэн.

### [2026-12-11] — Бэлтгэл ба Аудит (Planner / Architect)
- **Хийсэн зүйл:**
  - Төслийн бүрэн аюулгүй байдал, DB, кодын чанарын аудит хийж [AUDIT_AND_PLAN.txt](AUDIT_AND_PLAN.txt) үүсгэв.
  - [PRD.md](PRD.md), [TASKS.md](TASKS.md) (6 багц, 21 даалгавар), [.agents/rules/project-rules.md](.agents/rules/project-rules.md) үүсгэж баталгаажуулав.
  - `.agents/agents/` доторх `planner.md`, `coder.md`, `reviewer.md` тохиргоог цэгцлэв.
  - `PROGRESS.md` хяналтын файл үүсгэв.
- **Дараагийн алхам:** `TASKS.md`-ийн **1.1** (ESLint 8 алдааг засах).

### [2026-12-12] — Даалгавар 1.1 (ESLint засвар ба `nodemailer` блокер) (Coder)
- **Хийсэн зүйл:**
  - [app/api/applications/route.ts](app/api/applications/route.ts): `currentUser`-ийг `const` болгов (`prefer-const`).
  - [app/sign-in/page.tsx](app/sign-in/page.tsx): `getSessionData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [app/staff/dashboard/page.tsx](app/staff/dashboard/page.tsx): `fetchStaffData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [components/public/SiteHeader.tsx](components/public/SiteHeader.tsx): `openForPath` state ашиглан `useEffect` доторх `setMenuOpen(false)`-ийг арилгав.
  - [build-css.js](build-css.js): `@typescript-eslint/no-require-imports` дүрмийг файл түвшинд тохируулав.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: **Алдаатай (1 алдаа)** — `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer' or its corresponding type declarations.`
  - `npm install nodemailer; npm install -D @types/nodemailer`: Sandbox орчинд интернет холболт хаалттай тул `ENOTFOUND registry.npmjs.org` алдаа гарч суулгаж чадсангүй.
- **Хэрэглэгчид мэдэгдэх зүйл:** Та локал терминал дээрээ `npm install nodemailer; npm install -D @types/nodemailer` ажиллуулж суулгана уу (цаашид `zod`, `nanoid` зэрэг сан суулгахад мөн адил). Суулгасны дараа `npx tsc --noEmit` дахин шалгаад `1.1`-ийг дуусгана.

### [2026-12-12] — Даалгавар 1.1 QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**. Coder-ийн хийсэн 5 файлын засвар (`const currentUser`, `getSessionData`, `fetchStaffData`, `openForPath`, `build-css.js` eslint-disable) бүгд цэвэр, React 19 / Next.js 16 дүрэмд нийцсэн байна.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer'` алдаатай (хэрэглэгчийн заавраар **5.2** хүртэл түр орхив; бусад бүх файл 0 алдаатай).
  - `npm run build`: `node build-css.js` амжилттай (`app/globals.css` 71921 bytes); `next build --webpack` үед Windows дээр `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа гарсан (`.next` фолдерын эрх/түгжээ эсвэл dev сервер асаалттай байгаагаас үүдэлтэй байж болзошгүй — **1.4** дээр дахин шалгана).
- **Төлөв:** `TASKS.md` дээр **1.1**-ийг `[x]` болгов (`1 / 21`).
- **Дараагийн алхам:** `TASKS.md`-ийн **1.2** (`lib/auth.ts` дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж fail-fast болгох).

### [2026-12-12] — Даалгавар 1.2, 1.3 ба 1.4 (Coder)
- **Хийсэн зүйл:**
  - **1.2:** [lib/auth.ts](lib/auth.ts) дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж, 32+ тэмдэгттэй биш эсвэл байхгүй бол алдаа шиддэг (fail-fast) болгов.
  - **1.3:** [lib/db.ts](lib/db.ts)-ээс `Staff2026!` runtime seed-ийг устгаж, [scripts/seed-staff.ts](scripts/seed-staff.ts) CLI seed (`npm run seed:staff`) болон [.env.example](.env.example) үүсгэв.
  - **1.4:** [next.config.ts](next.config.ts)-ээс `--webpack`-тэй зөрчилдөж байсан `turbopack`, `cacheComponents`, `partialPrefetching` тохиргоог цэгцлэв.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: `node build-css.js` амжилттай; `next build --webpack` нь `.next` устгаад дахин ажиллуулсан ч sandbox дотор `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа өгөв.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Локал терминал дээрээ `npm run build` ажиллуулж амжилттай эсэхийг шалгана уу (хэрэв амжилттай бол **1.4**-ийг `[x]` болгоод **Багц 2** руу орно).
  - `.env` файлдаа `AUTH_SECRET` (хамгийн багадаа 32 тэмдэгт) тохируулсан эсэхээ шалгана уу. Анхны багш үүсгэх бол `SEED_STAFF_EMAIL`, `SEED_STAFF_PASSWORD` тавиад `npm run seed:staff` ажиллуулна.

### [2026-12-12] — Багц 1 (1.2–1.4) QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Кодын шалгалт:**
  - `lib/auth.ts` (**1.2**): `AUTH_SECRET` hardcoded fallback бүрэн устгагдсан, 32+ тэмдэгт шаардаж fail-fast хийдэг — аюулгүй байдлын алдаагүй.
  - `lib/db.ts` + `scripts/seed-staff.ts` + `.env.example` (**1.3**): Runtime `"Staff2026!"` seed бүрэн хасагдсан, CLI seed нь parameterized SQL (`$1..$4`) болон fail-fast env шалгалттай, `pool.end()` зөв хаагдаж байна — асуудалгүй.
  - `next.config.ts` + `package.json` (**1.4**): `--webpack` болон `turbopack`/`cacheComponents` зөрчил арилсан — цэвэр.
- **Автомат шалгалт:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: Хэрэглэгчийн локал шалгалтаар `lib/mailer.ts`-ээс бусад нь асуудалгүй батлагдсан.
- **Төлөв:** `TASKS.md` дээр **1.4**-ийг `[x]` болгов (**Багц 1 бүрэн дууссан — 4 / 21**).
- **Дараагийн алхам:** **Багц 2 (`2.1`)** — `lib/auth.ts`-д `requireUser()`, `requireStaff()` helper бичиж, `GET/PATCH/DELETE /api/applications*` болон `GET /api/tours`-ийг хамгаалах.

### [2026-12-12] — `lib/mailer.ts` жишээ кодын заавар нэмэлт (Architect)
- **Хийсэн зүйл:**
  - `lib/mailer.ts` жишээ кодыг шууд холбохгүйгээр **Багц 5 (`5.2`)** дээр цэвэрлэж, "Бяцхан Үүр" цэцэрлэгт тохируулан бодитоор ажиллуулдаг болгох тусгай зааврыг [.agents/agents/coder.md](.agents/agents/coder.md) файлд нэмэв.
  - [TASKS.md](TASKS.md), [AUDIT_AND_PLAN.txt](AUDIT_AND_PLAN.txt), [PROGRESS.md](PROGRESS.md)-ийг шинэчлэв.
- **Дараагийн алхам:** `TASKS.md`-ийн **1.1** (ESLint 8 алдааг засах).

### [2026-12-12] — Даалгавар 1.1 (ESLint засвар ба `nodemailer` блокер) (Coder)
- **Хийсэн зүйл:**
  - [app/api/applications/route.ts](app/api/applications/route.ts): `currentUser`-ийг `const` болгов (`prefer-const`).
  - [app/sign-in/page.tsx](app/sign-in/page.tsx): `getSessionData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [app/staff/dashboard/page.tsx](app/staff/dashboard/page.tsx): `fetchStaffData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [components/public/SiteHeader.tsx](components/public/SiteHeader.tsx): `openForPath` state ашиглан `useEffect` доторх `setMenuOpen(false)`-ийг арилгав.
  - [build-css.js](build-css.js): `@typescript-eslint/no-require-imports` дүрмийг файл түвшинд тохируулав.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: **Алдаатай (1 алдаа)** — `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer' or its corresponding type declarations.`
  - `npm install nodemailer; npm install -D @types/nodemailer`: Sandbox орчинд интернет холболт хаалттай тул `ENOTFOUND registry.npmjs.org` алдаа гарч суулгаж чадсангүй.
- **Хэрэглэгчид мэдэгдэх зүйл:** Та локал терминал дээрээ `npm install nodemailer; npm install -D @types/nodemailer` ажиллуулж суулгана уу (цаашид `zod`, `nanoid` зэрэг сан суулгахад мөн адил). Суулгасны дараа `npx tsc --noEmit` дахин шалгаад `1.1`-ийг дуусгана.

### [2026-12-12] — Даалгавар 1.1 QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**. Coder-ийн хийсэн 5 файлын засвар (`const currentUser`, `getSessionData`, `fetchStaffData`, `openForPath`, `build-css.js` eslint-disable) бүгд цэвэр, React 19 / Next.js 16 дүрэмд нийцсэн байна.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer'` алдаатай (хэрэглэгчийн заавраар **5.2** хүртэл түр орхив; бусад бүх файл 0 алдаатай).
  - `npm run build`: `node build-css.js` амжилттай (`app/globals.css` 71921 bytes); `next build --webpack` үед Windows дээр `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа гарсан (`.next` фолдерын эрх/түгжээ эсвэл dev сервер асаалттай байгаагаас үүдэлтэй байж болзошгүй — **1.4** дээр дахин шалгана).
- **Төлөв:** `TASKS.md` дээр **1.1**-ийг `[x]` болгов (`1 / 21`).
- **Дараагийн алхам:** `TASKS.md`-ийн **1.2** (`lib/auth.ts` дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж fail-fast болгох).

### [2026-12-12] — Даалгавар 1.2, 1.3 ба 1.4 (Coder)
- **Хийсэн зүйл:**
  - **1.2:** [lib/auth.ts](lib/auth.ts) дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж, 32+ тэмдэгттэй биш эсвэл байхгүй бол алдаа шиддэг (fail-fast) болгов.
  - **1.3:** [lib/db.ts](lib/db.ts)-ээс `Staff2026!` runtime seed-ийг устгаж, [scripts/seed-staff.ts](scripts/seed-staff.ts) CLI seed (`npm run seed:staff`) болон [.env.example](.env.example) үүсгэв.
  - **1.4:** [next.config.ts](next.config.ts)-ээс `--webpack`-тэй зөрчилдөж байсан `turbopack`, `cacheComponents`, `partialPrefetching` тохиргоог цэгцлэв.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: `node build-css.js` амжилттай; `next build --webpack` нь `.next` устгаад дахин ажиллуулсан ч sandbox дотор `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа өгөв.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Локал терминал дээрээ `npm run build` ажиллуулж амжилттай эсэхийг шалгана уу (хэрэв амжилттай бол **1.4**-ийг `[x]` болгоод **Багц 2** руу орно).
  - `.env` файлдаа `AUTH_SECRET` (хамгийн багадаа 32 тэмдэгт) тохируулсан эсэхээ шалгана уу. Анхны багш үүсгэх бол `SEED_STAFF_EMAIL`, `SEED_STAFF_PASSWORD` тавиад `npm run seed:staff` ажиллуулна.

### [2026-12-12] — Багц 1 (1.2–1.4) QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Кодын шалгалт:**
  - `lib/auth.ts` (**1.2**): `AUTH_SECRET` hardcoded fallback бүрэн устгагдсан, 32+ тэмдэгт шаардаж fail-fast хийдэг — аюулгүй байдлын алдаагүй.
  - `lib/db.ts` + `scripts/seed-staff.ts` + `.env.example` (**1.3**): Runtime `"Staff2026!"` seed бүрэн хасагдсан, CLI seed нь parameterized SQL (`$1..$4`) болон fail-fast env шалгалттай, `pool.end()` зөв хаагдаж байна — асуудалгүй.
  - `next.config.ts` + `package.json` (**1.4**): `--webpack` болон `turbopack`/`cacheComponents` зөрчил арилсан — цэвэр.
- **Автомат шалгалт:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: Хэрэглэгчийн локал шалгалтаар `lib/mailer.ts`-ээс бусад нь асуудалгүй батлагдсан.
- **Төлөв:** `TASKS.md` дээр **1.4**-ийг `[x]` болгов (**Багц 1 бүрэн дууссан — 4 / 21**).
- **Дараагийн алхам:** **Багц 2 (`2.1`)** — `lib/auth.ts`-д `requireUser()`, `requireStaff()` helper бичиж, `GET/PATCH/DELETE /api/applications*` болон `GET /api/tours`-ийг хамгаалах.

### [2026-12-12] — Шаардлага ба Төлөвлөгөө Шинэчлэл (Architect)
- **Хийсэн зүйл:**
  - Хэрэглэгчийн хариултын дагуу [PRD.md](PRD.md), [TASKS.md](TASKS.md), [AUDIT_AND_PLAN.txt](AUDIT_AND_PLAN.txt), [PROGRESS.md](PROGRESS.md) файлуудыг шинэчлэв (код бичээгүй).
  - Vercel Serverless орчинд тохируулан PostgreSQL-backed Rate Limiter (`3.1`), зөвхөн Монгол 8 оронтой утас (`3.2`), хэрэглэгчийн өгөх и-мэйлийн жишээ код (`5.2`), нийт 16 хүүхдийн лимит — Бага: 4 / Дунд: 5 / Том: 7 (`6.3`) гэж тусгав.
- **Дараагийн алхам:** `TASKS.md`-ийн **1.1** (ESLint 8 алдааг засах).

### [2026-12-12] — Даалгавар 1.1 (ESLint засвар ба `nodemailer` блокер) (Coder)
- **Хийсэн зүйл:**
  - [app/api/applications/route.ts](app/api/applications/route.ts): `currentUser`-ийг `const` болгов (`prefer-const`).
  - [app/sign-in/page.tsx](app/sign-in/page.tsx): `getSessionData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [app/staff/dashboard/page.tsx](app/staff/dashboard/page.tsx): `fetchStaffData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [components/public/SiteHeader.tsx](components/public/SiteHeader.tsx): `openForPath` state ашиглан `useEffect` доторх `setMenuOpen(false)`-ийг арилгав.
  - [build-css.js](build-css.js): `@typescript-eslint/no-require-imports` дүрмийг файл түвшинд тохируулав.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: **Алдаатай (1 алдаа)** — `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer' or its corresponding type declarations.`
  - `npm install nodemailer; npm install -D @types/nodemailer`: Sandbox орчинд интернет холболт хаалттай тул `ENOTFOUND registry.npmjs.org` алдаа гарч суулгаж чадсангүй.
- **Хэрэглэгчид мэдэгдэх зүйл:** Та локал терминал дээрээ `npm install nodemailer; npm install -D @types/nodemailer` ажиллуулж суулгана уу (цаашид `zod`, `nanoid` зэрэг сан суулгахад мөн адил). Суулгасны дараа `npx tsc --noEmit` дахин шалгаад `1.1`-ийг дуусгана.

### [2026-12-12] — Даалгавар 1.1 QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**. Coder-ийн хийсэн 5 файлын засвар (`const currentUser`, `getSessionData`, `fetchStaffData`, `openForPath`, `build-css.js` eslint-disable) бүгд цэвэр, React 19 / Next.js 16 дүрэмд нийцсэн байна.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer'` алдаатай (хэрэглэгчийн заавраар **5.2** хүртэл түр орхив; бусад бүх файл 0 алдаатай).
  - `npm run build`: `node build-css.js` амжилттай (`app/globals.css` 71921 bytes); `next build --webpack` үед Windows дээр `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа гарсан (`.next` фолдерын эрх/түгжээ эсвэл dev сервер асаалттай байгаагаас үүдэлтэй байж болзошгүй — **1.4** дээр дахин шалгана).
- **Төлөв:** `TASKS.md` дээр **1.1**-ийг `[x]` болгов (`1 / 21`).
- **Дараагийн алхам:** `TASKS.md`-ийн **1.2** (`lib/auth.ts` дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж fail-fast болгох).

### [2026-12-12] — Даалгавар 1.2, 1.3 ба 1.4 (Coder)
- **Хийсэн зүйл:**
  - **1.2:** [lib/auth.ts](lib/auth.ts) дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж, 32+ тэмдэгттэй биш эсвэл байхгүй бол алдаа шиддэг (fail-fast) болгов.
  - **1.3:** [lib/db.ts](lib/db.ts)-ээс `Staff2026!` runtime seed-ийг устгаж, [scripts/seed-staff.ts](scripts/seed-staff.ts) CLI seed (`npm run seed:staff`) болон [.env.example](.env.example) үүсгэв.
  - **1.4:** [next.config.ts](next.config.ts)-ээс `--webpack`-тэй зөрчилдөж байсан `turbopack`, `cacheComponents`, `partialPrefetching` тохиргоог цэгцлэв.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: `node build-css.js` амжилттай; `next build --webpack` нь `.next` устгаад дахин ажиллуулсан ч sandbox дотор `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа өгөв.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Локал терминал дээрээ `npm run build` ажиллуулж амжилттай эсэхийг шалгана уу (хэрэв амжилттай бол **1.4**-ийг `[x]` болгоод **Багц 2** руу орно).
  - `.env` файлдаа `AUTH_SECRET` (хамгийн багадаа 32 тэмдэгт) тохируулсан эсэхээ шалгана уу. Анхны багш үүсгэх бол `SEED_STAFF_EMAIL`, `SEED_STAFF_PASSWORD` тавиад `npm run seed:staff` ажиллуулна.

### [2026-12-12] — Багц 1 (1.2–1.4) QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Кодын шалгалт:**
  - `lib/auth.ts` (**1.2**): `AUTH_SECRET` hardcoded fallback бүрэн устгагдсан, 32+ тэмдэгт шаардаж fail-fast хийдэг — аюулгүй байдлын алдаагүй.
  - `lib/db.ts` + `scripts/seed-staff.ts` + `.env.example` (**1.3**): Runtime `"Staff2026!"` seed бүрэн хасагдсан, CLI seed нь parameterized SQL (`$1..$4`) болон fail-fast env шалгалттай, `pool.end()` зөв хаагдаж байна — асуудалгүй.
  - `next.config.ts` + `package.json` (**1.4**): `--webpack` болон `turbopack`/`cacheComponents` зөрчил арилсан — цэвэр.
- **Автомат шалгалт:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: Хэрэглэгчийн локал шалгалтаар `lib/mailer.ts`-ээс бусад нь асуудалгүй батлагдсан.
- **Төлөв:** `TASKS.md` дээр **1.4**-ийг `[x]` болгов (**Багц 1 бүрэн дууссан — 4 / 21**).
- **Дараагийн алхам:** **Багц 2 (`2.1`)** — `lib/auth.ts`-д `requireUser()`, `requireStaff()` helper бичиж, `GET/PATCH/DELETE /api/applications*` болон `GET /api/tours`-ийг хамгаалах.

### [2026-12-12] — `lib/mailer.ts` жишээ кодын заавар нэмэлт (Architect)
- **Хийсэн зүйл:**
  - `lib/mailer.ts` жишээ кодыг шууд холбохгүйгээр **Багц 5 (`5.2`)** дээр цэвэрлэж, "Бяцхан Үүр" цэцэрлэгт тохируулан бодитоор ажиллуулдаг болгох тусгай зааврыг [.agents/agents/coder.md](.agents/agents/coder.md) файлд нэмэв.
  - [TASKS.md](TASKS.md), [AUDIT_AND_PLAN.txt](AUDIT_AND_PLAN.txt), [PROGRESS.md](PROGRESS.md)-ийг шинэчлэв.
- **Дараагийн алхам:** `TASKS.md`-ийн **1.1** (ESLint 8 алдааг засах).

### [2026-12-12] — Даалгавар 1.1 (ESLint засвар ба `nodemailer` блокер) (Coder)
- **Хийсэн зүйл:**
  - [app/api/applications/route.ts](app/api/applications/route.ts): `currentUser`-ийг `const` болгов (`prefer-const`).
  - [app/sign-in/page.tsx](app/sign-in/page.tsx): `getSessionData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [app/staff/dashboard/page.tsx](app/staff/dashboard/page.tsx): `fetchStaffData()` тусгаарлаж `useEffect` доторх `react-hooks/set-state-in-effect` алдааг засав.
  - [components/public/SiteHeader.tsx](components/public/SiteHeader.tsx): `openForPath` state ашиглан `useEffect` доторх `setMenuOpen(false)`-ийг арилгав.
  - [build-css.js](build-css.js): `@typescript-eslint/no-require-imports` дүрмийг файл түвшинд тохируулав.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: **Алдаатай (1 алдаа)** — `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer' or its corresponding type declarations.`
  - `npm install nodemailer; npm install -D @types/nodemailer`: Sandbox орчинд интернет холболт хаалттай тул `ENOTFOUND registry.npmjs.org` алдаа гарч суулгаж чадсангүй.
- **Хэрэглэгчид мэдэгдэх зүйл:** Та локал терминал дээрээ `npm install nodemailer; npm install -D @types/nodemailer` ажиллуулж суулгана уу (цаашид `zod`, `nanoid` зэрэг сан суулгахад мөн адил). Суулгасны дараа `npx tsc --noEmit` дахин шалгаад `1.1`-ийг дуусгана.

### [2026-12-12] — Даалгавар 1.1 QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**. Coder-ийн хийсэн 5 файлын засвар (`const currentUser`, `getSessionData`, `fetchStaffData`, `openForPath`, `build-css.js` eslint-disable) бүгд цэвэр, React 19 / Next.js 16 дүрэмд нийцсэн байна.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24): error TS2307: Cannot find module 'nodemailer'` алдаатай (хэрэглэгчийн заавраар **5.2** хүртэл түр орхив; бусад бүх файл 0 алдаатай).
  - `npm run build`: `node build-css.js` амжилттай (`app/globals.css` 71921 bytes); `next build --webpack` үед Windows дээр `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа гарсан (`.next` фолдерын эрх/түгжээ эсвэл dev сервер асаалттай байгаагаас үүдэлтэй байж болзошгүй — **1.4** дээр дахин шалгана).
- **Төлөв:** `TASKS.md` дээр **1.1**-ийг `[x]` болгов (`1 / 21`).
- **Дараагийн алхам:** `TASKS.md`-ийн **1.2** (`lib/auth.ts` дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж fail-fast болгох).

### [2026-12-12] — Даалгавар 1.2, 1.3 ба 1.4 (Coder)
- **Хийсэн зүйл:**
  - **1.2:** [lib/auth.ts](lib/auth.ts) дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж, 32+ тэмдэгттэй биш эсвэл байхгүй бол алдаа шиддэг (fail-fast) болгов.
  - **1.3:** [lib/db.ts](lib/db.ts)-ээс `Staff2026!` runtime seed-ийг устгаж, [scripts/seed-staff.ts](scripts/seed-staff.ts) CLI seed (`npm run seed:staff`) болон [.env.example](.env.example) үүсгэв.
  - **1.4:** [next.config.ts](next.config.ts)-ээс `--webpack`-тэй зөрчилдөж байсан `turbopack`, `cacheComponents`, `partialPrefetching` тохиргоог цэгцлэв.
- **Шалгалтын үр дүн:**
  - `npm run lint`: **Амжилттай (0 алдаа)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: `node build-css.js` амжилттай; `next build --webpack` нь `.next` устгаад дахин ажиллуулсан ч sandbox дотор `EPERM: operation not permitted, mkdir '...\daycare\.next\server\app\api\auth'` алдаа өгөв.
- **Хэрэглэгчид мэдэгдэх зүйл:**
  - Локал терминал дээрээ `npm run build` ажиллуулж амжилттай эсэхийг шалгана уу (хэрэв амжилттай бол **1.4**-ийг `[x]` болгоод **Багц 2** руу орно).
  - `.env` файлдаа `AUTH_SECRET` (хамгийн багадаа 32 тэмдэгт) тохируулсан эсэхээ шалгана уу. Анхны багш үүсгэх бол `SEED_STAFF_EMAIL`, `SEED_STAFF_PASSWORD` тавиад `npm run seed:staff` ажиллуулна.

### [2026-12-12] — Багц 1 (1.2–1.4) QA Хяналт ба Баталгаажуулалт (QA Engineer)
- **Кодын шалгалт:**
  - `lib/auth.ts` (**1.2**): `AUTH_SECRET` hardcoded fallback бүрэн устгагдсан, 32+ тэмдэгт шаардаж fail-fast хийдэг — аюулгүй байдлын алдаагүй.
  - `lib/db.ts` + `scripts/seed-staff.ts` + `.env.example` (**1.3**): Runtime `"Staff2026!"` seed бүрэн хасагдсан, CLI seed нь parameterized SQL (`$1..$4`) болон fail-fast env шалгалттай, `pool.end()` зөв хаагдаж байна — асуудалгүй.
  - `next.config.ts` + `package.json` (**1.4**): `--webpack` болон `turbopack`/`cacheComponents` зөрчил арилсан — цэвэр.
- **Автомат шалгалт:**
  - `npm run lint`: **Амжилттай (0 алдаа, 0 анхааруулга)**.
  - `npx tsc --noEmit`: Зөвхөн `lib/mailer.ts(1,24)` (`nodemailer` — **5.2** хүртэл орхисон); бусад бүх файл **0 алдаатай**.
  - `npm run build`: Хэрэглэгчийн локал шалгалтаар `lib/mailer.ts`-ээс бусад нь асуудалгүй батлагдсан.
- **Төлөв:** `TASKS.md` дээр **1.4**-ийг `[x]` болгов (**Багц 1 бүрэн дууссан — 4 / 21**).
- **Дараагийн алхам:** **Багц 2 (`2.1`)** — `lib/auth.ts`-д `requireUser()`, `requireStaff()` helper бичиж, `GET/PATCH/DELETE /api/applications*` болон `GET /api/tours`-ийг хамгаалах.
