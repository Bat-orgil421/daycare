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
- **[Одоогийн байдал]** **Багц 2 (`2.1`–`2.5`) бүрэн дууслаа (`9 / 21 даалгавар`)**. `npm run lint` **0 алдаатай**, `npx tsc --noEmit` нь зөвхөн `lib/mailer.ts`-ийн `nodemailer` (**5.2** хүртэл түр орхисон)-ээс бусад бүх хэсэгт **амжилттай** байна. Дараагийн алхам: **Багц 3 (`3.1`)** — PostgreSQL-backed distributed rate limiter.

---

## 2. Одоогийн Төлөв (Current Status)
- **Одоогийн үе шат:** **Багц 2 дууссан** -> **Багц 3 (Даалгавар 3.1)** эхлэхэд бэлэн.
- **Дууссан даалгавар:** `9 / 21`
- **Сүүлийн шалгалт:** `eslint` (Pass — 0 errors), `tsc` (1 error: `lib/mailer.ts` `nodemailer` — 5.2 хүртэл орхисон).

---

## 3. Ажлын Түүх (Activity Log)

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
