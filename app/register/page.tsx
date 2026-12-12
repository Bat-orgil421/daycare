'use client';

import { useState } from "react";
import Link from "next/link";

const CLASSROOMS = [
  "Бяцхан Дэгдээхэй (1.5–2.5 нас)",
  "Сониуч Баавгай (2.5–3.5 нас)",
  "Ухаалаг Шар Шувуу (3.5–5 нас)",
];

const SCHEDULES = [
  "Бүтэн өдөр (08:00–18:00)",
  "Өглөөний хагас өдөр (08:00–13:00)",
  "Үдийн хагас өдөр (13:00–18:00)",
];

export default function RegisterPage() {
  const [parentName, setParentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [childName, setChildName] = useState("");
  const [childAge, setChildAge] = useState("");
  const [classroom, setClassroom] = useState(CLASSROOMS[1]);
  const [scheduleType, setScheduleType] = useState(SCHEDULES[0]);
  const [allergies, setAllergies] = useState("");
  const [authorizedPickup, setAuthorizedPickup] = useState("");
  const [notes, setNotes] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submittedApp, setSubmittedApp] = useState<{
    id: number;
    child_name: string;
    classroom: string;
    status: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentName,
          email,
          phone,
          childName,
          childAge,
          classroom,
          scheduleType,
          allergies,
          authorizedPickup,
          notes,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Өргөдөл илгээхэд алдаа гарлаа.");
      } else {
        setSubmittedApp(data.application);
      }
    } catch {
      setError("Сервертэй холбогдоход алдаа гарлаа.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-stone-50 py-8 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Sticky Guide Sidebar */}
          <aside className="lg:col-span-4">
            <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 text-white shadow-lg sm:p-8 lg:sticky lg:top-24">
              <span className="inline-flex items-center rounded-full bg-amber-300/20 px-3 py-1 text-xs font-semibold text-amber-200 border border-amber-300/30">
                2026–2027 Элсэлт
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
                Элсэлтийн өргөдөл
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-emerald-100/90">
                Маягтыг бөглөснөөр таны хүсэлт шууд манай өгөгдлийн санд
                бүртгэгдэж, эрхлэгч хянах болно.
              </p>

              <div className="mt-8 space-y-5 border-t border-emerald-700/60 pt-6">
                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-300 text-xs font-bold text-stone-900">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-bold">Мэдээллээ бөглөх</p>
                    <p className="text-xs text-emerald-100/80">
                      Хүүхдийн нас, анги болон харшлын мэдээллийг оруулна.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-bold">Эрхлэгчийн хяналт</p>
                    <p className="text-xs text-emerald-100/80">
                      Ажлын 2 өдөрт багтаан тантай утсаар холбогдоно.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-bold">Портал нээгдэх</p>
                    <p className="text-xs text-emerald-100/80">
                      Төлөв шалгах эцэг эхийн эрх шууд үүснэ.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Form Panel */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-9">
              {submittedApp ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center sm:p-10">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white shadow-sm">
                    ✓
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-emerald-950">
                    Өргөдөл #{submittedApp.id} амжилттай бүртгэгдлээ!
                  </h2>
                  <p className="mt-2 text-sm text-emerald-900">
                    <span className="font-semibold">{submittedApp.child_name}</span> хүүхдийн{" "}
                    <span className="font-semibold">{submittedApp.classroom}</span> ангийн
                    элсэлтийн хүсэлтийг хүлээн авлаа.
                  </p>
                  <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link
                      href="/sign-in"
                      className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
                    >
                      Эцэг эхийн портал руу орох
                    </Link>
                    <Link
                      href="/"
                      className="rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      Нүүр хуудас
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-7">
                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                      {error}
                    </div>
                  )}

                  {/* Section 1 */}
                  <div>
                    <h2 className="border-b border-stone-100 pb-2 text-sm font-bold uppercase tracking-wider text-emerald-800">
                      1. Эцэг эх ба Хүүхдийн мэдээлэл
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Эцэг эх / Асран хамгаалагчийн нэр *
                        </label>
                        <input
                          type="text"
                          required
                          value={parentName}
                          onChange={(e) => setParentName(e.target.value)}
                          placeholder="Ж.нь: Б. Болормаа"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Хүүхдийн бүтэн нэр *
                        </label>
                        <input
                          type="text"
                          required
                          value={childName}
                          onChange={(e) => setChildName(e.target.value)}
                          placeholder="Ж.нь: Т. Төгөлдөр"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Хүүхдийн нас *
                        </label>
                        <input
                          type="text"
                          required
                          value={childAge}
                          onChange={(e) => setChildAge(e.target.value)}
                          placeholder="Ж.нь: 2.5 нас"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Утасны дугаар *
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="9911-xxxx"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          И-мэйл хаяг *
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
                    </div>
                  </div>

                  {/* Section 2 */}
                  <div>
                    <h2 className="border-b border-stone-100 pb-2 text-sm font-bold uppercase tracking-wider text-emerald-800">
                      2. Анги ба Цагийн хуваарь
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Сонгох анги
                        </label>
                        <select
                          value={classroom}
                          onChange={(e) => setClassroom(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        >
                          {CLASSROOMS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Хамрагдах цагийн хуваарь
                        </label>
                        <select
                          value={scheduleType}
                          onChange={(e) => setScheduleType(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        >
                          {SCHEDULES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 3 */}
                  <div>
                    <h2 className="border-b border-stone-100 pb-2 text-sm font-bold uppercase tracking-wider text-emerald-800">
                      3. Эрүүл мэнд ба Портал эрх
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Хүнсний харшил / Анхаарах зүйл
                        </label>
                        <input
                          type="text"
                          value={allergies}
                          onChange={(e) => setAllergies(e.target.value)}
                          placeholder="Ж.нь: Сүүний харшилтай / Байхгүй"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Хүүхэд авах эрхтэй хүмүүс
                        </label>
                        <input
                          type="text"
                          value={authorizedPickup}
                          onChange={(e) => setAuthorizedPickup(e.target.value)}
                          placeholder="Ж.нь: Ээж, Аав, Эмээ Цэцгээ"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-xs font-semibold text-stone-700">
                        Нэмэлт тэмдэглэл
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Хүүхдийн дадал зуршил, унтах цаг гэх мэт..."
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>

                    <div className="mt-4 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
                      <label className="block text-xs font-bold text-amber-950">
                        Портал нууц үг (Сонголтоор — дараа нь өргөдлийн төлөв шалгахад хэрэглэнэ)
                      </label>
                      <input
                        type="password"
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Хамгийн багадаа 6 тэмдэгт..."
                        className="mt-2 w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:from-emerald-800 hover:to-teal-800 disabled:opacity-60"
                  >
                    {loading ? "Мэдээллийг хадгалж байна..." : "Өргөдөл илгээх"}
                  </button>
                </form>
              )}

              <div className="mt-6 text-center text-xs text-stone-500">
                Аль хэдийн бүртгүүлсэн үү?{" "}
                <Link href="/sign-in" className="font-semibold text-emerald-800 hover:underline">
                  Эцэг эхийн портал руу нэвтрэх
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
