import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Түгээмэл асуултууд',
  description:
    'Бяцхан Үүр цэцэрлэгийн элсэлт, хоол тэжээл, харшил, аюулгүй байдал болон төлбөр цагийн хуваарийн талаарх түгээмэл асуулт, хариултууд.',
};

export default function FaqLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
