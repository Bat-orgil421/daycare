import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-stone-900 text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-xs font-bold text-amber-100">
              БҮ
            </span>
            <p className="text-base font-bold text-white">
              Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг
            </p>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-400">
            Бага бүлэг, тогтсон дулаан дэглэм, эцэг эхийн итгэлцэлтэй хамтын
            ажиллагаанд суурилсан гэр бүлийн хэв маягийн цэцэрлэг.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-stone-800 px-3 py-1 text-xs text-amber-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Даваа – Баасан: 08:00 – 18:00
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Цэцэрлэг</p>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li>
              <Link href="/about" className="text-stone-400 transition-colors hover:text-amber-200">
                Бидний тухай
              </Link>
            </li>
            <li>
              <Link href="/routine" className="text-stone-400 transition-colors hover:text-amber-200">
                Өдрийн дэглэм
              </Link>
            </li>
            <li>
              <Link href="/register" className="text-stone-400 transition-colors hover:text-amber-200">
                Элсэлтийн бүртгэл
              </Link>
            </li>
            <li>
              <Link href="/faq" className="text-stone-400 transition-colors hover:text-amber-200">
                Түгээмэл асуултууд
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Портал ба Холбоо барих</p>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li>
              <Link href="/sign-in" className="text-stone-400 transition-colors hover:text-amber-200">
                Эцэг эхийн портал
              </Link>
            </li>
            <li className="pt-2 text-stone-400">hello@littlenest.mn</li>
            <li className="text-stone-400">+976 7700 2026</li>
            <li className="text-xs text-stone-500">Хан-Уул дүүрэг, 15-р хороо, Улаанбаатар</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-stone-500 sm:flex-row sm:px-6">
          <p>
            &copy; 2026 Бяцхан Үүр Гэр Бүлийн Цэцэрлэг. Бүх эрх хуулиар хамгаалагдсан.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="text-stone-400 transition-colors hover:text-amber-200"
            >
              Нууцлалын бодлого
            </Link>
            <Link
              href="/terms"
              className="text-stone-400 transition-colors hover:text-amber-200"
            >
              Үйлчилгээний нөхцөл
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
