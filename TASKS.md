# TASKS — Ажлын Нарийвчилсан Жагсаалт

Заавар: Нэг удаад зөвхөн **1 даалгавар** гүйцэтгээд `npx tsc --noEmit` ба `npm run lint` шалгаж, `[x]` болгоод `git commit` хийнэ.
Дэлгэрэнгүй тайлбарыг `AUDIT_AND_PLAN.txt` файлаас харна уу.

---

## Багц 1: Кодын эрүүл мэнд, Config ба Fail-Fast Env
- [x] **1.1** ESLint 8 алдааг засах (`app/api/applications/route.ts`, `app/sign-in/page.tsx`, `app/staff/dashboard/page.tsx`, `components/public/SiteHeader.tsx`, `build-css.js`)
- [x] **1.2** `lib/auth.ts` дээрх `AUTH_SECRET` hardcoded fallback-ийг устгаж fail-fast болгох
- [x] **1.3** `lib/db.ts`-ээс default staff нууц үгийн runtime seed-ийг салгаж, `scripts/seed-staff.ts` CLI seed script болон `.env.example` үүсгэх
- [x] **1.4** `package.json` (`--webpack`) болон `next.config.ts` (`turbopack`, `cacheComponents`) зөрчлийг цэгцэлж `npm run build` амжилттай болгох

## Багц 2: Аюулгүй байдал — Authentication, Authorization & Bypass хаах
- [x] **2.1** `lib/auth.ts`-д `requireUser()`, `requireStaff()` helper бичиж, `GET/PATCH/DELETE /api/applications*` болон `GET /api/tours`-ийг хамгаалах
- [x] **2.2** `proxy.ts` болон `app/staff/layout.tsx` дээр `/staff/*` хуудсыг `role === 'staff'` шалгалтаар хаах
- [x] **2.3** `SiteHeader.tsx`, `SiteFooter.tsx`-ээс нийтийн `"Багшийн самбар"` холбоосыг авах; `sign-in/page.tsx` дээр `staff` redirect, `dashboard` дээр `401/403` handling нэмэх
- [x] **2.4** `POST /api/applications` болон `GET /api/auth/me` дээрх аккаунт холбох IDOR цоорхойг хаах
- [x] **2.5** `proxy.ts` дээр `CSP`, `HSTS` header болон mutating API-д CSRF `Origin` шалгалт нэмэх

## Багц 3: Rate Limiting, Input Validation ба DoS Хамгаалалт
- [x] **3.1** Vercel Serverless орчинд нийцсэн `lib/rate-limit.ts` (PostgreSQL-backed distributed rate limiter) үүсгэж `/api/auth/login`, `/api/auth/register`, `/api/applications`, `/api/tours` дээр холбох
- [x] **3.2** `zod` суулгаж `lib/validation.ts` бичих: safe JSON parser (`400`), email, зөвхөн Монгол 8 оронтой утас (`^[0-9]{8}$`), maxLength, password (`6..72`) шалгалт бүх API-д нэмэх

## Багц 4: Өгөгдлийн сангийн шинэчлэл, Migration ба `nanoid`
- [x] **4.1** Албан ёсны SQL migration систем (`migrations/` + runner) тохируулж runtime `ensureSchema()`-г устгах
- [x] **4.2** `nanoid` суулгаж `users`, `applications`, `tour_requests` дээр `public_id` нэмэн API, Cookie, UI (мөн `scripts/seed-staff.ts`) дээр дараалсан `1, 2, 3` ID-г солих
- [x] **4.3** DB `CHECK` constraint, `DATE` төрөл (`preferred_date`), `INDEX`-үүд, `reviewed_by`, `deleted_at` (Soft Delete) нэмэх
- [x] **4.4** `lib/db.ts` дээрх `ssl: { rejectUnauthorized: false }` тохиргоог орчноос хамааруулан засах

## Багц 5: Session-ийн найдвартай байдал ба Аккаунт урсгал
- [x] **5.1** `sessions` хүснэгт (эсвэл `token_version`) нэмж Logout болон эрх хасах үед хуучин token хүчингүй болгох
- [x] **5.2** Нууц үг сэргээх (`password_reset_tokens`) болон и-мэйл баталгаажуулалтын урсгал нэмэх (`lib/mailer.ts` жишээ кодыг шууд холбохгүйгээр `nodemailer` ашиглан "Бяцхан Үүр" цэцэрлэгт тохируулан шинэчилж ажиллагаатай болгох)

