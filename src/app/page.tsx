'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { getPortfolio, getServices, getSiteSettings } from '@/lib/data-service';
import type { CategoryType, PortfolioItem, ServiceItem, SiteSettings } from '@/types';
import { ArrowRight, BookOpen, Camera, MessageSquare, Play, RotateCcw, ScanLine, Smartphone } from 'lucide-react';

const categories: Array<{ id: 'all' | CategoryType; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'yearbook', label: 'Buku Tahunan' },
  { id: 'video-profile', label: 'Video Profile' },
  { id: 'after-movie', label: 'After Movie' },
  { id: 'wisuda', label: 'Wisuda' },
  { id: 'branding', label: 'Branding' },
];

const categoryLabels: Record<CategoryType, string> = {
  yearbook: 'Buku Tahunan',
  'video-profile': 'Video Profile',
  'after-movie': 'After Movie',
  wisuda: 'Wisuda',
  branding: 'Branding',
};

const serviceColors = ['bg-[#F6BF75]', 'bg-[#F86F64]', 'bg-[#8766AC] text-white', 'bg-[#4150B1] text-white'];
const controlClass =
  'inline-flex min-h-11 items-center justify-center gap-2 border-2 border-black px-5 py-2.5 text-sm font-bold transition-colors hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] active:bg-[#FD5392] active:text-black';
const textLinkClass =
  'inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 decoration-[#FD5392] underline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392]';

