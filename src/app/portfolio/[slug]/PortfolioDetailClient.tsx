'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, MessageSquare, Play, RefreshCw, School } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { getPortfolioBySlug, getSiteSettings } from '@/lib/data-service';
import type { PortfolioItem, SiteSettings } from '@/types';

const FALLBACK_WHATSAPP = '6281234567890';
const focusClass = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#4150B1]';

export default function PortfolioDetailClient() {
  const params = useParams();
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const [item, setItem] = useState<PortfolioItem | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'not-found' | 'error'>('loading');

  const loadData = useCallback(async () => {
    if (!slug) {
      await Promise.resolve();
      setStatus('not-found');
      return;
    }
    try {
      const [portfolioItem, siteSettings] = await Promise.all([getPortfolioBySlug(slug), getSiteSettings()]);
      if (!portfolioItem) {
        setStatus('not-found');
        return;
      }
      setItem(portfolioItem);
      setSettings(siteSettings);
      setSelectedImage(portfolioItem.cover_image);
      setStatus('ready');
    } catch (error) {
      console.error('Gagal memuat rincian portofolio', error);
      setStatus('error');
    }
  }, [slug]);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  if (status !== 'ready' || !item) {
    const state = status === 'loading'
      ? { bg: 'bg-[#F6BF75]', title: 'Memuat rincian proyek...', detail: 'Foto dan informasi proyek sedang disiapkan.' }
      : status === 'error'
        ? { bg: 'bg-[#F86F64]', title: 'Rincian proyek gagal dimuat.', detail: 'Periksa koneksi lalu coba kembali.' }
        : { bg: 'bg-[#8766AC] text-white', title: 'Proyek tidak ditemukan.', detail: 'Tautan ini tidak memiliki proyek yang aktif.' };
    return (
      <div className="flex min-h-screen flex-col bg-white text-black">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
          <div role={status === 'error' ? 'alert' : 'status'} className={`w-full max-w-xl rounded-[4px] border-2 border-black p-7 sm:p-10 ${state.bg}`}>
            <p className="text-sm font-bold">Status / Proyek</p>
            {status === 'loading' && <RefreshCw aria-hidden="true" className="mt-5 size-8 animate-spin motion-reduce:animate-none" />}
            <h1 className="mt-3 text-3xl font-bold">{state.title}</h1>
            <p className="mt-3 font-medium">{state.detail}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {status === 'error' && <button type="button" onClick={() => { setStatus('loading'); void loadData(); }} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-5 py-3 text-sm font-bold ${focusClass}`}><RefreshCw aria-hidden="true" className="size-4" /> Muat ulang</button>}
              <Link href="/portfolio" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-white px-5 py-3 text-sm font-bold text-black ${focusClass}`}><ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke portofolio</Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const waNumber = settings?.whatsapp_number || FALLBACK_WHATSAPP;
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Satukelas Projects, saya ingin membahas proyek ${item.title}.`)}`;
  const allImages = [item.cover_image, ...(item.gallery_images || [])];

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        <div className="mx-auto mb-7 max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/portfolio" className={`inline-flex min-h-11 items-center gap-2 font-bold hover:text-[#4150B1] ${focusClass}`}><ArrowLeft aria-hidden="true" className="size-5" /> Semua proyek</Link>
        </div>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="min-w-0 p-6 sm:p-10">
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-[2px] border-2 border-black bg-[#F6BF75] px-2.5 py-1 text-xs font-bold capitalize">{item.category.replace('-', ' ')}</span>
                {item.has_ar && <span className="rounded-[2px] border-2 border-black bg-[#FD5392] px-2.5 py-1 text-xs font-bold">Memuat fitur AR</span>}
                <span className="rounded-[2px] border-2 border-black bg-white px-2.5 py-1 text-xs font-bold">{item.year}</span>
              </div>
              <h1 className="max-w-5xl text-4xl font-bold leading-[0.98] tracking-[-0.04em] sm:text-6xl">{item.title}</h1>
            </div>
            <div className="flex items-end border-t-2 border-black bg-[#FD5392] p-6 sm:p-8 lg:border-l-2 lg:border-t-0">
              <p className="flex items-start gap-3 text-base font-bold"><School aria-hidden="true" className="mt-0.5 size-5 shrink-0" /> <span>{item.school_name}</span></p>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-8">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] border-2 border-black bg-neutral-100">
                <Image src={selectedImage || item.cover_image} alt={`Visual proyek ${item.title}`} fill sizes="(max-width: 1024px) 92vw, 65vw" className="object-cover" priority />
              </div>
              {allImages.length > 1 && (
                <div className="mt-4 border-2 border-black bg-[#F6BF75] p-3">
                  <p className="mb-3 text-sm font-bold">Galeri / Pilih foto</p>
                  <div className="flex gap-3 overflow-x-auto pb-2" aria-label="Pilih foto galeri">
                    {allImages.map((imageUrl, index) => (
                      <button key={`${imageUrl}-${index}`} type="button" onClick={() => setSelectedImage(imageUrl)} aria-pressed={selectedImage === imageUrl} aria-label={`Tampilkan foto ${index + 1}`} className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-[2px] border-2 border-black bg-white ${focusClass} ${selectedImage === imageUrl ? 'ring-4 ring-[#4150B1] ring-offset-2' : 'opacity-75 hover:opacity-100'}`}>
                        <Image src={imageUrl} alt="" fill sizes="112px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="min-w-0 space-y-5 lg:col-span-4">
              <div className="rounded-[4px] border-2 border-black bg-white p-6">
                <p className="text-sm font-bold">01 / Ringkasan</p>
                <h2 className="mt-2 border-b-2 border-black pb-3 text-2xl font-bold">Tentang proyek</h2>
                <p className="mt-4 text-sm font-medium leading-7 text-neutral-800">{item.description}</p>
                {item.has_ar && <div className="mt-5 border-2 border-black bg-[#F6BF75] p-4 text-sm font-semibold">Proyek ini mencantumkan integrasi Augmented Reality pada data portofolio.</div>}
                {item.video_url && <a href={item.video_url} target="_blank" rel="noopener noreferrer" className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-[#8766AC] px-4 py-3 text-sm font-bold text-white hover:bg-[#4150B1] ${focusClass}`}><Play aria-hidden="true" className="size-4 fill-current" /> Buka video proyek</a>}
              </div>
              <div className="rounded-[4px] border-2 border-black bg-[#FD5392] p-6">
                <p className="text-sm font-bold">02 / Kontak</p>
                <h2 className="mt-2 text-2xl font-bold">Bahas pendekatan serupa</h2>
                <p className="mt-3 text-sm font-medium leading-6">Sampaikan kebutuhan, jadwal, dan medium yang ingin digunakan untuk proyek sekolahmu.</p>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-black px-4 py-3 text-sm font-bold text-white hover:bg-[#4150B1] ${focusClass}`}><MessageSquare aria-hidden="true" className="size-5" /> Tanya via WhatsApp</a>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
