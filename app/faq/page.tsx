'use client';

import { useState } from "react";
import Link from "next/link";

const CATEGORIES = ["Бүгд", "Элсэлт", "Хоол & Эрүүл мэнд", "Аюулгүй байдал"] as const;

const FAQS = [
  {
    category: "Элсэлт",
    q: "Хэдээс хэдэн насны хүүхдийг бүртгэдэг вэ?",
    a: "Бид 1.5 наснаас 5 нас хүртэлх хүүхдүүдийг Бяцхан Дэгдээхэй (1.5–2.5), Сониуч Баавгай (2.5–3.5), Ухаалаг Шар Шувуу (3.5–5) гэсэн 3 ангид хуваан хүлээн авдаг.",
  },
  {
    category: "Элсэлт",
    q: "Бүртгэл баталгаажуулалт хэрхэн явагддаг вэ?",
    a: "Элсэлтийн өргөдөл гаргасны дараа манай эрхлэгч тантай 1–2 ажлын өдрийн дотор холбогдож ангийн сул орон тоог баталгаажуулна. Та эцэг эхийн порталаар өргөдлийн явцаа шууд харах боломжтой.",
  },
  {
    category: "Элсэлт",
    q: "Хагас өдрийн анги байдаг уу?",
    a: "Тийм ээ, өглөөний (08:00–13:00) болон үдийн (13:00–18:00) хагас өдрийн хуваариудаас сонгон бүртгүүлэх боломжтой.",
  },
  {
    category: "Хоол & Эрүүл мэнд",
    q: "Өдрийн хоол болон хүнсний харшил хэрхэн зохицуулдаг вэ?",
    a: "Өглөөний зууш, халуун өдрийн хоол, үдээс хойших зуушийг цэцэрлэгийн гал тогоонд шинээр бэлтгэдэг. Хүүхдийн харшлын мэдээллийг бүртгэлийн үед авч тусгай цэс гаргадаг.",
  },
  {
    category: "Хоол & Эрүүл мэнд",
    q: "Өдрийн унтлагын орчин ямар вэ?",
    a: "Хүүхэд бүр өөрийн нэртэй, өдөр бүр ариутгадаг ор, хөнжилтэй. Унтлагын өрөө нь агааржуулалт сайтай, намуухан тайван орчинтой.",
  },
  {
    category: "Аюулгүй байдал",
    q: "Нэг ангид хэдэн хүүхэд, хэдэн багш байдаг вэ?",
    a: "Бид бага бүлгийн стандартыг чанд баримталдаг бөгөөд нэг ангид дээд тал нь 12 хүүхэд, 2–3 мэргэжлийн багш ажилладаг.",
  },
  {
    category: "Аюулгүй байдал",
    q: "Хүүхдийг эцэг эхээс өөр хүн авч болох уу?",
    a: "Болно. Бүртгэлийн маягт болон эцэг эхийн портал дээр урьдчилан бүртгүүлсэн итгэмжлэгдсэн хүмүүс (эмээ, өвөө, ах эгч г.м) биеийн байцаалтаа шалгуулан авч болно.",
  },
];

export default function FaqPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("Бүгд");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visibleFaqs =
    selectedCategory === "Бүгд"
      ? FAQS
      : FAQS.filter((f) => f.category === selectedCategory);

  return (
    <div className="bg-stone-50">
      {/* Accent Header */}
      <section className="border-b border-rose-200/70 bg-gradient-to-br from-rose-50 via-amber-50/50 to-stone-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <span className="inline-flex items-center rounded-full bg-rose-100 px-3.5 py-1 text-xs font-semibold text-rose-900">
            Тусламж & Мэдээлэл
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Түгээмэл асуулт, хариулт
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-600 sm:text-base">
            Сэдвээр шүүж унших эсвэл асуулт дээр дарж дэлгэрэнгүй хариултыг харна уу.
          </p>
        </div>
      </section>

      {/* 2-Column Split Layout */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Sticky Sidebar */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-6">
              <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Ангилал сонгох
                </p>
                <div className="mt-3 flex flex-wrap gap-2 lg:flex-col">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat);
                          setOpenIndex(0);
                        }}
                        className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all duration-200 sm:text-sm ${
                          active
                            ? "bg-stone-900 text-white shadow-xs"
                            : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6">
                <h2 className="text-base font-bold text-stone-900">
                  Өөр асуулт байна уу?
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                  Манай эрхлэгчтэй <strong className="text-stone-900">+976 7700 2026</strong> утсаар
                  эсвэл <strong className="text-stone-900">hello@littlenest.mn</strong> хаягаар
                  холбогдоорой.
                </p>
                <Link
                  href="/register"
                  className="mt-4 inline-block w-full rounded-xl bg-emerald-800 py-2.5 text-center text-xs font-bold text-white hover:bg-emerald-900"
                >
                  Өргөдөл бөглөх
                </Link>
              </div>
            </div>
          </aside>

          {/* Right Smooth Animated Accordion */}
          <div className="space-y-3 lg:col-span-8">
            {visibleFaqs.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-200 ${
                    isOpen ? "border-emerald-300 shadow-sm" : "border-stone-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <div>
                      <span className="mb-1 inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold text-stone-600">
                        {item.category}
                      </span>
                      <span className="block text-sm font-bold text-stone-900 sm:text-base">
                        {item.q}
                      </span>
                    </div>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-transform duration-300 ${
                        isOpen
                          ? "rotate-45 bg-emerald-800 text-white"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      +
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="border-t border-stone-100 bg-stone-50/50 px-5 py-4 text-sm leading-relaxed text-stone-600 sm:px-6">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
