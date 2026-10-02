'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, MessageSquare, Play, RefreshCw, School } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { getPortfolioBySlug, getSiteSettings } from '@/lib/data-service';
import type { PortfolioItem, SiteSettings } from '@/types';

const FALLBACK_WHATSAPP = '6281234567890';

export default function PortfolioDetailPage() {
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
      ? { bg: 'bg-[#FACC15]', title: 'Memuat rincian proyek...', detail: 'Foto dan informasi proyek sedang disiapkan.' }
      : status === 'error'
        ? { bg: 'bg-[#FB923C]', title: 'Rincian proyek gagal dimuat.', detail: 'Periksa koneksi lalu coba kembali.' }
        : { bg: 'bg-[#DDD6FE]', title: 'Proyek tidak ditemukan.', detail: 'Tautan ini tidak memiliki proyek yang aktif.' };
    return (
      <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-black">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
          <div role={status === 'error' ? 'alert' : 'status'} className={`w-full max-w-xl border-2 border-black p-7 shadow-[7px_7px_0_#000] sm:p-10 ${state.bg}`}>
            {status === 'loading' && <RefreshCw aria-hidden="true" className="mb-5 size-8 animate-spin motion-reduce:animate-none" />}
            <h1 className="text-3xl font-black">{state.title}</h1>
            <p className="mt-3 font-medium">{state.detail}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {status === 'error' && <button type="button" onClick={() => { setStatus('loading'); void loadData(); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><RefreshCw aria-hidden="true" className="size-4" /> Muat ulang</button>}
              <Link href="/portfolio" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke portofolio</Link>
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
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FDFBF7] text-black selection:bg-[#FACC15] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        <div className="mx-auto mb-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/portfolio" className="inline-flex min-h-11 items-center gap-2 border-b-2 border-black font-black focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke semua proyek</Link>
        </div>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 border-b-2 border-black pb-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
            <div>
              <div className="mb-5 flex flex-wrap gap-3"><Badge variant="amber">{item.category.replace('-', ' ')}</Badge>{item.has_ar && <Badge variant="emerald">Memuat fitur AR</Badge>}<Badge variant="secondary">{item.year}</Badge></div>
              <h1 className="max-w-5xl text-4xl font-black leading-[0.94] tracking-[-0.04em] sm:text-6xl">{item.title}</h1>
            </div>
            <p className="flex items-center gap-2 border-l-4 border-black pl-4 text-base font-black"><School aria-hidden="true" className="size-5 shrink-0" /> {item.school_name}</p>
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border-2 border-black bg-[#F5F2EA] shadow-[7px_7px_0_#000]">
                <Image src={selectedImage || item.cover_image} alt={`Visual proyek ${item.title}`} fill sizes="(max-width: 1024px) 92vw, 65vw" className="object-cover" priority />
              </div>
              {allImages.length > 1 && (
                <div className="mt-5 flex gap-4 overflow-x-auto px-1 pb-3" aria-label="Pilih foto galeri">
                  {allImages.map((imageUrl, index) => (
                    <button key={`${imageUrl}-${index}`} type="button" onClick={() => setSelectedImage(imageUrl)} aria-pressed={selectedImage === imageUrl} aria-label={`Tampilkan foto ${index + 1}`} className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border-2 border-black focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black ${selectedImage === imageUrl ? 'translate-x-1 translate-y-1 shadow-none' : 'shadow-[4px_4px_0_#000]'}`}>
                      <Image src={imageUrl} alt="" fill sizes="112px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="border-2 border-black bg-white p-6 shadow-[6px_6px_0_#000]">
                <h2 className="border-b-2 border-black pb-3 text-xl font-black">Tentang proyek</h2>
                <p className="mt-4 text-sm font-medium leading-7 text-neutral-800">{item.description}</p>
                {item.has_ar && <div className="mt-5 border-2 border-black bg-[#FACC15] p-4 text-sm font-bold">Proyek ini mencantumkan integrasi Augmented Reality pada data portofolio.</div>}
                {item.video_url && <a href={item.video_url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#DDD6FE] px-4 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><Play aria-hidden="true" className="size-4 fill-current" /> Buka video proyek</a>}
              </div>
              <div className="border-2 border-black bg-[#86EFAC] p-6 shadow-[6px_6px_0_#000]">
                <h2 className="text-xl font-black">Bahas pendekatan serupa</h2>
                <p className="mt-3 text-sm font-medium leading-6">Sampaikan kebutuhan, jadwal, dan medium yang ingin digunakan untuk proyek sekolahmu.</p>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-4 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><MessageSquare aria-hidden="true" className="size-5" /> Tanya via WhatsApp</a>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
