'use client';

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "" : "Баталгаажуулах холбоосын код олдсонгүй."
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (res.ok) {
          setStatus("success");
          setMessage(data.message || "И-мэйл хаяг амжилттай баталгаажлаа.");
        } else {
          setStatus("error");
          setMessage(
            data.error || "Баталгаажуулах холбоос хүчингүй эсвэл хугацаа нь дууссан байна."
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
        setMessage("Сервертэй холбогдож чадсангүй.");
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="bg-gradient-to-br from-amber-50/60 via-stone-50 to-emerald-50/50 py-14 sm:py-20">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-xl sm:p-9">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-800 text-sm font-bold text-amber-100 shadow-sm">
            БҮ
          </div>

          <h1 className="mt-5 text-xl font-bold text-stone-900">
            И-мэйл баталгаажуулалт
          </h1>

          {status === "loading" && (
            <p className="mt-3 text-sm text-stone-600">
              Таны и-мэйл хаягийг баталгаажуулж байна, түр хүлээнэ үү...
            </p>
          )}

          {status === "success" && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
              {message}
            </div>
          )}

          {status === "error" && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
              {message}
            </div>
          )}

          <div className="mt-6">
            <Link
              href="/sign-in"
              className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-emerald-800 hover:to-teal-800"
            >
              Эцэг эхийн портал руу очих
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-stone-500">
          Ачааллаж байна...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
