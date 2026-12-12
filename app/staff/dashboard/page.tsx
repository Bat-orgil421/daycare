'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Application {
  id: string;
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
  id: string;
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

const TOUR_STATUS_MAP: Record<string, { label: string; badge: string }> = {
  scheduled: {
    label: "Товлогдсон",
    badge: "bg-amber-100 text-amber-900",
  },
  completed: {
    label: "Дууссан",
    badge: "bg-emerald-100 text-emerald-900",
  },
  cancelled: {
    label: "Цуцалсан",
    badge: "bg-rose-100 text-rose-900",
  },
};

interface ToastState {
  type: "success" | "error";
  message: string;
}

interface ConfirmDeleteState {
  type: "application" | "tour";
  id: string;
  label: string;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ClassroomCapacityItem {
  name: string;
  approved: number;
  capacity: number;
}

interface CapacitySummary {
  totalApproved: number;
  totalCapacity: number;
  classrooms: ClassroomCapacityItem[];
}

const PROGRESS_WIDTH_CLASSES = [
  "w-0",
  "w-1/12",
  "w-2/12",
  "w-3/12",
  "w-4/12",
  "w-5/12",
  "w-6/12",
  "w-7/12",
  "w-8/12",
  "w-9/12",
  "w-10/12",
  "w-11/12",
  "w-full",
] as const;

function getProgressWidthClass(approved: number, capacity: number): string {
  if (capacity <= 0 || approved <= 0) return "w-0";
  const step = Math.min(
    12,
    Math.max(1, Math.round((approved / capacity) * 12))
  );
  return PROGRESS_WIDTH_CLASSES[step];
}

const DEFAULT_CAPACITY: CapacitySummary = {
  totalApproved: 0,
  totalCapacity: 16,
  classrooms: [
    { name: "Бяцхан Дэгдээхэй (1.5–2.5 нас)", approved: 0, capacity: 4 },
    { name: "Сониуч Баавгай (2.5–3.5 нас)", approved: 0, capacity: 5 },
    { name: "Ухаалаг Шар Шувуу (3.5–5 нас)", approved: 0, capacity: 7 },
  ],
};

const PAGE_LIMIT = 10;

export default function StaffDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"applications" | "tours">("applications");
  const [applications, setApplications] = useState<Application[]>([]);
  const [tours, setTours] = useState<TourRequest[]>([]);
  const [appPagination, setAppPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [tourPagination, setTourPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [capacity, setCapacity] = useState<CapacitySummary>(DEFAULT_CAPACITY);
  const [appStats, setAppStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
  });
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [appPage, setAppPage] = useState(1);
  const [tourFilterStatus, setTourFilterStatus] = useState("all");
  const [tourSearch, setTourSearch] = useState("");
  const [tourPage, setTourPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState | null>(
    null
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function fetchStaffData(params?: {
    appPage?: number;
    appStatus?: string;
    appSearch?: string;
    tourPage?: number;
    tourStatus?: string;
    tourSearch?: string;
  }) {
    const appQuery = new URLSearchParams({
      page: String(params?.appPage ?? appPage),
      limit: String(PAGE_LIMIT),
    });
    const activeAppStatus = params?.appStatus ?? filterStatus;
    const activeAppSearch = params?.appSearch ?? search;
    if (activeAppStatus && activeAppStatus !== "all") {
      appQuery.set("status", activeAppStatus);
    }
    if (activeAppSearch.trim()) {
      appQuery.set("search", activeAppSearch.trim());
    }

    const tourQuery = new URLSearchParams({
      page: String(params?.tourPage ?? tourPage),
      limit: String(PAGE_LIMIT),
    });
    const activeTourStatus = params?.tourStatus ?? tourFilterStatus;
    const activeTourSearch = params?.tourSearch ?? tourSearch;
    if (activeTourStatus && activeTourStatus !== "all") {
      tourQuery.set("status", activeTourStatus);
    }
    if (activeTourSearch.trim()) {
      tourQuery.set("search", activeTourSearch.trim());
    }

    const [appRes, tourRes] = await Promise.all([
      fetch(`/api/applications?${appQuery.toString()}`),
      fetch(`/api/tours?${tourQuery.toString()}`),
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
        appPagination: { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 },
        tourPagination: { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 },
        capacity: DEFAULT_CAPACITY,
        appStats: { total: 0, pending: 0, approved: 0 },
      };
    }
    const appData = await appRes.json();
    const tourData = await tourRes.json();
    return {
      unauthorized: false,
      applications: (appData.applications || []) as Application[],
      tours: (tourData.tours || []) as TourRequest[],
      appPagination: (appData.pagination || {
        page: 1,
        limit: PAGE_LIMIT,
        total: (appData.applications || []).length,
        totalPages: 1,
      }) as PaginationMeta,
      tourPagination: (tourData.pagination || {
        page: 1,
        limit: PAGE_LIMIT,
        total: (tourData.tours || []).length,
        totalPages: 1,
      }) as PaginationMeta,
      capacity: (appData.capacity || DEFAULT_CAPACITY) as CapacitySummary,
      appStats: (appData.stats || {
        total: (appData.applications || []).length,
        pending: 0,
        approved: 0,
      }) as { total: number; pending: number; approved: number },
    };
  }

  async function loadData(overrides?: Parameters<typeof fetchStaffData>[0]) {
    setLoading(true);
    try {
      const data = await fetchStaffData(overrides);
      if (data.unauthorized) {
        router.replace("/sign-in");
        return;
      }
      setApplications(data.applications);
      setTours(data.tours);
      setAppPagination(data.appPagination);
      setTourPagination(data.tourPagination);
      setCapacity(data.capacity);
      setAppStats(data.appStats);
    } catch (e) {
      console.error("Failed to fetch staff data", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    const appQuery = new URLSearchParams({
      page: String(appPage),
      limit: String(PAGE_LIMIT),
    });
    if (filterStatus !== "all") appQuery.set("status", filterStatus);
    if (search.trim()) appQuery.set("search", search.trim());

    const tourQuery = new URLSearchParams({
      page: String(tourPage),
      limit: String(PAGE_LIMIT),
    });
    if (tourFilterStatus !== "all") tourQuery.set("status", tourFilterStatus);
    if (tourSearch.trim()) tourQuery.set("search", tourSearch.trim());

    Promise.all([
      fetch(`/api/applications?${appQuery.toString()}`),
      fetch(`/api/tours?${tourQuery.toString()}`),
    ])
      .then(async ([appRes, tourRes]) => {
        if (!active) return;
        if (
          appRes.status === 401 ||
          appRes.status === 403 ||
          tourRes.status === 401 ||
          tourRes.status === 403
        ) {
          router.replace("/sign-in");
          return;
        }
        const [appData, tourData] = await Promise.all([
          appRes.json(),
          tourRes.json(),
        ]);
        if (!active) return;
        setApplications(appData.applications || []);
        setTours(tourData.tours || []);
        if (appData.pagination) setAppPagination(appData.pagination);
        if (tourData.pagination) setTourPagination(tourData.pagination);
        if (appData.capacity) setCapacity(appData.capacity);
        if (appData.stats) setAppStats(appData.stats);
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
  }, [router, appPage, filterStatus, search, tourPage, tourFilterStatus, tourSearch]);

  async function updateStatus(id: string, status: string) {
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
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const previousStatus =
          applications.find((a) => a.id === id)?.status ?? "";
        setApplications((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status } : a))
        );
        if (data.capacity) setCapacity(data.capacity);
        setAppStats((prev) => ({
          ...prev,
          pending:
            prev.pending +
            (status === "pending" ? 1 : 0) -
            (previousStatus === "pending" ? 1 : 0),
          approved: data.capacity?.totalApproved ?? prev.approved,
        }));
        setToast({ type: "success", message: "Өргөдлийн төлөв шинэчлэгдлээ." });
      } else {
        setToast({
          type: "error",
          message: data.error || "Өргөдлийн төлөв шинэчлэхэд алдаа гарлаа.",
        });
      }
    } catch {
      setToast({
        type: "error",
        message: "Сервертэй холбогдож чадсангүй.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteApplication(id: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "DELETE",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/sign-in");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const removedStatus =
          applications.find((a) => a.id === id)?.status ?? "";
        setApplications((prev) => prev.filter((a) => a.id !== id));
        setAppPagination((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
        }));
        if (data.capacity) setCapacity(data.capacity);
        setAppStats((prev) => ({
          total: Math.max(0, prev.total - 1),
          pending: Math.max(
            0,
            prev.pending - (removedStatus === "pending" ? 1 : 0)
          ),
          approved: data.capacity?.totalApproved ?? prev.approved,
        }));
        setToast({ type: "success", message: "Өргөдөл устгагдлаа." });
      } else {
        setToast({
          type: "error",
          message: data.error || "Өргөдөл устгахад алдаа гарлаа.",
        });
      }
    } catch {
      setToast({
        type: "error",
        message: "Сервертэй холбогдож чадсангүй.",
      });
    } finally {
      setUpdatingId(null);
      setConfirmDelete(null);
    }
  }

  async function updateTourStatus(id: string, status: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/tours/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/sign-in");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setTours((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status } : t))
        );
        setToast({ type: "success", message: "Аяллын төлөв шинэчлэгдлээ." });
      } else {
        setToast({
          type: "error",
          message: data.error || "Аяллын төлөв шинэчлэхэд алдаа гарлаа.",
        });
      }
    } catch {
      setToast({
        type: "error",
        message: "Сервертэй холбогдож чадсангүй.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteTour(id: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/tours/${id}`, {
        method: "DELETE",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/sign-in");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setTours((prev) => prev.filter((t) => t.id !== id));
        setTourPagination((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
        }));
        setToast({ type: "success", message: "Аяллын захиалга устгагдлаа." });
      } else {
        setToast({
          type: "error",
          message: data.error || "Аяллын захиалга устгахад алдаа гарлаа.",
        });
      }
    } catch {
      setToast({
        type: "error",
        message: "Сервертэй холбогдож чадсангүй.",
      });
    } finally {
      setUpdatingId(null);
      setConfirmDelete(null);
    }
  }

  const totalAppCount = appStats.total;
  const pendingCount = appStats.pending;
  const approvedCount = appStats.approved;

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
              onClick={() => loadData()}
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
              {totalAppCount}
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
              {tourPagination.total}
            </p>
          </div>
        </div>

        {/* Classroom Capacity Progress */}
        <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-stone-900 sm:text-base">
                Анги дүүргэлтийн явц
              </h2>
              <p className="text-xs text-stone-500">
                Зөвхөн &ldquo;Батлагдсан&rdquo; төлөвтэй өргөдлүүд тооцогдоно
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                capacity.totalApproved >= capacity.totalCapacity
                  ? "bg-rose-100 text-rose-900"
                  : "bg-emerald-100 text-emerald-900"
              }`}
            >
              Нийт дүүргэлт: {capacity.totalApproved} / {capacity.totalCapacity} хүүхэд
            </span>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                capacity.totalApproved >= capacity.totalCapacity
                  ? "bg-rose-600"
                  : "bg-emerald-600"
              } ${getProgressWidthClass(
                capacity.totalApproved,
                capacity.totalCapacity
              )}`}
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {capacity.classrooms.map((room) => {
              const isFull = room.approved >= room.capacity;
              const isNear = !isFull && room.approved >= room.capacity - 1;
              return (
                <div
                  key={room.name}
                  className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-stone-800">
                      {room.name.split(" (")[0]}
                    </span>
                    <span
                      className={`font-extrabold ${
                        isFull
                          ? "text-rose-700"
                          : isNear
                          ? "text-amber-700"
                          : "text-emerald-800"
                      }`}
                    >
                      {room.approved} / {room.capacity}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFull
                          ? "bg-rose-600"
                          : isNear
                          ? "bg-amber-500"
                          : "bg-emerald-600"
                      } ${getProgressWidthClass(room.approved, room.capacity)}`}
                    />
                  </div>
                </div>
              );
            })}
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
                Элсэлтийн өргөдлүүд ({appPagination.total})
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
                Аялал захиалгууд ({tourPagination.total})
              </button>
            </div>

            {tab === "applications" ? (
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setAppPage(1);
                  }}
                  placeholder="Хүүхэд, эцэг эх хайх..."
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none sm:w-52"
                />
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    setAppPage(1);
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 focus:border-emerald-600 focus:outline-none sm:w-auto"
                >
                  <option value="all">Бүх төлөв</option>
                  <option value="pending">Хүлээгдэж буй</option>
                  <option value="approved">Батлагдсан</option>
                  <option value="waitlist">Хүлээлэг</option>
                  <option value="rejected">Татгалзсан</option>
                </select>
              </div>
            ) : (
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <input
                  type="search"
                  value={tourSearch}
                  onChange={(e) => {
                    setTourSearch(e.target.value);
                    setTourPage(1);
                  }}
                  placeholder="Эцэг эх, утас хайх..."
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none sm:w-52"
                />
                <select
                  value={tourFilterStatus}
                  onChange={(e) => {
                    setTourFilterStatus(e.target.value);
                    setTourPage(1);
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 focus:border-emerald-600 focus:outline-none sm:w-auto"
                >
                  <option value="all">Бүх төлөв</option>
                  <option value="scheduled">Товлогдсон</option>
                  <option value="completed">Дууссан</option>
                  <option value="cancelled">Цуцалсан</option>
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
            applications.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm text-stone-500">
                Өргөдөл олдсонгүй.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {applications.map((app) => {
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
                          {app.notes && (
                            <p className="mt-2.5 rounded-xl border border-stone-200/80 bg-white px-3 py-2 text-xs text-stone-700">
                              <strong className="text-stone-900">Нэмэлт тэмдэглэл:</strong>{" "}
                              {app.notes}
                            </p>
                          )}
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
                            onClick={() =>
                              setConfirmDelete({
                                type: "application",
                                id: app.id,
                                label: `${app.child_name} (${app.parent_name})`,
                              })
                            }
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                          >
                            Устгах
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {appPagination.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 text-xs text-stone-600">
                    <span>
                      Хуудас <strong>{appPagination.page}</strong> /{" "}
                      <strong>{appPagination.totalPages}</strong> • Нийт{" "}
                      <strong>{appPagination.total}</strong>
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={appPage <= 1}
                        onClick={() => setAppPage((p) => Math.max(1, p - 1))}
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                      >
                        Өмнөх
                      </button>
                      <button
                        type="button"
                        disabled={appPage >= appPagination.totalPages}
                        onClick={() =>
                          setAppPage((p) => Math.min(appPagination.totalPages, p + 1))
                        }
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                      >
                        Дараах
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          ) : tours.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm text-stone-500">
              Танилцах аяллын захиалга олдсонгүй.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {tours.map((t) => {
                  const tourSt =
                    TOUR_STATUS_MAP[t.status] ?? TOUR_STATUS_MAP.scheduled;
                  const isBusy = updatingId === t.id;
                  return (
                    <div
                      key={t.id}
                      className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-stone-50 p-5"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-stone-900">
                            {t.parent_name}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tourSt.badge}`}
                          >
                            {tourSt.label}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-stone-600">
                          Товлосон өдөр: <strong>{t.preferred_date}</strong>
                        </p>
                        <p className="mt-1 text-xs text-stone-600">
                          Утас: <strong>{t.phone}</strong> • Хүүхдийн нас:{" "}
                          <strong>{t.child_age}</strong>
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-200/80 pt-3">
                        <button
                          type="button"
                          disabled={isBusy || t.status === "completed"}
                          onClick={() => updateTourStatus(t.id, "completed")}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
                        >
                          Дууссан
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || t.status === "cancelled"}
                          onClick={() => updateTourStatus(t.id, "cancelled")}
                          className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-40"
                        >
                          Цуцлах
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            setConfirmDelete({
                              type: "tour",
                              id: t.id,
                              label: `${t.parent_name} (${t.preferred_date})`,
                            })
                          }
                          className="ml-auto rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                        >
                          Устгах
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {tourPagination.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 text-xs text-stone-600">
                  <span>
                    Хуудас <strong>{tourPagination.page}</strong> /{" "}
                    <strong>{tourPagination.totalPages}</strong> • Нийт{" "}
                    <strong>{tourPagination.total}</strong>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={tourPage <= 1}
                      onClick={() => setTourPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                    >
                      Өмнөх
                    </button>
                    <button
                      type="button"
                      disabled={tourPage >= tourPagination.totalPages}
                      onClick={() =>
                        setTourPage((p) => Math.min(tourPagination.totalPages, p + 1))
                      }
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                    >
                      Дараах
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-stone-900">
              Устгах үйлдлийг баталгаажуулах
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Та <strong className="text-stone-900">{confirmDelete.label}</strong>{" "}
              бүртгэлийг устгахдаа итгэлтэй байна уу?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={updatingId === confirmDelete.id}
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                Цуцлах
              </button>
              <button
                type="button"
                disabled={updatingId === confirmDelete.id}
                onClick={() => {
                  if (confirmDelete.type === "application") {
                    deleteApplication(confirmDelete.id);
                  } else {
                    deleteTour(confirmDelete.id);
                  }
                }}
                className="rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
              >
                {updatingId === confirmDelete.id ? "Устгаж байна..." : "Тийм, устгах"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Мэдэгдэл хаах"
            className="rounded-md px-1.5 py-0.5 text-xs opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
