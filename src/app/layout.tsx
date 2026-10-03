import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Satukelas Projects | Buku Tahunan AR, Video Profile & Dokumentasi Sekolah",
  description: "Vendor kreatif untuk Buku Tahunan Sekolah dengan AR, Video Profile, Dokumentasi Wisuda, dan After Movie berbasis di Surabaya.",
  keywords: ["buku tahunan sekolah", "yearbook AR", "video profile sekolah", "after movie pensi", "wisuda surabaya", "satukelas projects"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-black">{children}</body>
    </html>
  );
}
