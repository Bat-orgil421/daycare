import type { Metadata, Viewport } from "next";
import "./globals.css";
import PublicLayout from "@/components/public/PublicLayout";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг | Little Nest Childcare",
  description:
    "Бага бүлэг, тогтсон өдрийн дэглэм, эцэг эхийн нягт хамтын ажиллагаанд суурилсан дулаан уур амьсгалтай гэр бүлийн цэцэрлэг.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className="h-full antialiased">
      <body className="min-h-full flex flex-col overflow-x-hidden font-sans bg-stone-50 text-stone-900">
        <PublicLayout>{children}</PublicLayout>
      </body>
    </html>
  );
}
