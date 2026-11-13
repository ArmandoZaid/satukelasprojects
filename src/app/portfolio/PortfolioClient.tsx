'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play, RefreshCw, Search } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { getPortfolio, getPortfolioCategories } from '@/lib/data-service';
import type { CategoryType, PortfolioItem, PortfolioCategory } from '@/types';

const defaultCategories: Array<{ id: 'all' | CategoryType; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'yearbook', label: 'Buku Tahunan' },
  { id: 'video-profile', label: 'Video Profile' },
  { id: 'after-movie', label: 'After Movie' },
  { id: 'wisuda', label: 'Wisuda' },
  { id: 'branding', label: 'Branding' },
];

const focusClass = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#4150B1]';

export default function PortfolioClient() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [categories, setCategories] = useState<Array<{ id: 'all' | CategoryType; label: string }>>(defaultCategories);
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => {
      if (cat.id !== 'all') {
        map.set(cat.id, cat.label);
      }
    });
    return map;
  }, [categories]);

  const loadPortfolio = useCallback(async () => {
    try {
      const [data, loadedCats] = await Promise.all([
        getPortfolio(),
        getPortfolioCategories().catch(() => [] as PortfolioCategory[]),
      ]);
      setPortfolio(data);
      if (loadedCats && loadedCats.length > 0) {
        setCategories([
          { id: 'all', label: 'Semua' },
          ...loadedCats.map((c) => ({ id: c.id as CategoryType, label: c.label })),
        ]);
      }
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
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 p-6 sm:p-10 lg:p-12">
              <p className="mb-5 text-sm font-bold">Portofolio / Arsip proyek</p>
              <h1 className="max-w-4xl text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-7xl">Temukan proyek dari medium dan kebutuhan.</h1>
            </div>
            <div className="flex items-end border-t-2 border-black bg-[#FD5392] p-6 sm:p-8 lg:border-l-2 lg:border-t-0">
              <p className="max-w-sm text-base font-semibold leading-7">Telusuri buku tahunan, video profile, after movie, dokumentasi wisuda, dan materi branding.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Filter portofolio">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="flex flex-wrap gap-2 p-4 sm:p-5">
              {categories.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <button key={category.id} type="button" onClick={() => setActiveCategory(category.id)} aria-pressed={isActive} className={`min-h-11 rounded-[3px] border-2 border-black px-4 py-2 text-sm font-bold transition-colors ${focusClass} ${isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-[#F6BF75]'}`}>
                    {category.label}
                  </button>
                );
              })}
            </div>
            <div className="border-t-2 border-black bg-[#F6BF75] p-4 sm:p-5 lg:border-l-2 lg:border-t-0">
              <label htmlFor="portfolio-search" className="mb-2 block text-sm font-bold">Cari proyek atau sekolah</label>
              <div className="relative">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 size-5 -translate-y-1/2" strokeWidth={2} />
                <input id="portfolio-search" type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Ketik kata kunci" className={`min-h-11 w-full rounded-[3px] border-2 border-black bg-white py-2 pl-10 pr-4 text-sm font-medium placeholder:text-neutral-600 ${focusClass}`} />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8" aria-live="polite">
          {status === 'loading' && <DataState title="Memuat arsip proyek..." detail="Data portofolio sedang diambil dari penyimpanan." tone="bg-[#F6BF75]" />}
          {status === 'error' && (
            <div role="alert" className="border-2 border-black bg-[#F86F64] p-6 sm:p-8">
              <p className="text-sm font-bold">Status / Gagal</p>
              <h2 className="mt-2 text-2xl font-bold">Portofolio gagal dimuat.</h2>
              <p className="mt-2 font-medium">Periksa koneksi, lalu coba kembali.</p>
              <button type="button" onClick={() => { setStatus('loading'); void loadPortfolio(); }} className={`mt-5 inline-flex min-h-11 items-center gap-2 rounded-[3px] border-2 border-black bg-white px-5 py-2 text-sm font-bold hover:bg-[#F6BF75] ${focusClass}`}><RefreshCw aria-hidden="true" className="size-4" /> Muat ulang</button>
            </div>
          )}
          {status === 'ready' && filteredItems.length === 0 && <DataState title="Tidak ada proyek yang cocok" detail="Ubah kata kunci atau pilih kategori lain untuk melihat arsip yang tersedia." tone="bg-[#8766AC] text-white" />}
          {status === 'ready' && filteredItems.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <article key={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-[4px] border-2 border-black bg-white">
                  <div className="relative aspect-[4/3] border-b-2 border-black bg-neutral-100">
                    <Image src={item.cover_image} alt={`Visual proyek ${item.title}`} fill sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 30vw" className="object-cover" />
                    <div className="absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-2">
                      <span className="rounded-[2px] border-2 border-black bg-white px-2.5 py-1 text-xs font-bold">{item.has_ar ? 'Fitur AR' : (categoryLabelMap.get(item.category) || item.category.replace('-', ' '))}</span>
                      <span className="rounded-[2px] border-2 border-black bg-[#F6BF75] px-2.5 py-1 text-xs font-bold">{item.year}</span>
                    </div>
                    {item.video_url && <span className="absolute bottom-3 right-3 flex size-11 items-center justify-center rounded-[3px] border-2 border-black bg-[#FD5392]" aria-label="Proyek memiliki video"><Play aria-hidden="true" className="size-5 fill-current" /></span>}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-sm font-semibold text-neutral-700">{item.school_name}</p>
                    <h2 className="mt-2 text-2xl font-bold leading-tight">{item.title}</h2>
                    <p className="mt-3 line-clamp-3 text-sm font-medium leading-6 text-neutral-800">{item.description}</p>
                    <Link href={`/portfolio/${item.slug}`} className={`mt-6 inline-flex min-h-11 items-center justify-between gap-3 border-t-2 border-black pt-4 font-bold hover:text-[#4150B1] ${focusClass}`}>Buka rincian proyek <ArrowRight aria-hidden="true" className="size-5 shrink-0" /></Link>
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

function DataState({ title, detail, tone }: { title: string; detail: string; tone: string }) {
  return (
    <div role="status" className={`border-2 border-black p-6 sm:p-8 ${tone}`}>
      <p className="text-sm font-bold">Status / Arsip</p>
      <h2 className="mt-2 text-2xl font-bold">{title}</h2>
      <p className="mt-2 font-medium">{detail}</p>
    </div>
  );
}