## Багц 6: Удирдлагын функц, Гүйцэтгэл ба Автомат Тест
- [x] **6.1** `GET /api/applications`, `GET /api/tours` дээр pagination (`page`, `limit`) болон Tours хайлт/шүүлтүүр нэмэх
- [x] **6.2** Багшийн самбар дээр `app.notes` харуулах, устгах баталгаажуулах цонх, алдааны toast, `PATCH/DELETE /api/tours/[id]` нэмэх
- [x] **6.3** Өргөдөл `"approved"` болгоход нийт (16) болон ангийн лимит (Бага: 4, Дунд: 5, Том: 7) шалгах логик, багшийн самбар дээр дүүргэлтийн явц харуулах UI нэмэх
- [x] **6.4** Стандарт Tailwind v4 build руу шилжих (`build-css.js` хасах), Auth/Rate-limit/CRUD автомат тест бичих, `README.md`-ийг шинэчлэх

---

## Багц 7: Production Бэлэн байдал, SEO, Хууль эрх зүй ба Аудит (Coder хийх)
- [x] **7.1** Бүх нийтийн хуудсууд (`/`, `/about`, `/routine`, `/faq`, `/register`, `/sign-in`) дээр тусдаа SEO `metadata` (`title`, `description`) нэмж, `app/sitemap.ts` (`/sitemap.xml`) ба `app/robots.ts` (`/robots.txt`) үүсгэх
- [x] **7.2** Монгол хэл дээрх Нууцлалын бодлого (`app/privacy/page.tsx`) болон Үйлчилгээний нөхцөл (`app/terms/page.tsx`) хуудас үүсгэж, `SiteFooter.tsx` дээр холбоос нэмэх
- [x] **7.3** Google Analytics 4 (`NEXT_PUBLIC_GA_ID` env-ээр идэвхждэг) болон энгийн Cookie/Нууцлалын мэдэгдэл нэмж, `.env.example`-ийг шинэчлэх
- [x] **7.4** Бүх дотоод route/линк (`404` шалгалт), гадаад линк (`target="_blank" rel="noopener noreferrer"`), гар утасны responsive харагдацыг код дээр аудит хийж засах + Багшийн самбарын гарын авлага (`README.md` эсвэл `docs/STAFF_HANDOFF.md`) нэмэх
- [x] **7.5** `package.json`-д fallback `"build:webpack": "next build --webpack"` скрипт нэмэх (`"build": "next build"` хэвээр үлдээх) болон `app/about/page.tsx` дээрх хуучин `12` тоог бодит багтаамжийн лимит (`16` / `4–7`) болгож шинэчлэх

---

## Хэрэглэгчийн Өөрийн Хийх Хэсэг (Launch & Ops — Хүний оролцоо шаардлагатай)
> Эдгээр нь гадны үйлчилгээ, домэйн, төлбөр, бодит орчин шаарддаг тул **та өөрөө** гүйцэтгэнэ:
- [ ] **U.1 Домэйн ба Hosting:** Домэйн худалдаж авах (`.mn` / `.com`), Vercel дээр deploy хийх, HTTPS/SSL цоож шалгах, Production Env (`DATABASE_URL`, `AUTH_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `APP_URL`, `NEXT_PUBLIC_GA_ID`) оруулах
- [ ] **U.2 Домэйн И-мэйл:** `hello@littlenest.mn` зэрэг домэйн и-мэйл нээж, Gmail App Password / SMTP тохиргоог баталгаажуулах
- [ ] **U.3 Өгөгдлийн сан ба Эрх:** Production бааз дээр `npm run migrate`, `npm run seed:staff` ажиллуулж багшийн аккаунт үүсгэх, DB авто-backup тохируулах
- [ ] **U.4 Гар утас, Зураг ба Lighthouse:** Хэрэв цэцэрлэгийн бодит фото зураг нэмэх бол WebP/AVIF болгож шахах; Live сайтыг гар утас болон Chrome DevTools Lighthouse (Mobile) дээр шалгах; бүх форм/имэйлийг 1 удаа бодитоор тестлэх
- [ ] **U.5 Analytics ба Мониторинг (Launch өдөр):** Google Analytics (GA4) ID холбох, Google Search Console-д `/sitemap.xml` submit хийх, Uptime/Error monitoring (UptimeRobot / Sentry) асаах
AUTH_SECRET=sg2C5wYWs2GJ9ZDaHLB212mAF0AztMRD5se1FOetXXs=