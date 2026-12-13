'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';

const STORAGE_KEY = 'littlenest_cookie_notice_v1';

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'dismissed';
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function CookieNotice() {
  const shouldShowFromStorage = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const [dismissed, setDismissed] = useState(false);

  function dismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, 'dismissed');
    } catch {
      // хадгалах боломжгүй үед алгасна
    }
  }

  if (dismissed || !shouldShowFromStorage) return null;

  return (
    <aside
      aria-label="Cookie мэдэгдэл"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:inset-x-auto sm:right-5 sm:left-auto sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">
          Энэхүү сайт нь нэвтрэлт болон аюулгүй байдалд шаардлагатай техникийн cookie ашигладаг.{' '}
          <Link
            href="/privacy"
            className="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
          >
            Нууцлалын бодлого
          </Link>
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="shrink-0 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 sm:text-sm"
        >
          Ойлголоо
        </button>
      </div>
    </aside>
  );
}
