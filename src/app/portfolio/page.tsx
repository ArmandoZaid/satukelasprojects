'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play, RefreshCw, Search } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { getPortfolio } from '@/lib/data-service';
import type { CategoryType, PortfolioItem } from '@/types';

const categories: Array<{ id: 'all' | CategoryType; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'yearbook', label: 'Buku Tahunan' },
  { id: 'video-profile', label: 'Video Profile' },
  { id: 'after-movie', label: 'After Movie' },
  { id: 'wisuda', label: 'Wisuda' },
  { id: 'branding', label: 'Branding' },
];

const labels: Record<CategoryType, string> = {
  yearbook: 'Buku Tahunan',
  'video-profile': 'Video Profile',
  'after-movie': 'After Movie',
  wisuda: 'Wisuda',
  branding: 'Branding',
};

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const loadPortfolio = useCallback(async () => {
    try {
      const data = await getPortfolio();
      setPortfolio(data);
      setStatus('ready');
    } catch (error) {
      console.error('Gagal memuat portofolio', error);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadPortfolio);
  }, [loadPortfolio]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return portfolio.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesSearch = !query || [item.title, item.school_name, item.description].some((value) => value.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, portfolio, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FDFBF7] text-black selection:bg-[#FACC15] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 border-b-2 border-black pb-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
            <div>
              <Badge variant="amber" className="mb-5 -rotate-1">Arsip referensi proyek</Badge>
              <h1 className="max-w-5xl text-4xl font-black leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
                Lihat proyek berdasarkan
                <span className="mt-2 block w-fit bg-[#FACC15] px-2 py-1">medium dan kebutuhan.</span>
              </h1>
            </div>
            <p className="border-l-4 border-black pl-4 text-base font-semibold leading-7 sm:text-lg">
              Arsip awal ini memuat contoh format kerja untuk buku tahunan, video profile, after movie acara, dokumentasi wisuda, dan materi branding.
            </p>
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Filter portofolio">
          <div className="grid gap-5 border-2 border-black bg-[#86EFAC] p-4 shadow-[6px_6px_0_#000] lg:grid-cols-[1fr_20rem] lg:items-center">
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  aria-pressed={activeCategory === category.id}
                  className={`min-h-11 rounded-lg border-2 border-black px-4 py-2 text-xs font-black uppercase tracking-[0.04em] transition-[transform,box-shadow] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black ${activeCategory === category.id ? 'translate-x-1 translate-y-1 bg-black text-white shadow-none' : 'bg-white shadow-[3px_3px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_#000]'}`}
                >
                  {category.label}
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="portfolio-search" className="mb-2 block text-xs font-black uppercase tracking-[0.06em]">Cari proyek atau sekolah</label>
              <div className="relative">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 size-5 -translate-y-1/2" />
                <input
                  id="portfolio-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Ketik kata kunci"
                  className="min-h-11 w-full rounded-xl border-2 border-black bg-white py-2 pl-10 pr-4 text-sm font-semibold shadow-[3px_3px_0_#000] placeholder:text-neutral-600 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8" aria-live="polite">
          {status === 'loading' && <DataState title="Memuat arsip proyek..." detail="Data portofolio sedang diambil dari penyimpanan." />}
          {status === 'error' && (
            <div role="alert" className="border-2 border-black bg-[#FB923C] p-6 shadow-[6px_6px_0_#000] sm:p-8">
              <h2 className="text-2xl font-black">Portofolio gagal dimuat.</h2>
              <p className="mt-2 font-medium">Periksa koneksi, lalu coba kembali.</p>
              <button type="button" onClick={() => { setStatus('loading'); void loadPortfolio(); }} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-black bg-white px-5 py-2 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                <RefreshCw aria-hidden="true" className="size-4" /> Muat ulang
              </button>
            </div>
          )}
          {status === 'ready' && filteredItems.length === 0 && (
            <DataState title="Tidak ada proyek yang cocok" detail="Ubah kata kunci atau pilih kategori lain untuk melihat arsip yang tersedia." />
          )}
          {status === 'ready' && filteredItems.length > 0 && (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <article key={item.id} className="flex flex-col overflow-hidden border-2 border-black bg-white shadow-[6px_6px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_#000]">
                  <div className="relative aspect-[4/3] border-b-2 border-black bg-[#F5F2EA]">
                    <Image src={item.cover_image} alt={`Visual proyek ${item.title}`} fill sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 30vw" className="object-cover" />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                      <Badge variant={item.has_ar ? 'amber' : 'outline'}>{item.has_ar ? 'Fitur AR' : labels[item.category]}</Badge>
                      <Badge variant="secondary">{item.year}</Badge>
                    </div>
                    {item.video_url && <span className="absolute bottom-3 right-3 flex size-11 items-center justify-center rounded-full border-2 border-black bg-[#FB923C] shadow-[3px_3px_0_#000]" aria-label="Proyek memiliki video"><Play aria-hidden="true" className="size-5 fill-current" /></span>}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-black uppercase tracking-[0.06em] text-neutral-700">{item.school_name}</p>
                    <h2 className="mt-2 text-xl font-black leading-tight">{item.title}</h2>
                    <p className="mt-3 line-clamp-3 text-sm font-medium leading-6 text-neutral-800">{item.description}</p>
                    <Link href={`/portfolio/${item.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-2 border-t-2 border-black pt-5 font-black underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                      Buka rincian proyek <ArrowRight aria-hidden="true" className="size-4" />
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

function DataState({ title, detail }: { title: string; detail: string }) {
  return (
    <div role="status" className="border-2 border-black bg-[#DDD6FE] p-6 shadow-[6px_6px_0_#000] sm:p-8">
      <h2 className="text-2xl font-black">{title}</h2>
      <p className="mt-2 font-medium">{detail}</p>
    </div>
  );
}
