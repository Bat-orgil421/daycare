'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { href: '/about', label: 'Бидний тухай' },
  { href: '/routine', label: 'Өдрийн дэглэм' },
  { href: '/faq', label: 'Түгээмэл асуулт' },
  { href: '/staff/dashboard', label: 'Багшийн самбар' },
];

export function SiteHeader() {
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const pathname = usePathname();
  const menuOpen = openForPath === pathname;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md transition-shadow duration-300">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5 sm:gap-3">
          <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-800 text-xs sm:text-sm font-bold text-amber-100 shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            БҮ
          </span>
          <div className="leading-tight">
            <span className="block text-sm sm:text-base font-bold tracking-tight text-stone-900">
              Бяцхан Үүр
            </span>
            <span className="block text-[11px] sm:text-xs font-medium text-emerald-700">
              Гэр Бүлийн Цэцэрлэг
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Үндсэн цэс" className="hidden items-center gap-1.5 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-300 ease-out ${
                  active
                    ? 'bg-emerald-50 text-emerald-900 font-semibold shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100/80 hover:text-emerald-900'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-1 left-3.5 right-3.5 h-0.5 rounded-full bg-emerald-600 transition-all duration-300 ${
                    active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/sign-in"
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition-all duration-200 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
          >
            Эцэг эх нэвтрэх
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-800 hover:to-teal-800 hover:shadow"
          >
            Бүртгүүлэх
          </Link>
        </div>

        {/* Animated Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
          aria-expanded={menuOpen}
          aria-label="Цэс нээх"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition-colors duration-200 hover:bg-stone-50 md:hidden"
        >
          <div className="flex h-4 w-5 flex-col items-center justify-between">
            <span
              className={`block h-0.5 w-5 rounded-full bg-stone-800 transition-all duration-300 ease-in-out ${
                menuOpen ? 'translate-y-[7px] rotate-45' : ''
              }`}
            />
            <span
              className={`block h-0.5 w-5 rounded-full bg-stone-800 transition-all duration-200 ease-in-out ${
                menuOpen ? 'scale-x-0 opacity-0' : 'opacity-100'
              }`}
            />
            <span
              className={`block h-0.5 w-5 rounded-full bg-stone-800 transition-all duration-300 ease-in-out ${
                menuOpen ? '-translate-y-[7px] -rotate-45' : ''
              }`}
            />
          </div>
        </button>
      </div>

      {/* Smooth Animated Mobile Drawer (CSS Grid row transition) */}
      <div
        className={`grid overflow-hidden transition-all duration-300 ease-out md:hidden ${
          menuOpen
            ? 'grid-rows-[1fr] border-t border-stone-200 opacity-100'
            : 'grid-rows-[0fr] border-t border-transparent opacity-0 pointer-events-none'
        }`}
      >
        <div className="min-h-0 bg-white/95 backdrop-blur-md">
          <nav
            aria-label="Гар утасны цэс"
            className={`flex flex-col gap-1.5 px-4 py-4 transition-transform duration-300 ease-out ${
              menuOpen ? 'translate-y-0' : '-translate-y-2'
            }`}
          >
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenForPath(null)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 ${
                    active
                      ? 'bg-emerald-50 font-semibold text-emerald-900'
                      : 'text-stone-700 hover:bg-stone-100 hover:text-emerald-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <hr className="my-2 border-stone-200" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href="/sign-in"
                onClick={() => setOpenForPath(null)}
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-center text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-100"
              >
                Эцэг эх нэвтрэх
              </Link>
              <Link
                href="/register"
                onClick={() => setOpenForPath(null)}
                className="rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm"
              >
                Бүртгүүлэх
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
