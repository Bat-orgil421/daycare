import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { pool } from "../lib/db";

function loadEnvIfExists() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
}

async function main() {
  loadEnvIfExists();

  const email = process.env.SEED_STAFF_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_STAFF_PASSWORD;
  const fullName = process.env.SEED_STAFF_NAME?.trim() || "Эрхлэгч";
  const phone = process.env.SEED_STAFF_PHONE?.trim() || "";

  if (!email || !password) {
    throw new Error(
      "SEED_STAFF_EMAIL болон SEED_STAFF_PASSWORD орчны хувьсагчийг заавал тохируулна уу."
    );
  }

  if (password.length < 8) {
    throw new Error(
      "SEED_STAFF_PASSWORD нь хамгийн багадаа 8 тэмдэгт байх ёстой."
    );
  }

  const publicId = nanoid(12);
  const passwordHash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users (public_id, full_name, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, 'staff')
     ON CONFLICT (email) DO UPDATE
     SET full_name = EXCLUDED.full_name,
         phone = EXCLUDED.phone,
         password_hash = EXCLUDED.password_hash,
         role = 'staff'`,
    [publicId, fullName, email, phone, passwordHash]
  );

  console.log(`Staff хэрэглэгч амжилттай үүслээ/шинэчлэгдлээ: ${email}`);
}

main()
  .catch((err) => {
    console.error("Staff seed алдаа:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
