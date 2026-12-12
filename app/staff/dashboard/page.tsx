'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Application {
  id: number;
  parent_name: string;
  email: string;
  phone: string;
  child_name: string;
  child_age: string;
  classroom: string;
  schedule_type: string;
  allergies: string;
  authorized_pickup: string;
  notes: string;
  status: string;
  created_at: string;
}

interface TourRequest {
  id: number;
  parent_name: string;
  phone: string;
  preferred_date: string;
  child_age: string;
  status: string;
  created_at: string;
}

const STATUS_MAP: Record<string, { label: string; badge: string }> = {
  pending: {
    label: "Хүлээгдэж буй",
    badge: "bg-amber-100 text-amber-900",
  },
  approved: {
    label: "Батлагдсан",
    badge: "bg-emerald-100 text-emerald-900",
  },
  waitlist: {
    label: "Хүлээлгийн жагсаалт",
    badge: "bg-sky-100 text-sky-900",
  },
  rejected: {
    label: "Татгалзсан",
    badge: "bg-rose-100 text-rose-900",
  },
};

export default function StaffDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"applications" | "tours">("applications");
  const [applications, setApplications] = useState<Application[]>([]);
  const [tours, setTours] = useState<TourRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function fetchStaffData() {
    const [appRes, tourRes] = await Promise.all([
      fetch("/api/applications"),
      fetch("/api/tours"),
    ]);
    if (
      appRes.status === 401 ||
      appRes.status === 403 ||
      tourRes.status === 401 ||
      tourRes.status === 403
    ) {
      return {
        unauthorized: true,
        applications: [] as Application[],
        tours: [] as TourRequest[],
      };
    }
    const appData = await appRes.json();
    const tourData = await tourRes.json();
    return {
      unauthorized: false,
      applications: (appData.applications || []) as Application[],
      tours: (tourData.tours || []) as TourRequest[],
    };
  }

  async function loadData() {
    setLoading(true);
    try {
      const data = await fetchStaffData();
      if (data.unauthorized) {
        router.replace("/sign-in");
        return;
      }
      setApplications(data.applications);
      setTours(data.tours);
    } catch (e) {
      console.error("Failed to fetch staff data", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchStaffData()
      .then((data) => {
        if (!active) return;
        if (data.unauthorized) {
          router.replace("/sign-in");
          return;
        }
        setApplications(data.applications);
        setTours(data.tours);
      })
      .catch((e) => {
        console.error("Failed to fetch staff data", e);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function updateStatus(id: number, status: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/sign-in");
        return;
      }
      if (res.ok) {
        setApplications((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status } : a))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteApplication(id: number) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "DELETE",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/sign-in");
        return;
      }
      if (res.ok) {
        setApplications((prev) => prev.filter((a) => a.id !== id));
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredApps = applications.filter((a) => {
    const matchesStatus = filterStatus === "all" || a.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.child_name.toLowerCase().includes(q) ||
      a.parent_name.toLowerCase().includes(q) ||
      a.phone.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const pendingCount = applications.filter((a) => a.status === "pending").length;
  const approvedCount = applications.filter((a) => a.status === "approved").length;

  return (
    <div className="bg-stone-100/80 min-h-[75vh]">
      {/* Dark Pro Console Header */}
      <div className="bg-stone-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              PostgreSQL Удирдлагын Консол
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight">
              Багш, Удирдлагын Самбар
            </h1>
            <p className="mt-1 text-xs text-stone-400 sm:text-sm">
              Элсэлтийн өргөдөл хянах, анги баталгаажуулах болон аяллын захиалгууд
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={loadData}
              className="rounded-xl border border-stone-700 bg-stone-800 px-4 py-2 text-xs font-bold text-stone-200 hover:bg-stone-700"
            >
              Шинэчлэх
            </button>
            <Link
              href="/register"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              + Шинэ бүртгэл нэмэх
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 border-t-4 border-t-stone-700 bg-white p-4 shadow-xs">
            <span className="text-xs font-semibold text-stone-500">Нийт өргөдөл</span>
            <p className="mt-1 text-2xl font-extrabold text-stone-900">
              {applications.length}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 border-t-4 border-t-amber-500 bg-white p-4 shadow-xs">
            <span className="text-xs font-semibold text-amber-800">Хүлээгдэж буй</span>
            <p className="mt-1 text-2xl font-extrabold text-amber-900">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 border-t-4 border-t-emerald-600 bg-white p-4 shadow-xs">
            <span className="text-xs font-semibold text-emerald-800">Батлагдсан</span>
            <p className="mt-1 text-2xl font-extrabold text-emerald-900">
              {approvedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 border-t-4 border-t-sky-600 bg-white p-4 shadow-xs">
            <span className="text-xs font-semibold text-sky-800">Танилцах аялал</span>
            <p className="mt-1 text-2xl font-extrabold text-sky-900">
              {tours.length}
            </p>
          </div>
        </div>

        {/* Workspace Card */}
        <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-7">
          {/* Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTab("applications")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  tab === "applications"
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Элсэлтийн өргөдлүүд ({applications.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("tours")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  tab === "tours"
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Аялал захиалгууд ({tours.length})
              </button>
            </div>

            {tab === "applications" && (
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Хүүхэд, эцэг эх хайх..."
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none sm:w-52"
                />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 focus:border-emerald-600 focus:outline-none sm:w-auto"
                >
                  <option value="all">Бүх төлөв</option>
                  <option value="pending">Хүлээгдэж буй</option>
                  <option value="approved">Батлагдсан</option>
                  <option value="waitlist">Хүлээлэг</option>
                  <option value="rejected">Татгалзсан</option>
                </select>
              </div>
            )}
          </div>

          {/* Content */}
          {loading ? (
            <div className="py-16 text-center text-sm text-stone-500">
              Өгөгдлийн сангаас мэдээлэл татаж байна...
            </div>
          ) : tab === "applications" ? (
            filteredApps.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm text-stone-500">
                Өргөдөл олдсонгүй.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {filteredApps.map((app) => {
                  const st = STATUS_MAP[app.status] ?? STATUS_MAP.pending;
                  const isBusy = updatingId === app.id;
                  return (
                    <div
                      key={app.id}
                      className="rounded-2xl border border-stone-200 bg-stone-50/60 p-4 transition-colors hover:bg-stone-50 sm:p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-xs font-bold text-stone-400">
                              #{app.id}
                            </span>
                            <h3 className="text-base font-bold text-stone-900">
                              {app.child_name} ({app.child_age})
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${st.badge}`}
                            >
                              {st.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-stone-600">
                            Эцэг эх: <span className="font-semibold text-stone-800">{app.parent_name}</span> •{" "}
                            {app.phone} • {app.email}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone-600">
                            <span>
                              <strong>Анги:</strong> {app.classroom}
                            </span>
                            <span>
                              <strong>Хуваарь:</strong> {app.schedule_type}
                            </span>
                            {app.allergies && (
                              <span>
                                <strong>Харшил:</strong> {app.allergies}
                              </span>
                            )}
                            {app.authorized_pickup && (
                              <span>
                                <strong>Авах хүн:</strong> {app.authorized_pickup}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                          <button
                            type="button"
                            disabled={isBusy || app.status === "approved"}
                            onClick={() => updateStatus(app.id, "approved")}
                            className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
                          >
                            Батлах
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || app.status === "waitlist"}
                            onClick={() => updateStatus(app.id, "waitlist")}
                            className="rounded-lg bg-sky-700 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-40"
                          >
                            Хүлээлэг
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || app.status === "rejected"}
                            onClick={() => updateStatus(app.id, "rejected")}
                            className="rounded-lg bg-rose-700 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-40"
                          >
                            Татгалзах
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => deleteApplication(app.id)}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                          >
                            Устгах
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : tours.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm text-stone-500">
              Танилцах аяллын захиалга одоогоор алга.
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {tours.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-stone-200 bg-stone-50 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-stone-900">
                      {t.parent_name}
                    </h3>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                      Товлосон өдөр: {t.preferred_date}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-stone-600">
                    Утас: <strong>{t.phone}</strong> • Хүүхдийн нас:{" "}
                    <strong>{t.child_age}</strong>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
