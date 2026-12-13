import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Өдрийн дэглэм ба Хоолны цэс",
  description:
    "08:00–18:00 цагийн хоорондох хүүхдийн насны онцлогт тохирсон өдрийн тогтсон дэглэм, тоглоом, амралт болон эрүүл хоолны цэс.",
};

const TIMELINE = [
  {
    time: "08:00 – 09:15",
    title: "Халуун угталт ба чөлөөт тоглоом",
    phase: "Өглөөний эхлэл",
    dotColor: "bg-amber-500",
    cardBorder: "border-l-amber-400",
    description:
      "Эцэг эхтэйгээ тайван салах ёс гүйцэтгэж, багштайгаа мэндчилэн эвлүүлдэг тоглоом, ном үзэж өглөөг эхлүүлнэ.",
  },
  {
    time: "09:15 – 10:15",
    title: "Өглөөний тойрог ба жимсний зууш",
    phase: "Сургалт ба Хоол",
    dotColor: "bg-emerald-500",
    cardBorder: "border-l-emerald-500",
    description:
      "Улирлын сэдэвт дуу шүлэг, харилцан ярианы дараа шинэ жимс, бүхэл үрийн өглөөний зууш иднэ.",
  },
  {
    time: "10:15 – 11:30",
    title: "Гадаа тоглоом ба байгалийн ажиглалт",
    phase: "Цэвэр агаар",
    dotColor: "bg-sky-500",
    cardBorder: "border-l-sky-500",
    description:
      "Цэцэрлэгийн аюулгүй талбайд элсний тоглоом, хөдөлгөөнт дасгал болон байгальтай танилцах аялал хийнэ.",
  },
  {
    time: "11:30 – 12:30",
    title: "Гэрийн хэв маягийн халуун өдрийн хоол",
    phase: "Үдийн хоол",
    dotColor: "bg-rose-500",
    cardBorder: "border-l-rose-500",
    description:
      "Гал тогоонд шинээр бэлтгэсэн 1, 2-р халуун хоолыг ширээнд хамтдаа суун бие дааж идэх дадалд суралцана.",
  },
  {
    time: "12:30 – 14:30",
    title: "Үлгэрийн цаг ба өдрийн нойр",
    phase: "Тайван амралт",
    dotColor: "bg-indigo-500",
    cardBorder: "border-l-indigo-500",
    description:
      "Бүдэг гэрэл, намуухан аялгуутай ариутгасан өрөөнд хувийн орон дээр тухтай унтаж амарна.",
  },
  {
    time: "14:30 – 16:30",
    title: "Үдээс хойших зууш ба бүтээлч урлан",
    phase: "Урлаг ба Хөгжил",
    dotColor: "bg-teal-500",
    cardBorder: "border-l-teal-500",
    description:
      "Тараг, боов, жимс идээд хурууны будаг, баримлын шавар, цаасан урлал болон хөгжмөөр хичээллэнэ.",
  },
  {
    time: "16:30 – 18:00",
    title: "Оройн уншлага ба тарах цаг",
    phase: "Эцэг эхэд хүлээлгэн өгөх",
    dotColor: "bg-stone-600",
    cardBorder: "border-l-stone-500",
    description:
      "Баталгаажсан авах хүний жагсаалтын дагуу эцэг эхэд нь хүүхдийн өдрийн сониныг хуваалцаж тарна.",
  },
];

const WEEKLY_MENU = [
  { day: "Даваа", lunch: "Үхрийн махтай ногоотой шөл, будаа", snack: "Алим, овъёосны жигнэмэг" },
  { day: "Мягмар", lunch: "Тахианы махтай нухаш, луувангийн салат", snack: "Шинэ тараг, гадил" },
  { day: "Лхагва", lunch: "Загасны котлет, гурвалжин будаа", snack: "Лийр, бүхэл үрийн талх" },
  { day: "Пүрэв", lunch: "Бөөрөнхий махтай шөл, мантуун бууз", snack: "Жүрж, сүүтэй каш" },
  { day: "Баасан", lunch: "Хүнсний ногоотой гуляш, жигнэсэн будаа", snack: "Аарцтай ааруул, жимсний шүүс" },
];

export default function RoutinePage() {
  return (
    <div className="bg-stone-50">
      {/* Sky & Sunlit Header */}
      <section className="border-b border-sky-200/70 bg-gradient-to-r from-sky-50 via-amber-50/50 to-emerald-50">
        <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3.5 py-1 text-xs font-semibold text-sky-900 shadow-xs">
            08:00 – 18:00 Цагийн хуваарь
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Хүүхдийн өдрийн хэмнэл ба Хоолны цэс
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
            Өглөөнөөс орой хүртэлх бүх үйл ажиллагаа хүүхдийн нас, бие
            организмын хэрэгцээнд нийцүүлэн тэнцвэртэй төлөвлөгдсөн.
          </p>
        </div>
      </section>

      {/* Vertical Connected Timeline */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
          Өдрийн цагийн дараалал
        </h2>
        <div className="relative mt-8 space-y-5 pl-6 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-0.5 before:bg-stone-300 sm:pl-8">
          {TIMELINE.map((item) => (
            <div key={item.time} className="relative">
              <span
                className={`absolute -left-[22px] top-6 h-3.5 w-3.5 rounded-full ring-4 ring-stone-50 ${item.dotColor} sm:-left-[29px]`}
              />
              <div
                className={`rounded-2xl border border-stone-200 border-l-4 ${item.cardBorder} bg-white p-5 shadow-xs transition-shadow hover:shadow-md`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-stone-900">
                    {item.time}
                  </span>
                  <span className="rounded-full bg-stone-100 px-3 py-0.5 text-xs font-semibold text-stone-700">
                    {item.phase}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Weekly Meal Plan */}
        <div className="mt-14 rounded-3xl border border-amber-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Жишиг цэс
              </span>
              <h2 className="mt-1 text-xl font-bold text-stone-900">
                Долоо хоногийн хоолны хуваарь
              </h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              Харшилтай хүүхдэд тусгай цэс
            </span>
          </div>

          <div className="mt-6 divide-y divide-stone-100">
            {WEEKLY_MENU.map((m) => (
              <div
                key={m.day}
                className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-12 sm:items-center"
              >
                <span className="font-bold text-emerald-800 sm:col-span-2">
                  {m.day}
                </span>
                <span className="text-sm text-stone-800 sm:col-span-6">
                  <strong className="text-xs text-stone-400">Үдийн хоол:</strong>{" "}
                  {m.lunch}
                </span>
                <span className="text-xs text-stone-600 sm:col-span-4">
                  <strong className="text-stone-400">Зууш:</strong> {m.snack}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="w-full rounded-xl border border-stone-300 bg-white px-5 py-3 text-center text-sm font-semibold text-stone-700 hover:bg-stone-100 sm:w-auto"
          >
            &larr; Нүүр хуудас
          </Link>
          <Link
            href="/register"
            className="w-full rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 px-6 py-3 text-center text-sm font-semibold text-white shadow-sm hover:from-emerald-800 hover:to-teal-800 sm:w-auto"
          >
            Бүртгүүлэх
          </Link>
        </div>
      </section>
    </div>
  );
}
