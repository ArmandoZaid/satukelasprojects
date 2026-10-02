import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Satukelas Projects | Buku Tahunan AR, Video Profile & Dokumentasi Sekolah",
  description: "Vendor kreatif spesialis Buku Tahunan Sekolah (AR), Video Profile Sinematik, Dokumentasi Wisuda, dan After Movie berbasis di Surabaya, melayani seluruh Indonesia.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-neutral-950 text-neutral-100">{children}</body>
    </html>
  );
}
