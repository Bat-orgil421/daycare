'use client';

import { useState } from 'react';

export function BookTourButton({
  className = '',
  label = 'Цэцэрлэг үзэх цаг захиалах',
}: {
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [childAge, setChildAge] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tours', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parentName, phone, preferredDate, childAge }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Алдаа гарлаа.');
      } else {
        setSuccess(true);
      }
    } catch {
      setError('Сүлжээний алдаа гарлаа.');
    } finally {
      setLoading(false);
    }
  }

  function resetAndClose() {
    setOpen(false);
    setSuccess(false);
    setError('');
    setParentName('');
    setPhone('');
    setPreferredDate('');
    setChildAge('');
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ||
          'rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-900 shadow-sm transition-colors hover:bg-emerald-50'
        }
      >
        {label}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-3 sm:p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-stone-200 bg-white p-5 shadow-2xl sm:p-7">
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Хаах"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              Танилцах аялал
            </span>
            <h3 className="mt-3 text-xl font-bold text-stone-900">
              Цэцэрлэгтэй биечлэн танилцах
            </h3>
            <p className="mt-1 text-sm text-stone-600">
              Манай анги танхим, гадна талбай, багш нартай танилцах цагаа захиалаарай.
            </p>

            {success ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <p className="text-base font-semibold text-emerald-900">
                  Таны цаг амжилттай бүртгэгдлээ!
                </p>
                <p className="mt-1.5 text-sm text-emerald-800">
                  Манай эрхлэгч {phone} дугаараар холбогдож баталгаажуулах болно.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-4 rounded-xl bg-emerald-800 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
                >
                  Хаах
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Эцэг эхийн нэр
                  </label>
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Ж.нь: Б. Болормаа"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Утасны дугаар
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9911-xxxx"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Хүүхдийн нас
                    </label>
                    <input
                      type="text"
                      required
                      value={childAge}
                      onChange={(e) => setChildAge(e.target.value)}
                      placeholder="Ж.нь: 2.5 нас"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Ирэх боломжтой өдөр
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-emerald-800 hover:to-teal-800 disabled:opacity-60"
                >
                  {loading ? 'Хадгалж байна...' : 'Цаг захиалах'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
