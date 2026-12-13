import type { Metadata } from 'next';
import Link from 'next/link';
import { BookTourButton } from '@/components/public/BookTourModal';
import { InteractiveRhythm } from '@/components/public/InteractiveRhythm';

export const metadata: Metadata = {
  title: {
    absolute: 'Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг | Little Nest Childcare',
  },
  description:
    '1.5–5 насны хүүхдүүдэд зориулсан бага бүлэг (нийт 16 хүүхэд), тогтсон дулаан дэглэм, өдрийн шинэ хоолтой гэр бүлийн хэв маягийн цэцэрлэг.',
};

const HIGHLIGHTS = [
  { label: 'Хүлээн авах нас', value: '1.5 – 5 нас', color: 'text-emerald-800' },
  { label: 'Ажиллах цаг', value: 'Да–Ба, 08:00–18:00', color: 'text-amber-800' },
  { label: 'Бага бүлэг', value: 'Нийт 16 хүүхэд (4–7 / анги)', color: 'text-teal-800' },
  { label: 'Элсэлтийн жил', value: '2026–2027 Нээлттэй', color: 'text-rose-700' },
];

const CLASSROOMS = [
  {
    name: 'Бяцхан Дэгдээхэй',
    age: '1.5 – 2.5 нас',
    ratio: 'Багш : Хүүхэд = 1 : 4',
    badgeColor: 'bg-amber-100 text-amber-900',
    borderColor: 'border-amber-200/80',
    bgGlow: 'from-amber-50/80 to-white',
    description:
      'Анх удаа цэцэрлэгт орж буй бяцхан үрсэд зориулсан зөөлөн дасан зохицох, мэдрэхүйн болон хэл ярианы хөгжлийн анги.',
  },
  {
    name: 'Сониуч Баавгай',
    age: '2.5 – 3.5 нас',
    ratio: 'Багш : Хүүхэд = 1 : 5',
    badgeColor: 'bg-emerald-100 text-emerald-900',
    borderColor: 'border-emerald-200/80',
    bgGlow: 'from-emerald-50/80 to-white',
    description:
      'Бие даах чадвар, үе тэнгийнхэнтэйгээ харилцах, бүтээлч урлан болон хөдөлгөөнт тоглоомд суралцах дунд бүлэг.',
  },
  {
    name: 'Ухаалаг Шар Шувуу',
    age: '3.5 – 5 нас',
    ratio: 'Багш : Хүүхэд = 1 : 7',
    badgeColor: 'bg-sky-100 text-sky-900',
    borderColor: 'border-sky-200/80',
    bgGlow: 'from-sky-50/80 to-white',
    description:
      'Сургуульд бэлтгэх, логик сэтгэлгээ, эрт уншлага, байгалийн туршилт ба багаар ажиллах ахлах бүлэг.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Хүү маань өглөө бүр баярлаад гүйдэг болсон. Багш нар нь хүүхэд бүрийн онцлогийг маш сайн мэддэг нь үнэхээр сэтгэл амар санагддаг.',
    author: 'Г. Анужин',
    role: '3 настай хүүгийн ээж',
  },
  {
    quote:
      'Шинэ хоол, цэвэрхэн орчин, мөн эцэг эхийн порталаар өргөдөл болон хүүхэд авах хүмүүсийн бүртгэлийг харах нь маш эмх цэгцтэй.',
    author: 'Д. Тэмүүлэн',
    role: '4 настай охины аав',
  },
  {
    quote:
      'Олон хүүхэдтэй шуугиантай газраас илүү яг л гэр шиг дулаахан уур амьсгалтай цэцэрлэг хайж байсан маань яг энд байсан.',
    author: 'Б. Наранцэцэг',
    role: '2 настай охины ээж',
  },
];

