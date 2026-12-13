import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Эцэг эхийн портал — Нэвтрэх',
  description:
    'Бяцхан Үүр цэцэрлэгийн эцэг эх болон багшийн порталд нэвтрэх, элсэлтийн өргөдлийн явцаа шалгах хуудас.',
};

export default function SignInLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
