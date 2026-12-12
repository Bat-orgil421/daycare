'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  emailVerified?: boolean;
}

interface Application {
  id: string;
  child_name: string;
  child_age: string;
  classroom: string;
  schedule_type: string;
  allergies: string;
  authorized_pickup: string;
  status: string;
  created_at: string;
}

const STATUS_BADGES: Record<string, { label: string; style: string }> = {
  pending: {
    label: "Хянагдаж байна",
    style: "bg-amber-100 text-amber-900 border-amber-200",
  },
  approved: {
    label: "Батлагдсан",
    style: "bg-emerald-100 text-emerald-900 border-emerald-200",
  },
  waitlist: {
    label: "Хүлээлгийн жагсаалт",
    style: "bg-sky-100 text-sky-900 border-sky-200",
  },
  rejected: {
    label: "Татгалзсан",
    style: "bg-rose-100 text-rose-900 border-rose-200",
  },
};

export default function SignInPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [user, setUser] = useState<User | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resendingVerify, setResendingVerify] = useState(false);

  async function getSessionData() {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    return {
      user: (data.user || null) as User | null,
      applications: (data.applications || []) as Application[],
    };
  }

  async function fetchMe() {
    try {
      const data = await getSessionData();
      setUser(data.user);
      setApplications(data.applications);
    } catch {
      setUser(null);
    } finally {
      setCheckingSession(false);
    }
  }

  useEffect(() => {
    let active = true;
    getSessionData()
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setApplications(data.applications);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");

    if (mode === "forgot") {
      try {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Алдаа гарлаа.");
        } else {
          setNotice(
            data.message ||
              "Хэрэв энэ и-мэйл хаяг бүртгэлтэй бол нууц үг сэргээх холбоос илгээгдлээ."
          );
        }
      } catch {
        setError("Сервертэй холбогдож чадсангүй.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const endpoint =
      mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login"
        ? { email, password }
        : { fullName, phone, email, password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Алдаа гарлаа.");
      } else {
        await fetchMe();
        if (data.user?.role === "staff") {
          router.push("/staff/dashboard");
        }
      }
    } catch {
      setError("Сервертэй холбогдож чадсангүй.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    setResendingVerify(true);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Баталгаажуулах и-мэйл илгээхэд алдаа гарлаа.");
      } else {
        setNotice(
          data.message || "Баталгаажуулах холбоосыг таны и-мэйл рүү илгээлээ."
        );
      }
    } catch {
      setError("Сервертэй холбогдож чадсангүй.");
    } finally {
      setResendingVerify(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setApplications([]);
  }

  if (checkingSession) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-stone-500">
        Порталын мэдээллийг ачааллаж байна...
      </div>
    );
  }

  if (user) {
    return (
      <div className="bg-stone-50 py-8 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-md">
            <div className="bg-gradient-to-r from-emerald-800 to-teal-800 p-6 text-white sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200">
                    Эцэг эхийн портал
                  </span>
                  <h1 className="mt-2 text-2xl font-bold">
                    Сайн байна уу, {user.fullName}
                  </h1>
                  <p className="text-sm text-emerald-100">
                    {user.email} {user.phone ? `• ${user.phone}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {user.role === "staff" && (
                    <Link
                      href="/staff/dashboard"
                      className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-50"
                    >
                      Багшийн самбар
                    </Link>
                  )}
                  <Link
                    href="/register"
                    className="rounded-xl bg-amber-300 px-4 py-2 text-sm font-bold text-stone-900 hover:bg-amber-200"
                  >
                    + Шинэ өргөдөл
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
                  >
                    Гарах
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {user.emailVerified === false && (
                <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
                  <div className="text-xs text-amber-900">
                    <span className="font-bold">И-мэйл баталгаажаагүй байна.</span>{" "}
                    Өмнө илгээсэн өргөдлөө бүртгэлтэйгээ холбохын тулд и-мэйл хаягаа баталгаажуулна уу.
                  </div>
                  <button
                    type="button"
                    disabled={resendingVerify}
                    onClick={handleResendVerification}
                    className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-amber-700 disabled:opacity-60"
                  >
                    {resendingVerify ? "Илгээж байна..." : "Баталгаажуулах холбоос илгээх"}
                  </button>
                </div>
              )}

              {notice && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                  {notice}
                </div>
              )}
              {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                  {error}
                </div>
              )}

              <h2 className="text-lg font-bold text-stone-900">
                Таны илгээсэн элсэлтийн өргөдлүүд ({applications.length})
              </h2>

              {applications.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center">
                  <p className="text-sm text-stone-600">
                    Танд одоогоор бүртгэгдсэн өргөдөл алга байна.
                  </p>
                  <Link
                    href="/register"
                    className="mt-4 inline-block rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
                  >
                    Элсэлтийн өргөдөл гаргах
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {applications.map((app) => {
                    const badge = STATUS_BADGES[app.status] ?? STATUS_BADGES.pending;
                    return (
                      <div
                        key={app.id}
                        className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-xs font-semibold text-stone-400">
                              Өргөдөл #{app.id}
                            </span>
                            <h3 className="text-base font-bold text-stone-900">
                              {app.child_name} ({app.child_age})
                            </h3>
                          </div>
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-bold ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <div className="mt-4 grid gap-3 text-xs text-stone-600 sm:grid-cols-3">
                          <div>
                            <span className="font-semibold text-stone-800">Анги:</span>{" "}
                            {app.classroom}
                          </div>
                          <div>
                            <span className="font-semibold text-stone-800">Хуваарь:</span>{" "}
                            {app.schedule_type}
                          </div>
                          <div>
                            <span className="font-semibold text-stone-800">Авах хүн:</span>{" "}
                            {app.authorized_pickup || "Бүртгэгдээгүй"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-amber-50/60 via-stone-50 to-emerald-50/50 py-10 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="grid overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl md:grid-cols-12">
          {/* Left Welcome Column */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-amber-100 via-amber-50 to-emerald-100 p-6 sm:p-8 md:col-span-5">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-800 text-sm font-bold text-amber-100 shadow-sm">
                БҮ
              </span>
              <h2 className="mt-5 text-2xl font-extrabold text-stone-900">
                Эцэг эхийн портал
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">
                Хүүхдийнхээ элсэлтийн явц, анги хуваарилалт болон авах хүний
                итгэмжлэлийг нэг дороос хянаарай.
              </p>
            </div>
            <div className="mt-6 space-y-2.5 text-xs font-medium text-stone-700">
              <p className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Бодит цагийн өргөдлийн төлөв
              </p>
              <p className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-600" />
                Баталгаажсан авах хүний бүртгэл
              </p>
              <p className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-sky-600" />
                Хоол ба харшлын тэмдэглэл
              </p>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="p-6 sm:p-8 md:col-span-7">
            <h1 className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
              {mode === "login"
                ? "Нэвтрэх"
                : mode === "register"
                ? "Шинэ бүртгэл үүсгэх"
                : "Нууц үг сэргээх"}
            </h1>

            {/* Mode Switcher */}
            <div className="mt-5 grid grid-cols-2 rounded-xl bg-stone-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setNotice("");
                }}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  mode === "login"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-500 hover:text-stone-800"
                }`}
              >
                Нэвтрэх
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                  setNotice("");
                }}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  mode === "register"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-500 hover:text-stone-800"
                }`}
              >
                Бүртгүүлэх
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                  {error}
                </div>
              )}
              {notice && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                  {notice}
                </div>
              )}

              {mode === "register" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Бүтэн нэр
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Б. Болормаа"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Утасны дугаар
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="99112233"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  И-мэйл хаяг
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.mn"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              {mode !== "forgot" && (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-stone-700">
                      Нууц үг
                    </label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setError("");
                          setNotice("");
                        }}
                        className="text-xs font-semibold text-emerald-800 hover:underline"
                      >
                        Нууц үгээ мартсан уу?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-emerald-800 hover:to-teal-800 disabled:opacity-60"
              >
                {loading
                  ? "Түр хүлээнэ үү..."
                  : mode === "login"
                  ? "Нэвтрэх"
                  : mode === "register"
                  ? "Бүртгэл үүсгэх"
                  : "Сэргээх холбоос илгээх"}
              </button>

              {mode === "forgot" && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                    setNotice("");
                  }}
                  className="w-full text-center text-xs font-semibold text-stone-600 hover:text-stone-900"
                >
                  ← Нэвтрэх хэсэг рүү буцах
                </button>
              )}
            </form>

            <div className="mt-6 text-center text-xs text-stone-500">
              Хүүхдээ бүртгүүлэх үү?{" "}
              <Link href="/register" className="font-semibold text-emerald-800 hover:underline">
                Элсэлтийн өргөдөл бөглөх
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
