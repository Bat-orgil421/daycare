import type { Metadata } from "next";
import Link from "next/link";
import { BookTourButton } from "@/components/public/BookTourModal";

export const metadata: Metadata = {
  title: "Бидний тухай",
  description:
    "Бяцхан Үүр гэр бүлийн цэцэрлэгийн сургалтын философи, мэргэжлийн багш хамт олон, аюулгүй орчин болон хоол тэжээлийн бодлого.",
};

const STATS = [
  { number: "4–7", label: "Ангийн хүүхдийн тоо (Нийт 16)", accent: "text-amber-300" },
  { number: "1:4", label: "Багш хүүхдийн харьцаа", accent: "text-emerald-300" },
  { number: "3x", label: "Өдөр бүр шинэ халуун хоол", accent: "text-rose-300" },
  { number: "2019", label: "Оноос хойш үйл ажиллагаа", accent: "text-sky-300" },
];

const TEAM = [
  {
    initials: "БС",
    name: "Б. Саран",
    role: "Цэцэрлэгийн Эрхлэгч",
    experience: "12 жилийн туршлагатай",
    avatarGrad: "from-emerald-600 to-teal-700",
    bio: "СӨБ-ийн удирдлагаар магистрын зэрэгтэй, хүүхэд төвтэй сургалтын хөтөлбөр боловсруулагч.",
  },
  {
    initials: "ЭЭ",
    name: "Э. Энхжин",
    role: "Ахлах Багш (Шар Шувуу анги)",
    experience: "8 жилийн туршлагатай",
    avatarGrad: "from-sky-600 to-indigo-700",
    bio: "Сургуульд бэлтгэх арга зүй, хүүхдийн бүтээлч сэтгэлгээ ба урлагийн хичээлийн багш.",
  },
  {
    initials: "ОМ",
    name: "О. Мөнхцэцэг",
    role: "Бага Бүлгийн Багш (Дэгдээхэй анги)",
    experience: "6 жилийн туршлагатай",
    avatarGrad: "from-amber-500 to-orange-600",
    bio: "Хүүхдийн анхны тусламж, аюулгүй байдлын гэрчилгээтэй, нялх ба бага насны хүүхдийн хөгжлийн мэргэжилтэн.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-stone-50">
      {/* Editorial Dark Forest Banner */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700 bg-emerald-800/60 px-3.5 py-1 text-xs font-semibold text-amber-200">
                Бидний түүх ба Үнэт зүйлс
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Хүүхэд бүрийг гэртээ байгаа мэт хайрлах орчин.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                &ldquo;Бяцхан Үүр&rdquo; нь том институци бус, харин хүүхэд бүрийн
                дуу хоолойг сонсдог, тэдний сониуч занг урамшуулдаг гэр бүлийн
                хэв маягийн цэцэрлэг юм.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-emerald-700/60 bg-emerald-950/50 p-4 sm:p-5 backdrop-blur"
                >
                  <p className={`text-2xl sm:text-3xl font-extrabold ${s.accent}`}>
                    {s.number}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-emerald-100/80">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Split Story Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border-l-4 border-l-amber-500 border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              01. Яагаад цөөн хүүхэд гэж?
            </p>
            <h2 className="mt-2 text-xl font-bold text-stone-900">
              Их шуугиан бус, гүн анхаарал
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Олон хүүхэдтэй ангид багш нар зөвхөн дэг журам сахиулахад цагаа
              зарцуулдаг. Харин манай 4–7 хүүхэдтэй цөөн бүлэгт багш бүр хүүхдийн
              сэтгэл санаа, авьяас чадварыг анзаарч, тулж ажиллах боломжтой.
            </p>
          </div>

          <div className="rounded-3xl border-l-4 border-l-emerald-600 border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              02. Эрүүл мэнд ба Хооллолт
            </p>
            <h2 className="mt-2 text-xl font-bold text-stone-900">
              Гал тогооноос шууд ширээн дээр
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Бид бэлэн бүтээгдэхүүн, хиймэл амтлагч ашигладаггүй. Өдөр бүр
              шинэ мах, хүнсний ногоо, амин дэмээр баялаг 3 удаагийн хоолыг
              хүүхэд бүрийн харшлын бүртгэлд нийцүүлэн бэлтгэдэг.
            </p>
          </div>
        </div>
      </section>

      {/* Educator Portraits */}
      <section className="border-t border-stone-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 sm:text-3xl">
                Манай багш хамт олон
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Мэргэжлийн дипломтой, хүүхдийн анхны тусламжийн гэрчилгээтэй багш нар
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-stone-50/70 p-6 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${member.avatarGrad} text-lg font-bold text-white shadow-sm`}
                    >
                      {member.initials}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-stone-900">
                        {member.name}
                      </h3>
                      <p className="text-xs font-semibold text-emerald-800">
                        {member.role}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-stone-600 border border-stone-200">
                        {member.experience}
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-stone-600">
                    {member.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="w-full rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 px-6 py-3.5 text-center text-sm font-semibold text-white shadow-sm hover:from-emerald-800 hover:to-teal-800 sm:w-auto"
            >
              2026–2027 оны элсэлтэд бүртгүүлэх
            </Link>
            <BookTourButton className="w-full rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-center text-sm font-semibold text-stone-800 hover:bg-stone-50 sm:w-auto" />
          </div>
        </div>
      </section>
    </div>
  );
}
