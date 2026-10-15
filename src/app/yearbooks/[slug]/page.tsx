import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Database, Images, ShieldCheck, School } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { YearbookReader } from '@/features/yearbooks/YearbookReader';
import {
  getPublishedYearbooksForMember,
  getPublishedYearbookBySlugForMember,
} from '@/lib/yearbook-management';
import { getMemberSession } from '@/lib/member-auth';
import { buildSeoMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

type YearbookDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: YearbookDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const member = await getMemberSession();
  const yearbook = member ? await getPublishedYearbookBySlugForMember(slug, member) : null;

  if (!yearbook) {
    return {
      title: 'Buku Tidak Ditemukan | Satukelas Projects',
      robots: { index: false, follow: false },
    };
  }

  return buildSeoMetadata({
    seo: {
      seo_keywords: `buku tahunan digital, ${yearbook.title}, ${yearbook.schoolName}`,
      seo_no_index: true,
    },
    fallback: {
      title: `${yearbook.title} — Buku Tahunan ${yearbook.schoolName} | Satukelas Projects`,
      description: yearbook.description,
    },
    siteUrl: SITE_URL,
    pathname: `/yearbooks/${yearbook.slug}`,
  });
}

export default async function YearbookDetailPage({ params }: YearbookDetailPageProps) {
  const { slug } = await params;
  const member = await getMemberSession();

  if (!member) {
    redirect(`/yearbooks/login?next=/yearbooks/${slug}`);
  }

  const yearbook = await getPublishedYearbookBySlugForMember(slug, member);
  if (!yearbook) notFound();

  const schoolYearbooks = await getPublishedYearbooksForMember(member);
  const currentIndex = schoolYearbooks.findIndex((item) => item.slug === yearbook.slug);
  const nextYearbook =
    schoolYearbooks.length > 1 && currentIndex !== -1
      ? schoolYearbooks[(currentIndex + 1) % schoolYearbooks.length]
      : null;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/yearbooks" className="inline-flex min-h-11 items-center gap-2 text-sm font-black hover:text-[#4150B1]">
              <ArrowLeft className="size-5" aria-hidden="true" /> Kembali ke katalog {member.schoolName}
            </Link>
            <div className="flex items-center gap-2 text-xs font-bold text-neutral-600">
              <School className="size-4 text-[#4150B1]" aria-hidden="true" />
              <span>Akses terverifikasi: {member.name}</span>
            </div>
          </div>

          <div className="mt-5 grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 p-6 sm:p-10 lg:p-12">
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="border-2 border-black bg-[#F6BF75] px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em]">Buku Terverifikasi</span>
                <span className="border-2 border-black bg-white px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em]">{yearbook.edition}</span>
              </div>
              <p className="text-sm font-black">{yearbook.schoolName} / {yearbook.cohort}</p>
              <h1 className="mt-4 max-w-5xl text-5xl font-black leading-[0.88] tracking-[-0.07em] sm:text-7xl lg:text-8xl">{yearbook.title}</h1>
              <p className="mt-7 max-w-2xl text-base font-semibold leading-7 text-neutral-700">{yearbook.description}</p>
            </div>
            <div className="flex flex-col justify-between gap-8 border-t-2 border-black p-6 sm:p-8 lg:border-l-2 lg:border-t-0" style={{ backgroundColor: yearbook.accent }}>
              <BookOpen className="size-10" aria-hidden="true" />
              <div>
                <p className="text-xs font-black uppercase tracking-[0.15em]">Cara membaca</p>
                <p className="mt-2 text-sm font-bold leading-6">Balik sudut halaman, swipe, tekan panah kiri/kanan, atau gunakan kontrol di bawah buku.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8">
          <YearbookReader yearbook={yearbook} />
        </div>

        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="prototype-notes-heading">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="text-xs font-black uppercase tracking-[0.18em]">Keamanan & Akses / 01</p>
              <h2 id="prototype-notes-heading" className="mt-3 max-w-3xl text-3xl font-black tracking-[-0.045em] sm:text-5xl">Arsip Digital Terproteksi Sekolah.</h2>
              <p className="mt-5 max-w-3xl text-sm font-semibold leading-7 text-neutral-700">
                Buku digital ini hanya dapat diakses oleh siswa dan staf terdaftar dari {member.schoolName}. Sesi Anda terotentikasi secara aman, dan seluruh data dibatasi pada lingkup sekolah Anda.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <Note icon={<Images className="size-5" aria-hidden="true" />} title="Responsif & Flip" body="Flipbook interaktif cover-to-cover dengan spread di desktop dan single-page di mobile." />
                <Note icon={<Database className="size-5" aria-hidden="true" />} title="Isolasi Sekolah" body="Hak akses dibatasi per sekolah di tingkat server dan query database." />
                <Note icon={<ShieldCheck className="size-5" aria-hidden="true" />} title="Data Aman" body="Pencegahan akses tak berizin dengan respons seragam demi perlindungan privasi." />
              </div>
            </div>
            <aside className="flex flex-col justify-between gap-10 border-t-2 border-black bg-[#F6BF75] p-6 sm:p-8 lg:border-l-2 lg:border-t-0">
              {nextYearbook && nextYearbook.slug !== yearbook.slug ? (
                <>
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em]">Buku Sekolah Lainnya</p>
                    <h2 className="mt-3 text-3xl font-black leading-none tracking-[-0.04em]">{nextYearbook.title}</h2>
                    <p className="mt-3 text-sm font-semibold leading-6">Edisi {nextYearbook.edition} ({nextYearbook.year}).</p>
                  </div>
                  <Link href={`/yearbooks/${nextYearbook.slug}`} className="inline-flex min-h-12 items-center justify-between gap-3 border-t-2 border-black pt-4 text-sm font-black hover:text-[#4150B1]">
                    Buka buku ini <ArrowRight className="size-5" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em]">Katalog Sekolah</p>
                    <h2 className="mt-3 text-3xl font-black leading-none tracking-[-0.04em]">{member.schoolName}</h2>
                    <p className="mt-3 text-sm font-semibold leading-6">Lihat seluruh buku tahunan yang tersedia untuk sekolah Anda.</p>
                  </div>
                  <Link href="/yearbooks" className="inline-flex min-h-12 items-center justify-between gap-3 border-t-2 border-black pt-4 text-sm font-black hover:text-[#4150B1]">
                    Kembali ke katalog <ArrowRight className="size-5" aria-hidden="true" />
                  </Link>
                </>
              )}
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Note({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="border-t-2 border-black pt-4">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="font-black">{title}</h3>
      </div>
      <p className="mt-2 text-sm font-medium leading-6 text-neutral-700">{body}</p>
    </div>
  );
}
