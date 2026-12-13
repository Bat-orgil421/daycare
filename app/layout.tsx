import type { Metadata, Viewport } from "next";
import "./globals.css";
import PublicLayout from "@/components/public/PublicLayout";
import { GoogleAnalytics } from "@/components/public/GoogleAnalytics";
import { getSiteUrl } from "@/lib/site";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг | Little Nest Childcare",
    template: "%s | Бяцхан Үүр Цэцэрлэг",
  },
  description:
    "Бага бүлэг, тогтсон өдрийн дэглэм, эцэг эхийн нягт хамтын ажиллагаанд суурилсан дулаан уур амьсгалтай гэр бүлийн цэцэрлэг.",
  openGraph: {
    type: "website",
    locale: "mn_MN",
    siteName: "Бяцхан Үүр — Гэр Бүлийн Цэцэрлэг",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className="h-full antialiased">
      <body className="min-h-full flex flex-col overflow-x-hidden font-sans bg-stone-50 text-stone-900">
        <GoogleAnalytics />
        <PublicLayout>{children}</PublicLayout>
      </body>
    </html>
  );
}
