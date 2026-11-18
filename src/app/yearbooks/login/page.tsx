import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { LockKeyhole, Sparkles, BookOpen, ShieldCheck } from 'lucide-react';
import { getMemberSession } from '@/lib/member-auth';
import { getSafeYearbookRedirect } from '@/lib/auth-redirect';
import { getVisibleDemoAccounts } from '@/lib/member-demo-accounts';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { MemberLoginForm } from './MemberLoginForm';

// Bergantung pada sesi member (cookie); render per permintaan.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Login Anggota Buku Tahunan | Satukelas Projects',
  description: 'Portal privat buku tahunan digital khusus siswa dan anggota terdaftar sekolah.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function MemberLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = getSafeYearbookRedirect(params.next);

  const session = await getMemberSession();
  if (session) {
    redirect(next);
  }

  return (
    <main className="min-h-screen bg-[#F8F6EF] p-4 text-black sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl border-2 border-black bg-white sm:min-h-[calc(100vh-3rem)] lg:min-h-0 lg:grid-cols-[minmax(0,1.15fr)_28rem]">
        {/* Left Branding & Narrative Panel */}
        <section className="flex flex-col justify-between overflow-hidden bg-[#FD5392] p-5 sm:p-6 lg:p-8 lg:pb-0">
          {/* Top Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-[3px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-black"
            >
              <div className="flex h-11 items-center justify-center rounded-[3px] border-2 border-black bg-white px-3 py-1 shadow-[2px_2px_0px_0px_#000]">
                <Image
                  src="/brand/satukelas-logo-tight.png"
                  alt="Satukelas Projects"
                  width={120}
                  height={36}
                  unoptimized
                  className="h-7 w-auto object-contain"
                />
              </div>
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-[3px] border-2 border-black bg-[#F6BF75] px-3 py-1.5 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_#000]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>Portal Angkatan</span>
            </span>
          </div>

          {/* Middle Main Narrative */}
          <div className="my-4 space-y-2.5 sm:my-5">
            <span className="inline-block rounded-[3px] border-2 border-black bg-white px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_#000]">
              Akses Terproteksi Siswa & Sekolah
            </span>
            <h1 className="text-2xl font-black leading-[1.08] tracking-tight sm:text-3xl lg:text-[2.25rem]">
              Buka kenangan angkatan sekolah Anda.
            </h1>
            <p className="max-w-xl text-xs sm:text-sm font-semibold leading-relaxed text-black/90">
              Setiap buku tahunan disimpan eksklusif dan terisolasi per sekolah. Masuk menggunakan akun terdaftar untuk membuka lembaran arsip digital angkatan Anda.
            </p>
          </div>

          {/* Bottom Area: Feature Badges & Grounded Character (Shown on tablet & desktop) */}
          <div className="hidden sm:grid items-end gap-5 sm:grid-cols-[minmax(0,1fr)_11.5rem]">
            <div className="space-y-2 pb-5 sm:pb-6 lg:pb-8">
              <div className="flex items-center gap-2.5 rounded-[3px] border-2 border-black bg-white px-3 py-1.5 text-xs font-black shadow-[2px_2px_0px_#000]">
                <ShieldCheck className="size-4 shrink-0 text-[#FD5392]" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-black">Akses Eksklusif & Terisolasi</span>
                  <span className="text-[10px] font-semibold text-neutral-600">Khusus siswa & sekolah terdaftar</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-[3px] border-2 border-black bg-white px-3 py-1.5 text-xs font-black shadow-[2px_2px_0px_#000]">
                <BookOpen className="size-4 shrink-0 text-[#4150B1]" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-black">Flipbook Lembaran Interaktif</span>
                  <span className="text-[10px] font-semibold text-neutral-600">Buka buku lembaran nyata</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-[3px] border-2 border-black bg-white px-3 py-1.5 text-xs font-black shadow-[2px_2px_0px_#000]">
                <Sparkles className="size-4 shrink-0 text-[#8766AC]" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-black">Responsif Multi-Perangkat</span>
                  <span className="text-[10px] font-semibold text-neutral-600">Nyaman di HP, tablet, & laptop</span>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-center">
              <CharacterPerson variant="reader" className="h-auto w-full max-w-[11rem] translate-y-[2px]" />
            </div>
          </div>
        </section>

        {/* Right Authentication Form Panel */}
        <section className="flex flex-col justify-center border-t-2 border-black p-5 sm:p-6 lg:border-l-2 lg:border-t-0 lg:p-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-[3px] border-2 border-black bg-[#4150B1] text-white shadow-[2px_2px_0px_#000]">
              <LockKeyhole aria-hidden="true" className="size-5" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-xl font-black text-black sm:text-2xl">Login Anggota</h2>
              <p className="text-xs font-bold text-neutral-600">Autentikasi Terpadu Siswa & Sekolah</p>
            </div>
          </div>

          <p className="mt-3 text-xs font-medium leading-relaxed text-neutral-700">
            Gunakan akun email yang telah didaftarkan untuk sekolah Anda. Pengguna belum terdaftar tidak dapat melihat isi buku tahunan.
          </p>

          <div className="mt-5">
            <MemberLoginForm next={next} demoAccounts={getVisibleDemoAccounts()} />
          </div>

          <Link
            href="/"
            className="mt-4 inline-flex min-h-11 items-center justify-center text-xs font-bold text-black underline decoration-2 underline-offset-4 hover:text-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
          >
            ← Kembali ke website publik
          </Link>
        </section>
      </div>
    </main>
  );
}