const REGISTRATION_STEPS = [
  {
    step: '01',
    title: 'Онлайн бүртгэл ба өргөдөл',
    description:
      '2026–2027 оны хичээлийн жилийн элсэлтийн өргөдлийг онлайнаар бөглөж, эцэг эхийн портал эрхээ үүсгээрэй.',
  },
  {
    step: '02',
    title: 'Эрхлэгчийн хяналт ба уулзалт',
    description:
      'Манай эрхлэгч ангийн дүүргэлтийг нягталж, танай гэр бүлтэй холбогдон цэцэрлэг үзэх цагийг товлоно.',
  },
  {
    step: '03',
    title: 'Баталгаажуулалт ба Портал эрх',
    description:
      'Өргөдөл батлагдсанаар таны порталд элсэлтийн төлөв, хүүхэд авах итгэмжлэгдсэн хүмүүс болон мэдэгдэл нээгдэнэ.',
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200/70 bg-gradient-to-br from-amber-50 via-orange-50/40 to-emerald-50/60">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-16 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              2026–2027 оны элсэлт нээлттэй байна
            </span>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-stone-900 sm:mt-5 sm:text-5xl sm:leading-[1.14]">
              Хүүхдийн тань бага насыг{' '}
              <span className="bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-transparent">
                дулаан, тайван
              </span>{' '}
              орчинд хөгжүүлнэ.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:mt-5 sm:text-lg">
              &ldquo;Бяцхан Үүр&rdquo; нь цөөн хүүхэдтэй бага бүлэг, яаруу
              сандруу бус тогтсон өдрийн хэмнэл, эцэг эхтэйгээ ил тод харилцах
              итгэлцэл дээр суурилсан гэр бүлийн цэцэрлэг юм.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                href="/register"
                className="w-full rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 px-6 py-3.5 text-center text-sm font-semibold text-white shadow-md transition-all hover:from-emerald-800 hover:to-teal-800 hover:shadow-lg sm:w-auto"
              >
                Элсэлтийн өргөдөл гаргах
              </Link>
              <BookTourButton className="w-full rounded-xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-center text-sm font-semibold text-amber-950 shadow-sm transition-colors hover:bg-amber-100 sm:w-auto" />
            </div>

            <p className="mt-4 text-xs text-stone-500">
              Аль хэдийн бүртгүүлсэн үү?{' '}
              <Link
                href="/sign-in"
                className="font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
              >
                Эцэг эхийн портал руу нэвтрэх
              </Link>{' '}
              болон өргөдлийн төлөвөө шалгаарай.
            </p>
          </div>

          {/* Right-hand visual card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-stone-200/90 bg-white/95 p-6 shadow-xl sm:p-7">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Цэцэрлэгийн товч мэдээлэл
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-stone-900">
                    2026–2027 Хичээлийн жил
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                  Гэр бүлийн орчин
                </span>
              </div>

              <div className="mt-5 space-y-3.5">
                <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                  <p className="text-sm font-bold text-amber-950">
                    Хоёр эцэг эхийн аюулгүй хандалт
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
                    Аав ээж хоёулаа хүүхдийнхээ мэдээлэл, зарлал, өргөдлийн
                    явцыг порталаар шууд хянах боломжтой.
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200/70 bg-stone-50 p-4">
                  <p className="text-sm font-bold text-stone-900">
                    Баталгаажсан авах хүний жагсаалт
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    Эцэг эхчүүд хүүхдээ авах итгэмжлэгдсэн эмээ өвөө, асран
                    хамгаалагчдын жагсаалтыг бүртгүүлнэ.
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 p-4">
                  <p className="text-sm font-bold text-emerald-950">
                    Шинэ хоол ба 100% хяналт
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">
                    Өдрийн 3 удаагийн халуун, эрүүл хоол болон харшлын
                    нарийн бүртгэл хөтөлдөг.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* At-a-glance facts */}
      <section className="border-b border-stone-200/70 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-stone-200 sm:grid-cols-4 sm:divide-y-0">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="px-4 py-6 sm:px-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                {item.label}
              </p>
              <p className={`mt-1.5 text-sm font-bold sm:text-base ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Classrooms & Age Groups */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
              Насны ангилал
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Хүүхэд бүрийн насанд тохирсон анги бүлэг
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
              Хүүхэд бүр өөрийн үе тэнгийнхэнтэйгээ хамт, мэргэжлийн багш нарын
              хайр халамж дор хөгждөг.
            </p>
          </div>
          <Link
            href="/about"
            className="text-sm font-semibold text-emerald-800 hover:text-emerald-950"
          >
            Багш нартай танилцах &rarr;
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {CLASSROOMS.map((room) => (
            <div
              key={room.name}
              className={`flex flex-col justify-between rounded-3xl border ${room.borderColor} bg-gradient-to-b ${room.bgGlow} p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${room.badgeColor}`}>
                    {room.age}
                  </span>
                  <span className="text-xs font-medium text-stone-500">
                    {room.ratio}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-stone-900">
                  {room.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {room.description}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-stone-200/60">
                <Link
                  href="/register"
                  className="text-xs font-bold text-emerald-800 hover:text-emerald-950"
                >
                  Энэ ангид бүртгүүлэх &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Daily Rhythm Preview */}
      <InteractiveRhythm />

      {/* Parent Testimonials */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-900">
            Эцэг эхчүүдийн сэтгэгдэл
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Гэр бүлүүдийн итгэлийг даасан хамт олон
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.author}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex gap-1 text-amber-400 text-sm">
                  ★★★★★
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-700">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-5 border-t border-stone-100 pt-3">
                <p className="text-sm font-bold text-stone-900">{t.author}</p>
                <p className="text-xs text-stone-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How Registration Works */}
      <section className="border-t border-stone-200/70 bg-stone-100/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Элсэлтийн үйл явц хэрхэн явагддаг вэ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              Анги бүрийн багтаамжийг тэнцвэртэй байлгаж, гэр бүл бүрийн
              мэдээллийн нууцлалыг хамгаалах үүднээс өргөдөл бүрийг нягтлан
              хянадаг.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {REGISTRATION_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
              >
                <span className="inline-block rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">
                  Алхам {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 px-6 py-10 text-white shadow-xl sm:px-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight">
              2026–2027 оны элсэлтэд бүртгүүлэхэд бэлэн үү?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100">
              Хэдхэн минутын дотор онлайнаар өргөдлөө илгээх эсвэл хоол,
              амралтын цаг, төлбөрийн талаарх түгээмэл асуултуудыг уншаарай.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link
              href="/faq"
              className="w-full rounded-xl border border-emerald-600 bg-emerald-800/40 px-5 py-3 text-center text-sm font-medium text-emerald-50 transition-colors hover:bg-emerald-800 sm:w-auto"
            >
              Түгээмэл асуулт
            </Link>
            <Link
              href="/register"
              className="w-full rounded-xl bg-amber-300 px-6 py-3 text-center text-sm font-bold text-stone-900 shadow-sm transition-colors hover:bg-amber-200 sm:w-auto"
            >
              Өргөдөл эхлүүлэх
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