export default function HomePage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryType>('all');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const loadData = async (showLoading = true) => {
    if (showLoading) setStatus('loading');
    try {
      const [nextSettings, nextServices, nextPortfolio] = await Promise.all([
        getSiteSettings(),
        getServices(),
        getPortfolio(),
      ]);
      setSettings(nextSettings);
      setServices(nextServices);
      setPortfolio(nextPortfolio);
      setStatus('ready');
    } catch (error) {
      console.error('Gagal memuat data homepage', error);
      setStatus('error');
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadData(false);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const waNumber = settings?.whatsapp_number?.replace(/\D/g, '') || '6281234567890';
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent('Halo Satukelas Projects, saya ingin konsultasi tentang buku tahunan atau produksi visual sekolah.')}`;
  const filteredPortfolio = (activeCategory === 'all' ? portfolio : portfolio.filter((item) => item.category === activeCategory)).slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 pt-20 md:pt-24">
        <section className="border-b-2 border-black">
          <div className="mx-auto grid max-w-7xl lg:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]">
            <div className="flex flex-col justify-between px-4 py-12 sm:px-6 sm:py-16 lg:min-h-[42rem] lg:border-r-2 lg:border-black lg:px-10 lg:py-20">
              <div>
                <p className="mb-6 max-w-max border border-black bg-[#F6BF75] px-3 py-1.5 text-xs font-bold sm:text-sm">Produksi visual untuk kebutuhan sekolah</p>
                <h1 className="max-w-4xl text-[clamp(3rem,8vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.065em]">Kenangan sekolah disusun jadi <span className="text-[#D77185]">cerita.</span></h1>
                <p className="mt-8 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">Satukelas Projects mengerjakan buku tahunan, video profile, dokumentasi acara, dan materi visual sekolah. Konsep, produksi, serta hasil akhir dibahas bersama panitia dan pihak sekolah.</p>
              </div>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`${controlClass} bg-[#FD5392]`}><MessageSquare aria-hidden="true" className="size-5" /> Tanya via WhatsApp</a>
                <Link href="/portfolio" className={`${controlClass} bg-white`}>Lihat portofolio <ArrowRight aria-hidden="true" className="size-5" /></Link>
              </div>
            </div>
            <div className="grid min-h-[30rem] grid-rows-[1fr_auto] bg-[#F86F64] lg:min-h-[42rem]">
              <div className="relative m-4 min-h-[22rem] overflow-hidden border-2 border-black bg-white sm:m-6 lg:m-8 lg:mb-4">
                <Image src="https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop" alt="Foto referensi buku terbuka untuk menggambarkan proses penyusunan buku tahunan" fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 grid grid-cols-3 border-t-2 border-black bg-white text-center text-xs font-bold sm:text-sm"><span className="border-r-2 border-black px-2 py-3">Konsep</span><span className="border-r-2 border-black px-2 py-3">Produksi</span><span className="px-2 py-3">Final</span></div>
              </div>
              <div className="grid grid-cols-[3.5rem_1fr] border-t-2 border-black bg-white"><div className="flex items-center justify-center border-r-2 border-black bg-[#FD5392]"><BookOpen aria-hidden="true" className="size-6" /></div><p className="p-4 text-sm font-semibold leading-6 sm:p-5 sm:text-base">Format editorial untuk menyimpan foto, pesan, dan cerita angkatan.</p></div>
            </div>
          </div>
        </section>

        {status === 'error' && (
          <section className="border-b-2 border-black bg-[#F86F64] px-4 py-8 sm:px-6" role="alert">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"><div><h2 className="text-xl font-bold">Data homepage belum berhasil dimuat</h2><p className="mt-1 leading-7">Periksa koneksi lalu coba lagi. Tautan konsultasi tetap dapat digunakan.</p></div><button type="button" onClick={() => void loadData()} className={`${controlClass} bg-white`}><RotateCcw aria-hidden="true" className="size-4" /> Muat ulang data</button></div>
          </section>
        )}

        {settings?.ar_feature_active !== false && (
          <section className="border-b-2 border-black">
            <div className="mx-auto grid max-w-7xl lg:grid-cols-[minmax(20rem,0.82fr)_minmax(0,1.18fr)]">
              <div className="order-2 border-t-2 border-black bg-[#4150B1] p-4 sm:p-8 lg:order-1 lg:border-r-2 lg:border-t-0 lg:p-10">
                <div className="mx-auto max-w-md border-2 border-black bg-white p-3"><div className="relative aspect-[4/5] overflow-hidden border-2 border-black bg-white"><Image src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=900&auto=format&fit=crop" alt="Foto referensi rak buku untuk ilustrasi pemindaian konten AR" fill sizes="(max-width: 1024px) 90vw, 32vw" className="object-cover" /><div className="absolute inset-6 border-2 border-[#FD5392]"><span className="absolute -left-1 -top-1 size-4 border-2 border-black bg-[#FD5392]" /><span className="absolute -bottom-1 -right-1 size-4 border-2 border-black bg-[#FD5392]" /></div><div className="absolute inset-x-4 bottom-4 border-2 border-black bg-white p-3"><p className="flex items-center gap-2 text-xs font-bold sm:text-sm"><ScanLine aria-hidden="true" className="size-5 shrink-0" /> Arahkan kamera ke penanda AR</p></div></div></div>
              </div>
              <div className="order-1 px-4 py-14 sm:px-6 sm:py-20 lg:order-2 lg:px-12 lg:py-24">
                <p className="mb-6 max-w-max border border-black bg-[#FD5392] px-3 py-1.5 text-xs font-bold sm:text-sm">Fitur buku tahunan AR</p>
                <h2 className="max-w-3xl text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[0.96] tracking-[-0.055em]">Halaman cetak dapat terhubung ke media digital.</h2>
                <p className="mt-7 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">Penanda pada halaman buku dipindai dengan kamera ponsel untuk membuka media yang sudah dikaitkan. Format media dan cara akses ditentukan saat perencanaan proyek.</p>
                <div className="mt-10 grid border-2 border-black sm:grid-cols-2"><div className="border-b-2 border-black p-5 sm:border-b-0 sm:border-r-2"><Smartphone aria-hidden="true" className="mb-5 size-7 text-[#4150B1]" /><h3 className="font-bold">Dipindai lewat ponsel</h3><p className="mt-2 text-sm leading-6">Pengguna membuka akses yang disiapkan lalu mengarahkan kamera ke penanda.</p></div><div className="bg-[#F6BF75] p-5"><Play aria-hidden="true" className="mb-5 size-7" /><h3 className="font-bold">Media disusun per proyek</h3><p className="mt-2 text-sm leading-6">Video atau materi digital dipilih bersama sesuai kebutuhan buku.</p></div></div>
                <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Halo Satukelas Projects, saya ingin melihat alur demo AR.')}`} target="_blank" rel="noopener noreferrer" className={`${controlClass} mt-8 bg-[#FD5392]`}><Camera aria-hidden="true" className="size-5" /> Tanyakan demo AR</a>
              </div>
            </div>
          </section>
        )}

        <section className="border-b-2 border-black px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24" id="layanan">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 border-b-2 border-black pb-8 md:grid-cols-[0.65fr_1.35fr] md:items-end"><p className="max-w-xs text-sm font-semibold leading-6">Pilih medium yang dibutuhkan untuk proyek sekolah.</p><div><h2 className="text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.055em]">Layanan produksi</h2><p className="mt-4 max-w-2xl leading-7">Daftar layanan dimuat dari katalog. Buka rincian untuk melihat ruang lingkup yang tersedia pada tiap layanan.</p></div></div>
            {status === 'loading' ? (
              <DataState title="Memuat katalog layanan..." detail="Data layanan sedang diambil dari penyimpanan." loading />
            ) : status === 'ready' && services.length === 0 ? (
              <DataState title="Katalog layanan belum tersedia" detail="Hubungi tim melalui WhatsApp untuk membahas kebutuhan produksi sekolah." />
            ) : status === 'ready' ? (
              <div className="mt-10 border-x-2 border-t-2 border-black">
                {services.map((service, index) => (
                  <article key={service.id} className="grid border-b-2 border-black bg-white md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
                    <div className="relative min-h-64 border-b-2 border-black bg-white md:min-h-72 md:border-b-0 md:border-r-2"><Image src={service.image_url} alt={`Foto referensi untuk kategori layanan ${service.title}`} fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" /></div>
                    <div className="flex min-w-0 flex-col p-5 sm:p-7 lg:p-9">
                      <div className="flex flex-wrap items-start justify-between gap-4"><span className={`border border-black px-3 py-1.5 text-xs font-bold ${serviceColors[index % serviceColors.length]}`}>Layanan {String(index + 1).padStart(2, '0')}</span>{service.badge && <span className="border border-black bg-white px-3 py-1.5 text-xs font-semibold text-black">{service.badge}</span>}</div>
                      <h3 className="mt-6 text-2xl font-bold leading-tight sm:text-3xl">{service.title}</h3><p className="mt-2 font-semibold">{service.tagline}</p><p className="mt-5 line-clamp-4 text-sm leading-6">{service.description}</p>
                      <div className="mt-7 flex flex-col gap-2 border-t border-black pt-4 sm:flex-row sm:items-center sm:justify-between"><Link href={`/services/${service.slug}`} className={textLinkClass}>Rincian layanan <ArrowRight aria-hidden="true" className="size-4" /></Link><a href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Satukelas Projects, saya ingin bertanya tentang ${service.title}.`)}`} target="_blank" rel="noopener noreferrer" className={textLinkClass}>Tanya di WA</a></div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section className="border-b-2 border-black bg-[#F6BF75] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24" id="portofolio">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(28rem,1.15fr)] lg:items-end"><div><p className="mb-5 text-sm font-semibold">Arsip proyek berdasarkan medium</p><h2 className="text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.055em]">Pilah berdasarkan kategori</h2></div><div className="grid grid-cols-2 border-l-2 border-t-2 border-black sm:grid-cols-3" aria-label="Filter kategori portofolio">{categories.map((category) => (<button key={category.id} type="button" onClick={() => setActiveCategory(category.id)} aria-pressed={activeCategory === category.id} className={`min-h-12 border-b-2 border-r-2 border-black px-3 py-2 text-sm font-bold transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#FD5392] ${activeCategory === category.id ? 'bg-black text-white' : 'bg-white hover:bg-[#FD5392] active:bg-[#F86F64]'}`}>{category.label}</button>))}</div></div>
            {status === 'loading' ? (
              <DataState title="Memuat arsip portofolio..." detail="Daftar proyek sedang disiapkan." loading />
            ) : status === 'ready' && filteredPortfolio.length === 0 ? (
              <DataState title="Belum ada proyek pada kategori ini" detail="Pilih kategori lain atau buka halaman portofolio untuk melihat arsip yang tersedia." />
            ) : status === 'ready' ? (
              <div className="mt-10 grid border-l-2 border-t-2 border-black md:grid-cols-2 lg:grid-cols-3">
                {filteredPortfolio.map((item) => (
                  <article key={item.id} className="flex min-w-0 flex-col border-b-2 border-r-2 border-black bg-white"><div className="relative aspect-[4/3] border-b-2 border-black bg-white"><Image src={item.cover_image} alt={`Foto referensi visual untuk kategori ${categoryLabels[item.category]}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-200 hover:scale-[1.02]" /></div><div className="flex flex-1 flex-col p-5 sm:p-6"><div className="flex flex-wrap gap-2"><span className="border border-black bg-[#8766AC] px-2.5 py-1 text-xs font-bold text-white">{categoryLabels[item.category]}</span>{item.has_ar && <span className="border border-black bg-[#FD5392] px-2.5 py-1 text-xs font-bold">Memuat fitur AR</span>}</div><p className="mt-5 text-xs font-bold text-neutral-700">{item.school_name}</p><h3 className="mt-1 text-xl font-bold leading-tight">{item.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-800">{item.description}</p><Link href={`/portfolio/${item.slug}`} className={`${textLinkClass} mt-5 border-t border-black pt-4`}>Buka rincian proyek <ArrowRight aria-hidden="true" className="size-4" /></Link></div></article>
                ))}
              </div>
            ) : null}
            <div className="mt-10 flex justify-end"><Link href="/portfolio" className={`${controlClass} bg-white`}>Buka semua portofolio <ArrowRight aria-hidden="true" className="size-5" /></Link></div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto grid max-w-7xl border-2 border-black lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
            <div className="bg-black p-7 text-white sm:p-10 lg:p-14"><p className="text-sm font-semibold text-[#F6BF75]">Bawa brief yang sudah ada</p><h2 className="mt-6 max-w-4xl text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.055em]">Bahas kebutuhan proyek sekolahmu.</h2><p className="mt-6 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">Sampaikan jenis proyek, jadwal, dan kebutuhan utama. Tim akan menanggapi melalui WhatsApp untuk membahas ruang lingkup berikutnya.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-white bg-[#FD5392] px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] active:bg-[#F86F64]"><MessageSquare aria-hidden="true" className="size-5" /> Kirim brief di WhatsApp</a><Link href="/contact" className="inline-flex min-h-11 items-center justify-center border-2 border-white bg-black px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] active:bg-[#F6BF75] active:text-black">Gunakan formulir kontak</Link></div></div>
            <div className="grid min-h-64 grid-rows-[1fr_auto] border-t-2 border-black bg-[#F8F6EF] lg:border-l-2 lg:border-t-0">
              <div className="flex items-end justify-center overflow-hidden px-6 pt-6 pb-0">
                <CharacterPerson variant="presenting" className="h-auto w-full max-w-[17rem] translate-y-[2px]" />
              </div>
              <div className="border-t-2 border-black bg-white px-6 py-4 text-sm font-bold">Ide / produksi / arsip</div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function DataState({ title, detail, loading = false }: { title: string; detail: string; loading?: boolean }) {
  return (
    <div className="mt-10 border-2 border-black bg-white p-6" role={loading ? 'status' : undefined}>
      <h3 className="font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6">{detail}</p>
    </div>
  );
}
