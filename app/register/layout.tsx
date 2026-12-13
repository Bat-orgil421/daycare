import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Элсэлтийн бүртгэл',
  description:
    'Бяцхан Үүр гэр бүлийн цэцэрлэгийн 2026–2027 оны элсэлтийн онлайн өргөдөл бөглөх болон эцэг эхийн портал үүсгэх хуудас.',
};

export default function RegisterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
