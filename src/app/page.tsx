'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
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

const serviceColors = ['bg-[#FACC15]', 'bg-[#86EFAC]', 'bg-[#FB923C]', 'bg-white'];
const controlClass = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-black px-6 py-3 text-sm font-black uppercase tracking-[0.05em] shadow-[5px_5px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_#000] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black active:translate-x-1 active:translate-y-1 active:shadow-none';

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
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FDFBF7] text-[#121212] selection:bg-[#FACC15] selection:text-black">
      <Navbar />
      <main className="flex-1 pt-20 md:pt-24">
        <div className="border-y-2 border-black bg-[#FACC15] px-4 py-3">
          <p className="mx-auto max-w-7xl text-center text-xs font-black uppercase tracking-[0.12em] sm:text-sm">
            Yearbook AR / Video Profile / After Movie / Dokumentasi Wisuda / Surabaya
          </p>
        </div>

        <section className="border-b-2 border-black px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="mb-5 inline-block -rotate-1 border-2 border-black bg-white px-3 py-2 text-xs font-black uppercase tracking-[0.1em] shadow-[3px_3px_0_#000]">
                Produksi visual untuk kebutuhan sekolah
              </p>
              <h1 className="max-w-4xl text-[clamp(2.7rem,8vw,6.8rem)] font-black uppercase leading-[0.94] tracking-[-0.06em]">
                Kenangan sekolah,
                <span className="mt-3 block w-fit rotate-[-0.5deg] border-2 border-black bg-[#FACC15] px-2 py-1 shadow-[5px_5px_0_#000] sm:px-4 sm:py-2">
                  disusun jadi cerita.
                </span>
              </h1>
              <p className="mt-8 max-w-2xl text-base font-medium leading-7 sm:text-lg">
                Satukelas Projects mengerjakan buku tahunan, video profile, dokumentasi acara, dan materi visual sekolah. Konsep, produksi, serta hasil akhir dibahas bersama panitia dan pihak sekolah.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`${controlClass} bg-[#FACC15]`}>
                  <MessageSquare aria-hidden="true" className="size-5" /> Tanya via WhatsApp
                </a>
                <Link href="/portfolio" className={`${controlClass} bg-white`}>
                  Lihat portofolio <ArrowRight aria-hidden="true" className="size-5" />
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:mr-0">
              <div className="absolute left-1 -top-5 z-10 rotate-[-3deg] border-2 border-black bg-[#86EFAC] px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#000] sm:-left-4">
                Konsep / Produksi / Final
              </div>
              <div className="rotate-1 overflow-hidden rounded-2xl border-2 border-black bg-white p-3 shadow-[8px_8px_0_#000] sm:p-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-black bg-[#F5F2EA]">
                  <Image src="https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop" alt="Foto referensi buku terbuka untuk menggambarkan proses penyusunan buku tahunan" fill priority sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover" />
                </div>
                <div className="grid grid-cols-[auto_1fr] items-center gap-3 border-t-2 border-black pt-3 sm:gap-4 sm:pt-4">
                  <div className="flex size-12 items-center justify-center rounded-lg border-2 border-black bg-[#FB923C]"><BookOpen aria-hidden="true" className="size-6" /></div>
                  <p className="text-sm font-black uppercase leading-tight sm:text-base">Format editorial untuk menyimpan foto, pesan, dan cerita angkatan.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {status === 'error' && (
          <section className="border-b-2 border-black bg-[#FB923C] px-4 py-8 sm:px-6" role="alert">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-black uppercase">Data homepage belum berhasil dimuat</h2>
                <p className="mt-1 font-medium">Periksa koneksi lalu coba lagi. Tautan konsultasi tetap dapat digunakan.</p>
              </div>
              <button type="button" onClick={() => void loadData()} className={`${controlClass} bg-white`}>
                <RotateCcw aria-hidden="true" className="size-4" /> Muat ulang data
              </button>
            </div>
          </section>
        )}

        {settings?.ar_feature_active !== false && (
          <section className="border-b-2 border-black bg-[#F5F2EA] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div className="order-2 lg:order-1">
                <div className="relative mx-auto max-w-md rotate-[-1deg] rounded-[2rem] border-2 border-black bg-[#121212] p-4 shadow-[8px_8px_0_#FB923C]">
                  <div className="overflow-hidden rounded-[1.35rem] border-2 border-white bg-white">
                    <div className="relative aspect-[4/5]">
                      <Image src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=900&auto=format&fit=crop" alt="Foto referensi rak buku untuk ilustrasi pemindaian konten AR" fill sizes="(max-width: 1024px) 85vw, 32vw" className="object-cover" />
                      <div className="absolute inset-6 border-4 border-[#FACC15]"><span className="absolute -left-1 -top-1 size-5 border-2 border-black bg-[#FACC15]" /><span className="absolute -bottom-1 -right-1 size-5 border-2 border-black bg-[#FACC15]" /></div>
                      <div className="absolute inset-x-5 bottom-5 border-2 border-black bg-white p-3 shadow-[4px_4px_0_#000]">
                        <p className="flex items-center gap-2 text-xs font-black uppercase"><ScanLine aria-hidden="true" className="size-5" /> Arahkan kamera ke penanda AR</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2 lg:pl-8">
                <p className="inline-block rotate-2 rounded-full border-2 border-black bg-[#FACC15] px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#000]">Fitur buku tahunan AR</p>
                <h2 className="mt-6 max-w-3xl text-[clamp(2.2rem,6vw,5rem)] font-black uppercase leading-[0.95] tracking-[-0.045em]">Halaman cetak dapat terhubung ke media digital.</h2>
                <p className="mt-6 max-w-2xl text-base font-medium leading-7 sm:text-lg">Penanda pada halaman buku dipindai dengan kamera ponsel untuk membuka media yang sudah dikaitkan. Format media dan cara akses ditentukan saat perencanaan proyek.</p>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rotate-[-1deg] border-2 border-black bg-[#FACC15] p-5 shadow-[5px_5px_0_#000]"><Smartphone aria-hidden="true" className="mb-4 size-7" /><h3 className="font-black uppercase">Dipindai lewat ponsel</h3><p className="mt-2 text-sm font-medium leading-6">Pengguna membuka akses yang disiapkan lalu mengarahkan kamera ke penanda.</p></div>
                  <div className="rotate-1 border-2 border-black bg-[#86EFAC] p-5 shadow-[5px_5px_0_#000]"><Play aria-hidden="true" className="mb-4 size-7" /><h3 className="font-black uppercase">Media disusun per proyek</h3><p className="mt-2 text-sm font-medium leading-6">Video atau materi digital dipilih bersama sesuai kebutuhan buku.</p></div>
                </div>
                <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Halo Satukelas Projects, saya ingin melihat alur demo AR.')}`} target="_blank" rel="noopener noreferrer" className={`${controlClass} mt-8 bg-[#FB923C]`}><Camera aria-hidden="true" className="size-5" /> Tanyakan demo AR</a>
              </div>
            </div>
          </section>
        )}

        <section className="border-b-2 border-black px-4 py-14 sm:px-6 sm:py-20 lg:px-8" id="layanan">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 border-b-2 border-black pb-8 md:grid-cols-[0.75fr_1.25fr] md:items-end">
              <p className="w-fit rotate-[-2deg] border-2 border-black bg-white px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#000]">Pilih medium yang dibutuhkan</p>
              <div><h2 className="text-[clamp(2.3rem,6vw,5.3rem)] font-black uppercase leading-[0.9] tracking-[-0.05em]">Layanan produksi</h2><p className="mt-4 max-w-2xl font-medium leading-7">Daftar layanan dimuat dari katalog. Buka rincian untuk melihat ruang lingkup yang tersedia pada tiap layanan.</p></div>
            </div>

            {status === 'loading' ? (
              <DataState title="Memuat katalog layanan..." detail="Data layanan sedang diambil dari penyimpanan." loading />
            ) : status === 'ready' && services.length === 0 ? (
              <DataState title="Katalog layanan belum tersedia" detail="Hubungi tim melalui WhatsApp untuk membahas kebutuhan produksi sekolah." />
            ) : status === 'ready' ? (
              <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service, index) => (
                  <article key={service.id} className={`flex flex-col border-2 border-black ${serviceColors[index % serviceColors.length]} p-4 shadow-[6px_6px_0_#000] transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000] ${index === 0 ? 'md:col-span-2 lg:grid lg:grid-cols-2 lg:gap-6' : ''}`}>
                    <div className="relative aspect-[16/10] overflow-hidden border-2 border-black bg-[#F5F2EA]"><Image src={service.image_url} alt={`Foto referensi untuk kategori layanan ${service.title}`} fill sizes={index === 0 ? '(max-width: 1024px) 90vw, 40vw' : '(max-width: 768px) 90vw, 30vw'} className="object-cover" /></div>
                    <div className="flex flex-1 flex-col pt-5">
                      {service.badge && <span className="mb-4 w-fit rotate-[-1deg] rounded-full border-2 border-black bg-white px-3 py-1 text-[11px] font-black uppercase">{service.badge}</span>}
                      <h3 className="text-2xl font-black uppercase leading-tight">{service.title}</h3>
                      <p className="mt-2 text-sm font-bold">{service.tagline}</p>
                      <p className="mt-4 line-clamp-4 text-sm font-medium leading-6">{service.description}</p>
                      <div className="mt-auto flex flex-col gap-3 border-t-2 border-black pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <Link href={`/services/${service.slug}`} className="inline-flex min-h-11 items-center gap-2 font-black underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black">Rincian layanan <ArrowRight aria-hidden="true" className="size-4" /></Link>
                        <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Satukelas Projects, saya ingin bertanya tentang ${service.title}.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-black underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black">Tanya di WA</a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section className="border-b-2 border-black bg-[#FACC15] px-4 py-14 sm:px-6 sm:py-20 lg:px-8" id="portofolio">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl"><p className="mb-4 w-fit rotate-1 border-2 border-black bg-white px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#000]">Arsip proyek</p><h2 className="text-[clamp(2.3rem,6vw,5.3rem)] font-black uppercase leading-[0.9] tracking-[-0.05em]">Pilah berdasarkan kategori</h2></div>
              <div className="flex flex-wrap gap-3" aria-label="Filter kategori portofolio">
                {categories.map((category) => (
                  <button key={category.id} type="button" onClick={() => setActiveCategory(category.id)} aria-pressed={activeCategory === category.id} className={`min-h-11 rounded-xl border-2 border-black px-4 py-2 text-xs font-black uppercase tracking-[0.04em] transition-[transform,box-shadow,background-color] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black ${activeCategory === category.id ? 'translate-x-1 translate-y-1 bg-[#121212] text-white shadow-none' : 'bg-white shadow-[4px_4px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#000]'}`}>{category.label}</button>
                ))}
              </div>
            </div>

            {status === 'loading' ? (
              <DataState title="Memuat arsip portofolio..." detail="Daftar proyek sedang disiapkan." loading />
            ) : status === 'ready' && filteredPortfolio.length === 0 ? (
              <DataState title="Belum ada proyek pada kategori ini" detail="Pilih kategori lain atau buka halaman portofolio untuk melihat arsip yang tersedia." />
            ) : status === 'ready' ? (
              <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {filteredPortfolio.map((item) => (
                  <article key={item.id} className="flex flex-col overflow-hidden border-2 border-black bg-white shadow-[6px_6px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_#000]">
                    <div className="relative aspect-[4/3] border-b-2 border-black bg-[#F5F2EA]">
                      <Image src={item.cover_image} alt={`Foto referensi visual untuk kategori ${categoryLabels[item.category]}`} fill sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 30vw" className="object-cover" />
                      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                        <span className="border-2 border-black bg-white px-3 py-1 text-[11px] font-black uppercase shadow-[2px_2px_0_#000]">{categoryLabels[item.category]}</span>
                        {item.has_ar && <span className="rotate-[-2deg] border-2 border-black bg-[#FACC15] px-3 py-1 text-[11px] font-black uppercase shadow-[2px_2px_0_#000]">Memuat fitur AR</span>}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-black uppercase tracking-[0.06em] text-neutral-700">{item.school_name}</p>
                      <h3 className="mt-1 text-xl font-black leading-tight">{item.title}</h3>
                      <p className="mt-3 line-clamp-3 text-sm font-medium leading-6 text-neutral-800">{item.description}</p>
                      <Link href={`/portfolio/${item.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-2 border-t-2 border-black pt-5 font-black underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black">
                        Buka rincian proyek <ArrowRight aria-hidden="true" className="size-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
            <div className="mt-16 lg:mt-20"><Link href="/portfolio" className={`${controlClass} bg-white`}>Buka semua portofolio <ArrowRight aria-hidden="true" className="size-5" /></Link></div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto grid max-w-7xl overflow-hidden rounded-2xl border-2 border-black bg-[#121212] text-white shadow-[8px_8px_0_#FB923C] lg:grid-cols-[1.25fr_0.75fr]">
            <div className="p-7 sm:p-10 lg:p-14">
              <p className="w-fit rotate-[-1deg] border-2 border-white bg-[#86EFAC] px-4 py-2 text-xs font-black uppercase text-black">Bawa brief yang sudah ada</p>
              <h2 className="mt-7 text-[clamp(2.4rem,6vw,5.5rem)] font-black uppercase leading-[0.9] tracking-[-0.05em]">Bahas kebutuhan proyek sekolahmu.</h2>
              <p className="mt-6 max-w-2xl text-base font-medium leading-7 text-white sm:text-lg">Sampaikan jenis proyek, jadwal, dan kebutuhan utama. Tim akan menanggapi melalui WhatsApp untuk membahas ruang lingkup berikutnya.</p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row"><a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-white bg-[#FACC15] px-6 py-3 text-sm font-black uppercase text-black shadow-[5px_5px_0_#FFF] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_#FFF] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white active:translate-x-1 active:translate-y-1 active:shadow-none"><MessageSquare aria-hidden="true" className="size-5" /> Kirim brief di WhatsApp</a><Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-white bg-white px-6 py-3 text-sm font-black uppercase text-black focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#FACC15]">Gunakan formulir kontak</Link></div>
            </div>
            <div className="flex min-h-64 items-center justify-center border-t-2 border-white bg-[#FB923C] p-8 text-black lg:border-l-2 lg:border-t-0"><div className="rotate-3 rounded-full border-4 border-black bg-[#FDFBF7] p-8 text-center shadow-[7px_7px_0_#000] sm:p-10"><p className="text-sm font-black uppercase tracking-[0.14em]">Satukelas Projects</p><p className="mt-3 text-3xl font-black uppercase leading-none sm:text-4xl">Mari susun brief</p></div></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function DataState({ title, detail, loading = false }: { title: string; detail: string; loading?: boolean }) {
  return (
    <div className="mt-10 border-2 border-black bg-white p-6 shadow-[6px_6px_0_#000]" role={loading ? 'status' : undefined}>
      <h3 className="font-black uppercase">{title}</h3>
      <p className="mt-2 text-sm font-medium">{detail}</p>
    </div>
  );
}
