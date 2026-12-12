'use client';

import { useState } from 'react';
import Link from 'next/link';

const PERIODS = [
  {
    id: 'morning',
    label: 'Өглөө (08:00 – 11:30)',
    badge: 'Идэвхтэй суралцах цаг',
    accent: 'bg-amber-100 text-amber-900',
    items: [
      {
        time: '08:00 – 09:15',
        title: 'Халуун угталт ба чөлөөт тоглоом',
        description:
          'Багштайгаа мэндчилж, тайван орчинд ширээний тоглоом, эвлүүлдэг тоглоомоор өглөөг эхлүүлнэ.',
      },
      {
        time: '09:15 – 10:15',
        title: 'Өглөөний тойрог ба амтат зууш',
        description:
          'Дуу шүлэг, улирлын сэдэвт яриа, мөн шинэ жимс, бүхэл үрийн өглөөний зууш.',
      },
      {
        time: '10:15 – 11:30',
        title: 'Гадаа тоглоом ба мэдрэхүйн хөгжил',
        description:
          'Цэвэр агаарт алхах, элсний тоглоом, байгальтай танилцах хөдөлгөөнт дасгал.',
      },
    ],
  },
  {
    id: 'midday',
    label: 'Өдөр (11:30 – 14:30)',
    badge: 'Хоол ба тайван амралт',
    accent: 'bg-emerald-100 text-emerald-900',
    items: [
      {
        time: '11:30 – 12:30',
        title: 'Гэрийн хэв маягийн халуун өдрийн хоол',
        description:
          'Өдөр бүр шинээр бэлтгэсэн шим тэжээлтэй халуун хоолыг хамтдаа ширээнд суун иднэ.',
      },
      {
        time: '12:30 – 13:00',
        title: 'Үлгэрийн цаг ба бэлтгэл',
        description:
          'Шүдээ угаах, зөөлөн аялгуу сонсож, багшийн уншсан үлгэрээр амралтад бэлдэнэ.',
      },
      {
        time: '13:00 – 14:30',
        title: 'Өдрийн нойр ба амралт',
        description:
          'Ариутгасан хувийн ор, бүдэг гэрэлтэй нам гүм өрөөнд тухтай унтаж амарна.',
      },
    ],
  },
  {
    id: 'afternoon',
    label: 'Орой (14:30 – 18:00)',
    badge: 'Бүтээлч урлан ба тарах цаг',
    accent: 'bg-sky-100 text-sky-900',
    items: [
      {
        time: '14:30 – 15:30',
        title: 'Сэрэлт ба үдээс хойших зууш',
        description:
          'Аажуу сэрж сунгалт хийн, бүлээн сүү, тараг, жигнэмэгээр эрч хүчээ сэлбэнэ.',
      },
      {
        time: '15:30 – 16:45',
        title: 'Урлан, зураг ба хөгжмийн цаг',
        description:
          'Хурууны будаг, баримлын шавар, хөгжмийн зэмсгээр бүтээлч сэтгэлгээг хөгжүүлнэ.',
      },
      {
        time: '16:45 – 18:00',
        title: 'Ном уншлага ба эцэг эхэд хүлээлгэн өгөх',
        description:
          'Баталгаажсан жагсаалтын дагуу эцэг эхэд нь өдрийн мэдээллийг өгч аюулгүй хүлээлгэн өгнө.',
      },
    ],
  },
];

export function InteractiveRhythm() {
  const [activeId, setActiveId] = useState('morning');
  const activePeriod = PERIODS.find((p) => p.id === activeId) ?? PERIODS[0];

  return (
    <section className="border-y border-stone-200/80 bg-gradient-to-b from-amber-50/60 via-orange-50/30 to-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              Цагийн хуваарь
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Тогтсон, тайван өдрийн хэмнэл
            </h2>
            <p className="mt-2 text-sm text-stone-600 sm:text-base">
              Дараа нь юу болохыг мэддэг байх нь бага насны хүүхдэд аюулгүй, итгэлтэй мэдрэмж төрүүлдэг.
            </p>
          </div>
          <Link
            href="/routine"
            className="text-sm font-semibold text-emerald-800 hover:text-emerald-950"
          >
            Бүтэн хуваарь үзэх &rarr;
          </Link>
        </div>

        {/* Interactive Tabs */}
        <div className="mt-7 grid grid-cols-1 gap-2 sm:mt-8 sm:flex sm:flex-wrap sm:gap-2.5">
          {PERIODS.map((period) => {
            const isActive = period.id === activeId;
            return (
              <button
                key={period.id}
                type="button"
                onClick={() => setActiveId(period.id)}
                className={`rounded-xl px-4 py-2.5 text-center text-xs font-semibold transition-all sm:text-sm ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                }`}
              >
                {period.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {activePeriod.items.map((block) => (
            <div
              key={block.time}
              className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-emerald-800">
                  {block.time}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${activePeriod.accent}`}>
                  {activePeriod.badge}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-stone-900">
                {block.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {block.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
