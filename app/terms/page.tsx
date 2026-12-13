import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Үйлчилгээний нөхцөл',
  description:
    'Бяцхан Үүр гэр бүлийн цэцэрлэгийн вэбсайт, эцэг эхийн портал болон элсэлтийн онлайн бүртгэлийн үйлчилгээний нөхцөл.',
};

const SECTIONS = [
  {
    title: '1. Ерөнхий заалт',
    items: [
      'Энэхүү вэбсайт болон эцэг эхийн порталыг ашигласнаар та доорх үйлчилгээний нөхцөлийг зөвшөөрсөнд тооцогдоно.',
      'Вэбсайт нь Бяцхан Үүр Гэр Бүлийн Цэцэрлэгийн үйл ажиллагаатай танилцах, аялал захиалах болон элсэлтийн өргөдөл гаргах зориулалттай.',
    ],
  },
  {
    title: '2. Элсэлтийн бүртгэл ба Ангийн багтаамж',
    items: [
      'Онлайн элсэлтийн өргөдөл илгээснээр хүүхэд шууд элсэлтэд баталгаажихгүй бөгөөд ангийн сул орон тооноос (нийт 16 хүүхэд: Бага 4, Дунд 5, Том 7) хамаарна.',
      'Өргөдлийг цэцэрлэгийн удирдлага хянаж, баталгаажуулсны дараа эцэг эхтэй холбогдож гэрээ байгуулна.',
      'Элсэлтийн маягтад оруулсан хүүхдийн нас, харшил болон холбоо барих мэдээлэл үнэн зөв байх үүргийг эцэг эх хариуцна.',
    ],
  },
  {
    title: '3. Хэрэглэгчийн бүртгэл ба Аюулгүй байдал',
    items: [
      'Эцэг эх нь өөрийн и-мэйл хаягийг баталгаажуулж, нууц үгээ бусдад дамжуулахгүйгээр хамгаалах үүрэгтэй.',
      'Хуурамч мэдээлэл оруулах, системд зөвшөөрөлгүй хандах оролдлого гаргахыг хориглоно.',
    ],
  },
  {
    title: '4. Оюуны өмч ба Өөрчлөлт',
    items: [
      'Вэбсайтын бичвэр, хөтөлбөрийн агуулга, лого болон загвар нь Бяцхан Үүр цэцэрлэгийн өмч болно.',
      'Цэцэрлэг нь шаардлагатай тохиолдолд үйлчилгээний нөхцөлийг шинэчлэх эрхтэй бөгөөд шинэчилсэн огноог энэ хуудсанд нийтэлнэ.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="bg-stone-50 py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-10">
          <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
            Хууль эрх зүй ба Журам
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Үйлчилгээний нөхцөл
          </h1>
          <p className="mt-3 text-sm text-stone-500">
            Сүүлд шинэчилсэн: 2026 он · Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг
          </p>

          <div className="mt-8 space-y-7">
            {SECTIONS.map((section) => (
              <section key={section.title} className="border-t border-stone-100 pt-6">
                <h2 className="text-lg font-bold text-stone-900">{section.title}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-6 text-sm">
            <Link
              href="/privacy"
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Нууцлалын бодлоготой танилцах →
            </Link>
            <Link
              href="/"
              className="rounded-xl bg-stone-100 px-4 py-2 font-medium text-stone-700 transition-colors hover:bg-stone-200"
            >
              Нүүр хуудас руу буцах
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
