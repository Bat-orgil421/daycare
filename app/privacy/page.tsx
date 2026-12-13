import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Нууцлалын бодлого',
  description:
    'Бяцхан Үүр гэр бүлийн цэцэрлэгийн эцэг эх, хүүхдийн хувийн мэдээллийг цуглуулах, ашиглах, хадгалах болон хамгаалах нууцлалын бодлого.',
};

const SECTIONS = [
  {
    title: '1. Бид ямар мэдээлэл цуглуулдаг вэ?',
    items: [
      'Эцэг эх, асран хамгаалагчийн овог нэр, и-мэйл хаяг, утасны дугаар.',
      'Хүүхдийн нэр, нас, сонгосон анги болон цагийн хуваарь.',
      'Хүүхдийн эрүүл мэнд, хүнсний харшил, хооллолтын онцлог болон хүүхэд авах зөвшөөрөлтэй хүний мэдээлэл.',
      'Цэцэрлэгтэй танилцах аялал захиалгын огноо, холбоо барих мэдээлэл болон нэвтрэх сешний техникийн cookie.',
    ],
  },
  {
    title: '2. Мэдээллийг ямар зорилгоор ашиглах вэ?',
    items: [
      'Элсэлтийн өргөдөл болон танилцах аяллын хүсэлтийг хянах, хариу мэдэгдэх.',
      'Хүүхдийн өдөр тутмын аюулгүй байдал, хоолны харшлын хяналтыг хангах.',
      'Эцэг эхийн портал руу нэвтрэх, и-мэйл хаяг баталгаажуулах болон нууц үг сэргээх үйлчилгээ үзүүлэх.',
      'Үйлчилгээний чанар, системийн аюулгүй байдлыг сайжруулах.',
    ],
  },
  {
    title: '3. Мэдээллийн аюулгүй байдал ба хадгалалт',
    items: [
      'Нууц үгийг нэг чиглэлт криптограф (bcrypt) ашиглан шифрлэж хадгалдаг.',
      'Нэвтрэх эрх болон хувийн мэдээлэлд зөвхөн эрх бүхий цэцэрлэгийн удирдлага, багш нар хандах эрхтэй.',
      'Бид таны хувийн мэдээллийг гуравдагч этгээдэд худалдах, арилжих эсвэл хуульд зааснаас бусад тохиолдолд задруулахгүй.',
    ],
  },
  {
    title: '4. Cookie ба Статистик',
    items: [
      'Системийн үндсэн ажиллагаа (нэвтрэлт, аюулгүй байдал)-нд шаардлагатай сешн cookie ашигладаг.',
      'Хэрэв вэбсайтын хандалтын статистик (Google Analytics) идэвхтэй бол хувь хүнийг шууд таних бус, нийтлэг хандалтын мэдээллийг л бүртгэнэ.',
    ],
  },
  {
    title: '5. Таны эрх ба Холбоо барих',
    items: [
      'Та өөрийн болон хүүхдийнхээ бүртгэлтэй мэдээллийг шалгах, шинэчлэх эсвэл устгуулах хүсэлт гаргах эрхтэй.',
      'Нууцлалтай холбоотой асуулт байвал hello@littlenest.mn хаягаар болон +976 7700 2026 утсаар холбогдоно уу.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-stone-50 py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-10">
          <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
            Хууль эрх зүй ба Мэдээллийн аюулгүй байдал
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Нууцлалын бодлого
          </h1>
          <p className="mt-3 text-sm text-stone-500">
            Сүүлд шинэчилсэн: 2026 он · Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг
          </p>

          <p className="mt-6 text-sm leading-relaxed text-stone-600 sm:text-base">
            Бяцхан Үүр Гэр Бүлийн Цэцэрлэг нь эцэг эх, асран хамгаалагч болон хүүхдийн хувийн
            мэдээллийн нууцлал, аюулгүй байдлыг нэн тэргүүнд тавьж, Монгол Улсын Хувь хүний
            мэдээлэл хамгаалах тухай хуулийн зарчимд нийцүүлэн ажилладаг.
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
              href="/terms"
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Үйлчилгээний нөхцөлтэй танилцах →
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
