import Image from 'next/image';
import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#E8DBC3] bg-[#FAF1E0] text-[#2A1812]">
      {/* Full-fit background image with exact matching #FAF1E0 side fill */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/footer-column.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-contain object-left select-none"
        />
        <div className="absolute inset-0 bg-[#FAF1E0]/45" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-14 pb-10 sm:px-6">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          {/* Left: Brand, tagline, and social icons */}
          <div className="max-w-xs">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C43E21] text-xs font-bold tracking-tight text-[#FAF1E0] shadow-xs transition-transform duration-200 group-hover:scale-105">
                БҮ
              </span>
              <span className="text-lg font-bold tracking-tight text-[#2A1812]">
                Бяцхан Үүр
              </span>
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-[#4A332A]">
              Бага бүлэг, тогтсон дулаан дэглэм, эцэг эхийн итгэлцэлтэй хамтын
              ажиллагаанд суурилсан гэр бүлийн хэв маягийн цэцэрлэг.
            </p>

            {/* Social / Quick contact icon row */}
            <div className="mt-6 flex items-center gap-4 text-[#4A332A]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="transition-colors duration-200 hover:text-[#C43E21]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="transition-colors duration-200 hover:text-[#C43E21]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="mailto:hello@littlenest.mn"
                aria-label="Цахим шуудан"
                className="transition-colors duration-200 hover:text-[#C43E21]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>
              <a
                href="tel:+97677002026"
                aria-label="Утас"
                className="transition-colors duration-200 hover:text-[#C43E21]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Right: 3 link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-12 md:gap-14">
            <div>
              <p className="text-sm font-semibold text-[#2A1812]">Цэцэрлэг</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/about" className="text-[#4A332A] transition-colors hover:text-[#C43E21]">
                    Бидний тухай
                  </Link>
                </li>
                <li>
                  <Link href="/routine" className="text-[#4A332A] transition-colors hover:text-[#C43E21]">
                    Өдрийн дэглэм
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="text-[#4A332A] transition-colors hover:text-[#C43E21]">
                    Элсэлтийн бүртгэл
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-[#4A332A] transition-colors hover:text-[#C43E21]">
                    Түгээмэл асуултууд
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#2A1812]">Портал</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/sign-in" className="text-[#4A332A] transition-colors hover:text-[#C43E21]">
                    Эцэг эхийн портал
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-[#4A332A] transition-colors hover:text-[#C43E21]">
                    Нууцлалын бодлого
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-[#4A332A] transition-colors hover:text-[#C43E21]">
                    Үйлчилгээний нөхцөл
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-sm font-semibold text-[#2A1812]">Холбоо барих</p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#4A332A]">
                <li>
                  <a href="mailto:hello@littlenest.mn" className="transition-colors hover:text-[#C43E21]">
                    hello@littlenest.mn
                  </a>
                </li>
                <li>
                  <a href="tel:+97677002026" className="transition-colors hover:text-[#C43E21]">
                    +976 7700 2026
                  </a>
                </li>
                <li>Да–Ба: 08:00 – 18:00</li>
                <li className="text-xs leading-relaxed text-[#6E5649]">
                  Хан-Уул дүүрэг, 15-р хороо, Улаанбаатар
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom attribution & copyright row */}
        <div className="mt-16 flex flex-col items-start justify-between gap-2 border-t border-[#E8DBC3]/80 pt-6 text-xs text-[#6E5649] sm:flex-row sm:items-center">
          <p>Хайр халамжаар бүтээв · Бяцхан Үүр Гэр Бүлийн Цэцэрлэг</p>
          <p>&copy; 2026 Бяцхан Үүр. Бүх эрх хуулиар хамгаалагдсан.</p>
        </div>
      </div>
    </footer>
  );
}
