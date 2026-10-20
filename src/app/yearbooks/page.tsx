import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, BookOpen, Layers3, MousePointer2, LogOut, School, UserCheck } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { YearbookCover } from '@/features/yearbooks/YearbookCover';
import { getYearbookPageCount } from '@/features/yearbooks/yearbook-reader-model';
import { getPublishedYearbooksForMember } from '@/lib/yearbook-management';
import { getMemberSession } from '@/lib/member-auth';
import { logoutMemberAction } from '@/app/yearbooks/login/actions';
import { buildSeoMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_keywords: 'yearbook digital privat, buku tahunan sekolah, satukelas projects',
    seo_no_index: true,
  },
  fallback: {
    title: 'Buku Tahunan Digital Sekolah | Satukelas Projects',
    description: 'Akses privat buku tahunan digital khusus siswa dan anggota terdaftar sekolah.',
  },
  siteUrl: SITE_URL,
  pathname: '/yearbooks',
});

export default async function YearbooksPage() {
  const member = await getMemberSession();

  if (!member) {
    redirect('/yearbooks/login?next=/yearbooks');
  }

  const yearbooks = await getPublishedYearbooksForMember(member);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        {/* Member Session Banner */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-[3px] border-2 border-black bg-[#FFF9F1] p-4 shadow-[3px_3px_0px_#000]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-[3px] border-2 border-black bg-[#4150B1] text-white">
                <School className="size-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-black">{member.schoolName}</span>
                  <span className="rounded-[2px] border border-black bg-[#F6BF75] px-1.5 py-0.5 text-[10px] font-black uppercase">
                    Terverifikasi
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                  <UserCheck className="size-3.5" aria-hidden="true" />
                  <span>{member.name} ({member.email})</span>
                </div>
              </div>
            </div>

            <form action={logoutMemberAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-[3px] border-2 border-black bg-white px-3.5 py-1.5 text-xs font-black text-black shadow-[2px_2px_0px_#000] transition-colors hover:bg-[#F86F64]"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                <span>Keluar Akun</span>
              </button>
            </form>
          </div>

          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 p-6 sm:p-10 lg:p-12">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <p className="text-sm font-black">Portal Buku Tahunan Digital</p>
                <span className="border-2 border-black bg-[#FD5392] px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-black">
                  Khusus {member.schoolName}
                </span>
              </div>
              <h1 className="max-w-4xl text-4xl font-black leading-[0.96] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                Buka kenangan angkatan Anda.
              </h1>
            </div>
            <div className="flex flex-col justify-between gap-8 border-t-2 border-black bg-[#FD5392] p-6 sm:p-8 lg:border-l-2 lg:border-t-0">
              <BookOpen className="size-10 text-black" strokeWidth={2.2} aria-hidden="true" />
              <p className="max-w-sm text-base font-bold leading-7 text-black">
                Buku digital di bawah ini hanya tersedia untuk anggota sekolah Anda yang telah diberi akses. Pengguna di luar sekolah tidak memiliki akses ke arsip ini.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-7 max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Panduan membaca">
          <div className="grid border-2 border-black md:grid-cols-3">
            <Feature
              index="01"
              icon={<MousePointer2 className="size-5" aria-hidden="true" />}
              title="Akses Eksklusif"
              body={`Hanya siswa ${member.schoolName} yang terdaftar dapat membuka lembar demi lembar buku digital ini.`}
            />
            <Feature
              index="02"
              icon={<Layers3 className="size-5" aria-hidden="true" />}
              title="Balik Halaman"
              body="Gunakan swipe sentuh, navigasi keyboard, tombol samping, atau indeks halaman."
            />
            <Feature
              index="03"
              icon={<BookOpen className="size-5" aria-hidden="true" />}
              title="Responsif Cover-to-Cover"
              body="Tampilan spread dua halaman di desktop dan single-page portrait yang nyaman di layar ponsel."
            />
          </div>
        </section>

        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="yearbook-catalog-heading">
          <div className="mb-6 flex flex-col gap-3 border-b-2 border-black pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em]">Koleksi Anda / {String(yearbooks.length).padStart(2, '0')} buku</p>
              <h2 id="yearbook-catalog-heading" className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-5xl">Buku Tahunan Tersedia</h2>
            </div>
            <p className="max-w-md text-sm font-semibold leading-6 text-neutral-700">Menampilkan buku digital yang terhubung dengan akun Anda di {member.schoolName}.</p>
          </div>

          {yearbooks.length === 0 ? (
            <div className="border-2 border-black bg-[#F8F6EF] p-10 text-center">
              <BookOpen className="mx-auto size-12 text-neutral-400" aria-hidden="true" />
              <h3 className="mt-4 text-xl font-black">Belum Ada Buku Terhubung</h3>
              <p className="mt-2 text-sm font-medium text-neutral-600">
                Akun Anda belum dihubungkan ke buku tahunan digital mana pun atau buku sedang dalam proses penyusunan.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {yearbooks.map((yearbook, index) => (
                <article key={yearbook.id} className="group flex min-w-0 flex-col border-2 border-black bg-white">
                  <div className="relative aspect-[4/3] overflow-hidden border-b-2 border-black bg-neutral-200 p-5 sm:p-7">
                    <div className="absolute inset-0 opacity-40" aria-hidden="true" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
                    <div className="relative mx-auto h-full max-w-[15rem] transition-transform duration-200 group-hover:-rotate-1 group-hover:scale-[1.02] motion-reduce:transition-none">
                      <YearbookCover yearbook={yearbook} compact />
                    </div>
                    <span className="absolute left-3 top-3 border-2 border-black bg-white px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em]">Buku {String(index + 1).padStart(2, '0')}</span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-[0.1em]">
                      <span style={{ backgroundColor: yearbook.accent }} className="border-2 border-black px-2 py-1">{yearbook.year}</span>
                      <span className="border-2 border-black bg-white px-2 py-1">{getYearbookPageCount(yearbook)} halaman</span>
                    </div>
                    <h3 className="mt-4 text-3xl font-black leading-none tracking-[-0.045em]">{yearbook.title}</h3>
                    <p className="mt-2 text-sm font-bold text-neutral-700">{yearbook.schoolName} · {yearbook.cohort}</p>
                    <p className="mt-4 text-sm font-medium leading-6 text-neutral-800">{yearbook.description}</p>
                    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Karakteristik konsep">
                      {yearbook.tags.map((tag) => <li key={tag} className="bg-neutral-100 px-2 py-1 text-xs font-bold">{tag}</li>)}
                    </ul>
                    <Link href={`/yearbooks/${yearbook.slug}`} className="mt-6 inline-flex min-h-12 items-center justify-between gap-3 border-t-2 border-black pt-4 text-sm font-black hover:text-[#4150B1]">
                      Buka buku interaktif <ArrowRight className="size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Feature({ index, icon, title, body }: { index: string; icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="border-b-2 border-black p-5 last:border-b-0 md:border-b-0 md:border-r-2 md:last:border-r-0">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-black">{index}</span>
        {icon}
      </div>
      <h2 className="mt-7 text-xl font-black">{title}</h2>
      <p className="mt-2 text-sm font-medium leading-6 text-neutral-700">{body}</p>
    </div>
  );
}
