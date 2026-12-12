'use client';

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Нууц үг сэргээх холбоосын код олдсонгүй.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Хоёр нууц үг хоорондоо таарахгүй байна.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Нууц үг шинэчлэхэд алдаа гарлаа.");
      } else {
        setSuccess(
          data.message ||
            "Нууц үг амжилттай шинэчлэгдлээ. Одоо шинэ нууц үгээрээ нэвтэрнэ үү."
        );
        setPassword("");
        setConfirmPassword("");
      }
    } catch {
      setError("Сервертэй холбогдож чадсангүй.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-gradient-to-br from-amber-50/60 via-stone-50 to-emerald-50/50 py-14 sm:py-20">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-xl sm:p-9">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-800 text-sm font-bold text-amber-100 shadow-sm">
            БҮ
          </div>

          <h1 className="mt-5 text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
            Шинэ нууц үг тохируулах
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Хамгийн багадаа 6 тэмдэгттэй шинэ нууц үг оруулна уу.
          </p>

          {!token && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              Нууц үг сэргээх холбоос буруу эсвэл дутуу байна.
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          {success ? (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
                {success}
              </div>
              <Link
                href="/sign-in"
                className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-emerald-800 hover:to-teal-800"
              >
                Нэвтрэх хуудас руу очих
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Шинэ нууц үг
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  maxLength={72}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Нууц үг давтах
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  maxLength={72}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !token}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-emerald-800 hover:to-teal-800 disabled:opacity-60"
              >
                {loading ? "Шинэчилж байна..." : "Нууц үг хадгалах"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-stone-500">
          Ачааллаж байна...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
