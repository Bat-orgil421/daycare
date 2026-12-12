# Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг (Little Nest Childcare)

**Бяцхан Үүр** цэцэрлэгийн элсэлтийн бүртгэл, танилцах аяллын цаг захиалга, эцэг эхийн портал болон багш, удирдлагын самбарын вэб аппликейшн.

## Технологийн стек

- **Framework:** Next.js 16 (`App Router`), React 19, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Database:** PostgreSQL (`pg`) + албан ёсны SQL migration (`migrations/*.sql`)
- **Auth & Security:** HMAC-SHA256 + DB `sessions` (`jti`), `bcryptjs`, `zod` validation, PostgreSQL-backed Rate Limiter, CSRF `Origin`/`Referer` шалгалт, `CSP` / `HSTS`
- **Email:** `nodemailer` (Gmail App Password — и-мэйл баталгаажуулалт болон нууц үг сэргээх)

## Гол боломжууд

1. **Нийтийн вэбсайт:** Нүүр хуудас, Бидний тухай, Өдрийн дэглэм, Түгээмэл асуулт, Танилцах аяллын цаг захиалга, Элсэлтийн өргөдөл.
2. **Эцэг эхийн портал (`/sign-in`, `/verify-email`, `/reset-password`):** Бүртгүүлэх, нэвтрэх, и-мэйл баталгаажуулах, нууц үг сэргээх, өргөдлийн төлөв хянах.
3. **Багшийн самбар (`/staff/dashboard`):**
   - Өргөдөл болон аяллын захиалгын сервер талын хуудаслалт (`page`, `limit`), хайлт, төлөв шүүлтүүр.
   - Нийт (**16 хүүхэд**) болон анги бүрийн (**Бяцхан Дэгдээхэй: 4**, **Сониуч Баавгай: 5**, **Ухаалаг Шар Шувуу: 7**) багтаамжийн хязгаарлалт ба дүүргэлтийн явц.
   - Устгах баталгаажуулах цонх, toast мэдэгдэл, soft delete (`deleted_at`).

## Локал орчинд ажиллуулах

### 1. Орчны хувьсагч тохируулах
`.env.example` файлыг `.env` болгон хуулж утгуудыг бөглөнө үү:
- `DATABASE_URL` — PostgreSQL холболтын хаяг
- `AUTH_SECRET` — 32-оос дээш тэмдэгттэй нууц түлхүүр
- `EMAIL_USER`, `EMAIL_PASS`, `APP_URL` — И-мэйл баталгаажуулалт ба нууц үг сэргээхэд ашиглана
- `SEED_STAFF_EMAIL`, `SEED_STAFF_PASSWORD`, `SEED_STAFF_NAME`, `SEED_STAFF_PHONE` — Анхны багш үүсгэхэд ашиглана

### 2. Сангууд суулгах ба өгөгдлийн сан бэлтгэх

```bash
npm install
npm run migrate
npm run seed:staff
```

### 3. Хөгжүүлэлт, шалгалт ба build

```bash
npm run dev          # Хөгжүүлэлтийн сервер (http://localhost:3000)
npx tsc --noEmit     # TypeScript төрөл шалгалт
npm run lint         # ESLint шалгалт
npm test             # Автомат тестүүд (Auth, Rate-limit, Capacity/Validation)
npm run build        # Production build
```

> **Тэмдэглэл:** Live HTTP CRUD/Auth шалгалтыг нэмж ажиллуулах бол локал сервер асаалттай үед `TEST_BASE_URL=http://localhost:3000 npm test` гэж ажиллуулна уу.
