'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, MessageSquare, Play, School, Image as ImageIcon, Quote } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { PortfolioVideoPlayer } from '@/components/portfolio/PortfolioVideoPlayer';
import type { PortfolioItem, SiteSettings } from '@/types';
import { buildWhatsappUrl, contactCtaLabel, whatsappLinkProps } from '@/lib/public-contact';

const focusClass = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#4150B1]';

type PortfolioDetailClientProps = {
  item: PortfolioItem;
  settings: SiteSettings | null;
};

export default function PortfolioDetailClient({ item, settings }: PortfolioDetailClientProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(item.cover_image || null);
  const [activeMediaTab, setActiveMediaTab] = useState<'gallery' | 'video'>('gallery');
  const [failedImages, setFailedImages] = useState<{
    hero: Record<string, boolean>;
    thumb: Record<string, boolean>;
  }>({ hero: {}, thumb: {} });

  const waLink = whatsappLinkProps(buildWhatsappUrl(settings?.whatsapp_number, `Halo Satukelas Projects, saya ingin membahas proyek ${item.title}.`));
  const allImages = [item.cover_image, ...(item.gallery_images || [])].filter(
    (url, index, arr): url is string => Boolean(url) && arr.indexOf(url) === index,
  );
  const activeImage = selectedImage || item.cover_image || allImages[0] || '';
  const hasActiveImageError = Boolean(activeImage && failedImages.hero[activeImage]);

  const markImageFailed = (context: 'hero' | 'thumb', url: string) => {
    setFailedImages((prev) =>
      prev[context][url]
        ? prev
        : { ...prev, [context]: { ...prev[context], [url]: true } },
    );
  };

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
              {/* Media Mode Tabs (Foto Galeri vs Video Showreel) */}
              <div className="mb-4 flex items-center justify-between gap-3">
                {item.video_url ? (
                  <div
                    role="tablist"
                    aria-label="Pilihan tampilan media proyek"
                    className="inline-flex rounded-[3px] border-2 border-black bg-white p-1 shadow-[2px_2px_0px_#000]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeMediaTab === 'gallery'}
                      onClick={() => setActiveMediaTab('gallery')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-[2px] transition-colors ${
                        activeMediaTab === 'gallery'
                          ? 'bg-[#00C6AE] text-black border border-black font-black'
                          : 'text-neutral-700 hover:text-black hover:bg-neutral-100'
                      }`}
                    >
                      <ImageIcon className="size-3.5" />
                      Foto Galeri ({allImages.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeMediaTab === 'video'}
                      onClick={() => setActiveMediaTab('video')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-[2px] transition-colors ${
                        activeMediaTab === 'video'
                          ? 'bg-[#FFBD12] text-black border border-black font-black'
                          : 'text-neutral-700 hover:text-black hover:bg-neutral-100'
                      }`}
                    >
                      <Play className="size-3.5 fill-current" />
                      Video Showreel
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-neutral-600">
                    Foto Dokumentasi ({allImages.length} visual)
                  </span>
                )}
              </div>

              {/* Main Media Container */}
              {activeMediaTab === 'video' && item.video_url ? (
                <PortfolioVideoPlayer videoUrl={item.video_url} title={item.title} />
              ) : (
                <>
                  <div className="relative flex h-[min(70svh,32rem)] w-full items-center justify-center overflow-hidden rounded-[4px] border-2 border-black bg-neutral-100 shadow-[4px_4px_0px_0px_#000] sm:h-[34rem] lg:h-[min(70vh,38rem)]">
                    {!activeImage ? (
                      <p className="px-6 text-center text-sm font-bold text-neutral-600">
                        Visual proyek belum tersedia.
                      </p>
                    ) : hasActiveImageError ? (
                      <div role="status" className="flex flex-col items-center justify-center gap-2 px-6 text-center text-neutral-700">
                        <ImageIcon aria-hidden="true" className="size-8 text-neutral-500" />
                        <p className="text-sm font-bold text-black">Gambar gagal dimuat.</p>
                        {allImages.length > 1 && (
                          <p className="text-xs font-medium text-neutral-600">Silakan pilih foto lain pada galeri di bawah.</p>
                        )}
                      </div>
                    ) : (
                      <Image
                        key={activeImage}
                        src={activeImage}
                        alt={`Visual proyek ${item.title}`}
                        fill
                        sizes="(max-width: 1023px) 92vw, (max-width: 1279px) 62vw, 800px"
                        className="object-contain"
                        preload={activeImage === allImages[0]}
                        fetchPriority={activeImage === allImages[0] ? 'high' : undefined}
                        loading="eager"
                        onError={() => markImageFailed('hero', activeImage)}
                      />
                    )}
                  </div>
                  {allImages.length > 1 && (
                    <div className="mt-4 border-2 border-black bg-[#F6BF75] p-3 shadow-[2px_2px_0px_#000]">
                      <p className="mb-3 text-sm font-bold">Galeri / Pilih foto</p>
                      <div className="flex gap-3 overflow-x-auto pb-2" aria-label="Pilih foto galeri">
                        {allImages.map((imageUrl, index) => {
                          const isActive = activeImage === imageUrl;
                          const isThumbFailed = Boolean(failedImages.thumb[imageUrl]);
                          return (
                            <button
                              key={`${imageUrl}-${index}`}
                              type="button"
                              onClick={() => setSelectedImage(imageUrl)}
                              aria-pressed={isActive}
                              aria-label={`Tampilkan foto ${index + 1}`}
                              className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-[2px] border-2 border-black bg-white ${focusClass} ${isActive ? 'ring-4 ring-[#4150B1] ring-offset-2' : 'opacity-75 hover:opacity-100'}`}
                            >
                              {isThumbFailed ? (
                                <span className="flex h-full w-full flex-col items-center justify-center gap-1 bg-neutral-100 px-1 text-center text-[10px] font-bold text-neutral-700">
                                  <ImageIcon aria-hidden="true" className="size-4" />
                                  Gagal
                                </span>
                              ) : (
                                <Image
                                  src={imageUrl}
                                  alt=""
                                  fill
                                  sizes="112px"
                                  className="object-cover"
                                  onError={() => markImageFailed('thumb', imageUrl)}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <aside className="min-w-0 space-y-5 lg:col-span-4">
              <div className="rounded-[4px] border-2 border-black bg-white p-6 shadow-[3px_3px_0px_#000]">
                <p className="text-sm font-bold">01 / Ringkasan</p>
                <h2 className="mt-2 border-b-2 border-black pb-3 text-2xl font-bold">Tentang proyek</h2>
                <p className="mt-4 text-sm font-medium leading-7 text-neutral-800">{item.description}</p>
                {item.has_ar && <div className="mt-5 border-2 border-black bg-[#F6BF75] p-4 text-sm font-semibold shadow-[2px_2px_0px_#000]">Proyek ini mencantumkan integrasi Augmented Reality pada data portofolio.</div>}
                {item.video_url && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMediaTab('video');
                      window.scrollTo({ top: 320, behavior: 'smooth' });
                    }}
                    className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-[#8766AC] px-4 py-3 text-sm font-bold text-white hover:bg-[#4150B1] shadow-[2px_2px_0px_#000] ${focusClass}`}
                  >
                    <Play aria-hidden="true" className="size-4 fill-current" />
                    Putar video showreel
                  </button>
                )}
              </div>

              {item.client_feedback && (
                <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-6 shadow-[3px_3px_0px_#000]">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold">02 / Kesan Panitia</p>
                    <Quote className="size-5 text-[#FD5392] rotate-180" aria-hidden="true" />
                  </div>
                  <h2 className="mt-2 border-b-2 border-black pb-3 text-2xl font-bold">Ulasan Klien</h2>
                  <blockquote className="mt-4 text-sm font-medium italic leading-relaxed text-neutral-800">
                    &ldquo;{item.client_feedback}&rdquo;
                  </blockquote>
                  <p className="mt-3 text-xs font-bold text-neutral-600">
                    — Panitia Buku Tahunan {item.school_name}
                  </p>
                </div>
              )}

              <div className="rounded-[4px] border-2 border-black bg-[#FD5392] p-6">
                <p className="text-sm font-bold">{item.client_feedback ? '03 / Kontak' : '02 / Kontak'}</p>
                <h2 className="mt-2 text-2xl font-bold">Bahas pendekatan serupa</h2>
                <p className="mt-3 text-sm font-medium leading-6">Sampaikan kebutuhan, jadwal, dan medium yang ingin digunakan untuk proyek sekolahmu.</p>
                <a {...waLink} className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-black px-4 py-3 text-sm font-bold text-white hover:bg-[#4150B1] ${focusClass}`}><MessageSquare aria-hidden="true" className="size-5" /> {contactCtaLabel(waLink, 'Tanya via WhatsApp')}</a>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
