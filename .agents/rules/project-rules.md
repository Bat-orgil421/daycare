---
trigger: always_on
description: Little Nest Childcare (Бяцхан Үүр) төслийн архитектур, аюулгүй байдал болон код бичих байнгын дүрэм.
---
# Төслийн Архитектур ба Код Бичих Дүрэм (Project Rules)

Энэ төсөл дээр ажиллаж буй бүх AI агент болон хөгжүүлэгчид доорх дүрмийг хатуу баримтална.

## 1. Технологийн стек ба Орчин
- **Framework:** Next.js 16 (`App Router`), React 19, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL (`pg` Pool) — SQL parameterized query (`$1, $2`) заавал ашиглана
- **Auth & Security:** `bcryptjs`, HMAC-SHA256 cookie + DB session, `zod` validation, `nanoid` (`public_id`)
- **Хэл:** Хэрэглэгчид харагдах бүх текст, алдааны мессеж **Монгол хэлээр** байна.
- **Shell (Windows):** Команд ажиллуулахдаа PowerShell 5.1 дүрэм баримтална (`&&` биш `;` ашиглах).

## 2. Фолдерын бүтэц
- `app/` — Хуудас (`page.tsx`, `layout.tsx`) болон API route-ууд (`app/api/**/route.ts`)
- `components/` — UI компонентууд (`components/public/*`, `components/staff/*`)
- `lib/` — Бизнес логик ба суурь сангууд (`db.ts`, `auth.ts`, `rate-limit.ts`, `validation.ts`)
- `migrations/` — SQL migration файлууд (runtime дээр `CREATE TABLE` бичихгүй)
- `scripts/` — CLI seed болон туслах скриптүүд

## 3. Аюулгүй байдлын заавал мөрдөх дүрэм
1. **Auth Guard:** Хэрэглэгчийн хувийн мэдээлэл (PII) буцаадаг эсвэл өөрчилдөг бүх API эхэндээ `requireUser()` эсвэл `requireStaff()` дуудна.
2. **Secret & Password:** Кодонд нууц үг, `AUTH_SECRET` fallback хэзээ ч хатуу бичихгүй (hardcode хийхгүй). Production дээр env дутуу бол fail-fast хийнэ.
3. **External ID:** Гадаад API, URL, UI дээр хэзээ ч дараалсан `SERIAL id` (`1, 2, 3`) гаргахгүй; зөвхөн `public_id` (`nanoid`) ашиглана.
4. **Validation & Rate Limit:** Бүх `POST`/`PATCH` хүсэлтийг `zod`-оор шалгаж, auth болон нийтийн маягт дээр rate limit тавина. Буруу JSON ирвэл `400` буцаана.
5. **Account Isolation:** Нэвтрээгүй хүсэлтээр өөр хэрэглэгчийн `user_id`-тай автоматаар холболт хийхгүй.

## 4. Ажлын урсгал (Workflow)
- **Нэг удаад зөвхөн 1 даалгавар:** `TASKS.md` доторх зөвхөн заагдсан 1 алхмыг хийнэ. Бусад багц руу хамаагүй үсрэхгүй.
- **Шалгалт:** Код өөрчилсний дараа заавал `npx tsc --noEmit; npm run lint` ажиллуулж 0 алдаатай болгоно.
- **Дуусгалт:** Даалгавар амжилттай болмогц `TASKS.md` дээр `[x]` тэмдэглэж, `PROGRESS.md` дээр хийсэн ажил, шалгалтын үр дүн болон хэрэглэгчид мэдэгдэх зүйлийг заавал бичнэ (хэрэглэгч дараа нь `git commit` хийнэ).
- **Next.js 16 дүрэм:** `node_modules/next/dist/docs/` доторх Next.js 16-ийн шинэ API дүрмийг дагана (`AGENTS.md`).
