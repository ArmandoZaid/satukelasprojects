'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { PublicPartnersSection } from '@/components/public/PublicPartnersSection';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { PublicImpactConceptShowcase } from '@/components/home/PublicImpactConceptShowcase';
import {
  getHomepageContent,
  getPortfolio,
  getServices,
  getSiteSettings,
  getTestimonials,
} from '@/lib/data-service';
import { calculateTestimonialStats } from '@/lib/testimonial-stats';
import { INITIAL_HOMEPAGE_CONTENT } from '@/lib/data/mock-data';
import type {
  CategoryType,
  HomePageContent,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '@/types';
import {
  ArrowRight,
  BookOpen,
  Camera,
  MessageSquare,
  Play,
  RotateCcw,
  ScanLine,
  Smartphone,
  Sparkles,
  Star,
} from 'lucide-react';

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

const serviceColors = [
  'bg-[#F6BF75]',
  'bg-[#F86F64]',
  'bg-[#8766AC] text-white',
  'bg-[#4150B1] text-white',
];

const controlClass =
  'inline-flex min-h-11 items-center justify-center gap-2 border-2 border-black px-5 py-2.5 text-sm font-bold transition-colors hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] active:bg-[#FD5392] active:text-black';

const textLinkClass =
  'inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 decoration-[#FD5392] underline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392]';

export default function HomePage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [homepage, setHomepage] = useState<HomePageContent>(INITIAL_HOMEPAGE_CONTENT);
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryType>('all');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const [heroView, setHeroView] = useState<'preview' | 'crew'>('preview');
  const [activeCrewIndex, setActiveCrewIndex] = useState<number>(0);
  const [activeTopicIndex, setActiveTopicIndex] = useState<number>(0);

  const testimonialStats = useMemo(
    () => calculateTestimonialStats(testimonials),
    [testimonials]
  );

  const loadData = async (showLoading = true) => {
    if (showLoading) setStatus('loading');
    try {
      const [nextSettings, nextServices, nextPortfolio, nextHomepage, nextTestimonials] =
        await Promise.all([
          getSiteSettings(),
          getServices(),
          getPortfolio(),
          getHomepageContent(),
          getTestimonials(),
        ]);
      setSettings(nextSettings);
      setServices(nextServices);
      setPortfolio(nextPortfolio);
      if (nextHomepage) {
        setHomepage(nextHomepage);
      }
      setTestimonials(nextTestimonials || []);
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

  const waNumber =
    settings?.whatsapp_number?.replace(/\D/g, '') || '6281234567890';
  const defaultWaUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Halo Satukelas Projects, saya ingin konsultasi tentang buku tahunan atau produksi visual sekolah.'
  )}`;

  const filteredPortfolio = (
    activeCategory === 'all'
      ? portfolio
      : portfolio.filter((item) => item.category === activeCategory)
  ).slice(0, 6);

  const crewList = homepage.hero_crew_profiles || [];
  const currentCrew = crewList[activeCrewIndex] || crewList[0] || {
    id: 'photographer',
    title: 'Fotografer & Pencahayaan',
    roleBadge: 'Kru Lapangan',
    variant: 'photographer' as const,
    badgeColor: 'bg-[#FFBD12]',
    quote:
      'Sesi foto angkatan, konsep candid, dan lighting studio portabel dibawa langsung ke sekolah.',
    points: [
      'Foto kelas & perorangan',
      'Pengarahan pose natural',
      'Lighting studio profesional',
    ],
  };

  const topicList = homepage.consultation_topics || [];
  const currentTopic = topicList[activeTopicIndex] || topicList[0] || {
    id: 'biaya',
    tag: 'Biaya per Siswa',
    bubble:
      'Ingin tahu simulasi biaya per siswa? Sebutkan perkiraan jumlah angkatanmu, kami bantu hitungkan paketnya.',
    buttonText: 'Tanya Perhitungan Biaya',
    waMessage:
      'Halo Satukelas Projects, saya ingin simulasi estimasi biaya buku tahunan untuk sekolah kami.',
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 pt-20 md:pt-24">
        {/* HERO SECTION */}
        <section className="border-b-2 border-black">
          <div className="mx-auto grid max-w-7xl lg:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]">
            <div className="flex flex-col justify-between px-4 py-12 sm:px-6 sm:py-16 lg:min-h-[42rem] lg:border-r-2 lg:border-black lg:px-10 lg:py-20">
              <div>
                <p className="mb-6 max-w-max border border-black bg-[#F6BF75] px-3 py-1.5 text-xs font-bold sm:text-sm">
                  {homepage.hero_badge || 'Produksi visual untuk kebutuhan sekolah'}
                </p>
                <h1 className="max-w-4xl text-[clamp(3rem,8vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.065em]">
                  {homepage.hero_title}{' '}
                  {homepage.hero_title_highlight && (
                    <span className="text-[#D77185]">
                      {homepage.hero_title_highlight}
                    </span>
                  )}
                </h1>
                <p className="mt-8 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">
                  {homepage.hero_subtitle}
                </p>
              </div>
              <div>
                <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={defaultWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${controlClass} bg-[#FD5392]`}
                  >
                    <MessageSquare aria-hidden="true" className="size-5" />{' '}
                    {homepage.hero_whatsapp_label || 'Tanya via WhatsApp'}
                  </a>
                  <Link
                    href="/portfolio"
                    className={`${controlClass} bg-white`}
                  >
                    {homepage.hero_portfolio_label || 'Lihat portofolio'}{' '}
                    <ArrowRight aria-hidden="true" className="size-5" />
                  </Link>
                </div>
                <div className="mt-8 flex items-center gap-3.5 border-2 border-black bg-[#F8F6EF] p-3.5 shadow-[4px_4px_0px_0px_#000]">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-full border-2 border-black bg-[#FFBD12]">
                    <CharacterPerson
                      variant="raise-hand"
                      className="h-auto w-full translate-y-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#D77185]">
                      {homepage.hero_quote_badge || 'Konsultasi Konsep'}
                    </p>
                    <p className="text-xs font-bold text-black sm:text-sm leading-snug">
                      {homepage.hero_quote_text}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid min-h-[30rem] grid-rows-[auto_1fr_auto] bg-[#F86F64] lg:min-h-[42rem]">
              <div className="grid grid-cols-2 border-b-2 border-black bg-white">
                <button
                  type="button"
                  onClick={() => setHeroView('preview')}
                  className={`py-3.5 px-3 text-center text-xs sm:text-sm font-extrabold uppercase tracking-wider border-r-2 border-black transition-all ${
                    heroView === 'preview'
                      ? 'bg-[#FD5392] text-black'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-white hover:text-black'
                  }`}
                >
                  Hasil Cetak & AR
                </button>
                <button
                  type="button"
                  onClick={() => setHeroView('crew')}
                  className={`py-3.5 px-3 text-center text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all ${
                    heroView === 'crew'
                      ? 'bg-[#FFBD12] text-black'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-white hover:text-black'
                  }`}
                >
                  Kru Kreatif ({currentCrew.roleBadge})
                </button>
              </div>

              {heroView === 'preview' ? (
                <div className="relative m-4 flex min-h-[22rem] flex-col justify-between overflow-hidden border-2 border-black bg-white sm:m-6 lg:m-8 lg:mb-4">
                  <div className="relative min-h-[18rem] flex-1 overflow-hidden">
                    <Image
                      src={
                        homepage.hero_book_image ||
                        'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop'
                      }
                      alt={
                        homepage.hero_book_alt ||
                        'Foto referensi buku terbuka untuk menggambarkan proses penyusunan buku tahunan'
                      }
                      fill
                      priority
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setHeroView('crew')}
                      className="group absolute right-3 top-3 z-10 flex items-center gap-2 border-2 border-black bg-[#F8F6EF] px-3 py-2 text-left shadow-[3px_3px_0px_0px_#000] transition-transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <div className="size-8 shrink-0 overflow-hidden rounded-full border-2 border-black bg-[#FFBD12]">
                        <CharacterPerson
                          variant="raise-hand"
                          className="h-auto w-full translate-y-1"
                        />
                      </div>
                      <div>
                        <span className="block text-[10px] font-black uppercase text-[#FD5392]">
                          Kru Produksi
                        </span>
                        <span className="block text-xs font-bold leading-tight group-hover:underline">
                          Kenalan dengan tim
                        </span>
                      </div>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 border-t-2 border-black bg-white text-center text-xs font-bold sm:text-sm">
                    <span className="border-r-2 border-black px-2 py-3">
                      Konsep
                    </span>
                    <span className="border-r-2 border-black px-2 py-3">
                      Produksi
                    </span>
                    <span className="px-2 py-3">Final</span>
                  </div>
                </div>
              ) : (
                <div className="m-4 flex flex-col justify-between border-2 border-black bg-[#F8F6EF] p-4 sm:m-6 sm:p-6 lg:m-8 lg:mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
                    <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600">
                      Pilih Tim Produksi:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {crewList.map((crew, idx) => (
                        <button
                          key={crew.id || idx}
                          type="button"
                          onClick={() => setActiveCrewIndex(idx)}
                          className={`border-2 border-black px-3 py-1.5 text-xs font-bold transition-all ${
                            activeCrewIndex === idx
                              ? `${crew.badgeColor || 'bg-[#FD5392]'} text-black shadow-[2px_2px_0px_0px_#000]`
                              : 'bg-white hover:bg-neutral-100'
                          }`}
                        >
                          {crew.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="my-auto grid items-center gap-6 sm:grid-cols-[1fr_auto] py-4">
                    <div className="space-y-3">
                      <div className="inline-block border-2 border-black bg-white px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0px_0px_#000]">
                        {currentCrew.title}
                      </div>
                      <div className="relative border-2 border-black bg-white p-3.5 text-xs sm:text-sm font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
                        <p>&ldquo;{currentCrew.quote}&rdquo;</p>
                        <div className="absolute -bottom-2 left-6 size-3 rotate-45 border-b-2 border-r-2 border-black bg-white" />
                      </div>
                      <div className="pt-2">
                        <p className="text-[11px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                          Tanggung Jawab Utama:
                        </p>
                        <ul className="space-y-1.5 text-xs">
                          {currentCrew.points?.map((point, i) => (
                            <li
                              key={i}
                              className="flex items-center gap-2 font-bold text-neutral-800"
                            >
                              <span className="size-2 border border-black bg-[#FD5392]" />
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="flex justify-center sm:justify-end">
                      <div className="h-52 w-40 sm:h-64 sm:w-48 flex items-end justify-center">
                        <CharacterPerson
                          variant={
                            (currentCrew.variant as
                              | 'photographer'
                              | 'editor'
                              | 'director') || 'photographer'
                          }
                          className="h-full w-full object-contain translate-y-[2px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t-2 border-black pt-3 text-xs">
                    <span className="font-semibold text-neutral-700">
                      Pilih tab peran di atas untuk melihat tugas kru
                    </span>
                    <button
                      type="button"
                      onClick={() => setHeroView('preview')}
                      className="font-bold underline decoration-2 decoration-[#FD5392] hover:text-[#FD5392]"
                    >
                      Lihat foto buku
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-[3.5rem_1fr] border-t-2 border-black bg-white">
                <div className="flex items-center justify-center border-r-2 border-black bg-[#FD5392]">
                  <BookOpen aria-hidden="true" className="size-6" />
                </div>
                <p className="p-4 text-sm font-semibold leading-6 sm:p-5 sm:text-base">
                  {homepage.hero_footer_note ||
                    'Format editorial untuk menyimpan foto, pesan, dan cerita angkatan.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* MARQUEE SECTION */}
        {homepage.marquee_enabled && homepage.marquee_items?.length > 0 && (
          <div
            className="homepage-marquee relative overflow-hidden whitespace-nowrap border-b-2 border-black bg-[#FFBD12] py-2.5"
            role="region"
            aria-label="Informasi layanan Satukelas Projects"
          >
            <div className="homepage-marquee-track flex w-max items-center text-xs font-black uppercase tracking-wider sm:text-sm">
              {[0, 1].map((copyIndex) => (
                <div
                  key={copyIndex}
                  className="flex shrink-0 items-center gap-8 pr-8"
                  aria-hidden={copyIndex === 1}
                >
                  {homepage.marquee_items.map((item, itemIndex) => (
                    <span
                      key={`${copyIndex}-${itemIndex}`}
                      className="flex items-center gap-8"
                    >
                      <span>{item}</span>
                      <span aria-hidden="true">*</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* IMPACT & CREATIVE CONCEPT SHOWCASE */}
        <PublicImpactConceptShowcase whatsappNumber={waNumber} />

        {status === 'error' && (
          <section
            className="border-b-2 border-black bg-[#F86F64] px-4 py-8 sm:px-6"
            role="alert"
          >
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold">
                  Data homepage belum berhasil dimuat
                </h2>
                <p className="mt-1 leading-7">
                  Periksa koneksi lalu coba lagi. Tautan konsultasi tetap dapat
                  digunakan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadData()}
                className={`${controlClass} bg-white`}
              >
                <RotateCcw aria-hidden="true" className="size-4" /> Muat ulang
                data
              </button>
            </div>
          </section>
        )}

        {/* AR SECTION */}
        {homepage.ar_section_enabled && settings?.ar_feature_active !== false && (
          <section className="border-b-2 border-black">
            <div className="mx-auto grid max-w-7xl lg:grid-cols-[minmax(20rem,0.82fr)_minmax(0,1.18fr)]">
              <div className="order-2 border-t-2 border-black bg-[#4150B1] p-4 sm:p-8 lg:order-1 lg:border-r-2 lg:border-t-0 lg:p-10">
                <div className="mx-auto max-w-md border-2 border-black bg-white p-3">
                  <div className="relative aspect-[4/5] overflow-hidden border-2 border-black bg-white">
                    <Image
                      src={
                        homepage.ar_scan_image ||
                        'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=900&auto=format&fit=crop'
                      }
                      alt={
                        homepage.ar_scan_image_alt ||
                        'Foto referensi rak buku untuk ilustrasi pemindaian konten AR'
                      }
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 90vw, 32vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-6 border-2 border-[#FD5392]">
                      <span className="absolute -left-1 -top-1 size-4 border-2 border-black bg-[#FD5392]" />
                      <span className="absolute -bottom-1 -right-1 size-4 border-2 border-black bg-[#FD5392]" />
                    </div>
                    <div className="absolute inset-x-4 bottom-4 border-2 border-black bg-white p-3">
                      <p className="flex items-center gap-2 text-xs font-bold sm:text-sm">
                        <ScanLine aria-hidden="true" className="size-5 shrink-0" />{' '}
                        Arahkan kamera ke penanda AR
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mx-auto mt-4 max-w-md border-2 border-black bg-[#F8F6EF] p-3.5 shadow-[4px_4px_0px_0px_#000]">
                  <div className="flex items-start gap-3">
                    <div className="size-11 shrink-0 overflow-hidden rounded-full border-2 border-black bg-white">
                      <CharacterPerson
                        variant="thoughtful"
                        className="h-auto w-full translate-y-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-black uppercase tracking-wider text-[#4150B1]">
                        {homepage.ar_card_badge || 'Interaksi AR Satukelas'}
                      </p>
                      <p className="text-xs font-bold leading-snug">
                        {homepage.ar_card_text}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 px-4 py-14 sm:px-6 sm:py-20 lg:order-2 lg:px-12 lg:py-24">
                <p className="mb-6 max-w-max border border-black bg-[#FD5392] px-3 py-1.5 text-xs font-bold sm:text-sm">
                  {homepage.ar_badge || 'Fitur buku tahunan AR'}
                </p>
                <h2 className="max-w-3xl text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[0.96] tracking-[-0.055em]">
                  {homepage.ar_title}
                </h2>
                <p className="mt-7 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">
                  {homepage.ar_subtitle}
                </p>
                <div className="mt-10 grid border-2 border-black sm:grid-cols-2">
                  <div className="border-b-2 border-black p-5 sm:border-b-0 sm:border-r-2">
                    <Smartphone
                      aria-hidden="true"
                      className="mb-5 size-7 text-[#4150B1]"
                    />
                    <h3 className="font-bold">{homepage.ar_feature_1_title}</h3>
                    <p className="mt-2 text-sm leading-6">
                      {homepage.ar_feature_1_desc}
                    </p>
                  </div>
                  <div className="bg-[#F6BF75] p-5">
                    <Play aria-hidden="true" className="mb-5 size-7" />
                    <h3 className="font-bold">{homepage.ar_feature_2_title}</h3>
                    <p className="mt-2 text-sm leading-6">
                      {homepage.ar_feature_2_desc}
                    </p>
                  </div>
                </div>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href="/ar-demo"
                    className={`${controlClass} bg-[#FD5392] text-white`}
                  >
                    <Sparkles aria-hidden="true" className="size-5" />{' '}
                    Coba Demo WebAR Sekarang
                  </Link>
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                      'Halo Satukelas Projects, saya ingin melihat alur demo AR.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${controlClass} bg-white`}
                  >
                    <Camera aria-hidden="true" className="size-5" />{' '}
                    {homepage.ar_cta_label || 'Tanyakan demo AR'}
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* LAYANAN SECTION */}
        <section
          className="border-b-2 border-black px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
          id="layanan"
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 border-b-2 border-black pb-8 md:grid-cols-[0.65fr_1.35fr] md:items-end">
              <p className="max-w-xs text-sm font-semibold leading-6">
                {homepage.services_badge ||
                  'Pilih medium yang dibutuhkan untuk proyek sekolah.'}
              </p>
              <div>
                <h2 className="text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.055em]">
                  {homepage.services_title || 'Layanan produksi'}
                </h2>
                <p className="mt-4 max-w-2xl leading-7">
                  {homepage.services_subtitle}
                </p>
              </div>
            </div>
            {status === 'loading' ? (
              <DataState
                title="Memuat katalog layanan..."
                detail="Data layanan sedang diambil dari penyimpanan."
                loading
              />
            ) : status === 'ready' && services.length === 0 ? (
              <DataState
                title="Katalog layanan belum tersedia"
                detail="Hubungi tim melalui WhatsApp untuk membahas kebutuhan produksi sekolah."
              />
            ) : status === 'ready' ? (
              <div className="mt-10 border-x-2 border-t-2 border-black">
                {services.map((service, index) => (
                  <article
                    key={service.id}
                    className="grid border-b-2 border-black bg-white md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]"
                  >
                    <div className="relative min-h-64 border-b-2 border-black bg-white md:min-h-72 md:border-b-0 md:border-r-2">
                      <Image
                        src={
                          service.image_url ||
                          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop'
                        }
                        alt={`Foto referensi untuk kategori layanan ${service.title}`}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-col p-5 sm:p-7 lg:p-9">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <span
                          className={`border border-black px-3 py-1.5 text-xs font-bold ${
                            serviceColors[index % serviceColors.length]
                          }`}
                        >
                          Layanan {String(index + 1).padStart(2, '0')}
                        </span>
                        {service.badge && (
                          <span className="border border-black bg-white px-3 py-1.5 text-xs font-semibold text-black">
                            {service.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-6 text-2xl font-bold leading-tight sm:text-3xl">
                        {service.title}
                      </h3>
                      <p className="mt-2 font-semibold">{service.tagline}</p>
                      <p className="mt-5 line-clamp-4 text-sm leading-6">
                        {service.description}
                      </p>
                      <div className="mt-7 flex flex-col gap-2 border-t border-black pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <Link
                          href={`/services/${service.slug}`}
                          className={textLinkClass}
                        >
                          Rincian layanan{' '}
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                        <a
                          href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                            `Halo Satukelas Projects, saya ingin bertanya tentang ${service.title}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={textLinkClass}
                        >
                          Tanya di WA
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* PORTOFOLIO SECTION */}
        <section
          className="border-b-2 border-black bg-[#F6BF75] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
          id="portofolio"
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(28rem,1.15fr)] lg:items-end">
              <div>
                <p className="mb-5 text-sm font-semibold">
                  {homepage.portfolio_badge || 'Arsip proyek berdasarkan medium'}
                </p>
                <h2 className="text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.055em]">
                  {homepage.portfolio_title || 'Pilah berdasarkan kategori'}
                </h2>
              </div>
              <div
                className="grid grid-cols-2 border-l-2 border-t-2 border-black sm:grid-cols-3"
                aria-label="Filter kategori portofolio"
              >
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    aria-pressed={activeCategory === category.id}
                    className={`min-h-12 border-b-2 border-r-2 border-black px-3 py-2 text-sm font-bold transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#FD5392] ${
                      activeCategory === category.id
                        ? 'bg-black text-white'
                        : 'bg-white hover:bg-[#FD5392] active:bg-[#F86F64]'
                    }`}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </div>
            {status === 'loading' ? (
              <DataState
                title="Memuat arsip portofolio..."
                detail="Daftar proyek sedang disiapkan."
                loading
              />
            ) : status === 'ready' && filteredPortfolio.length === 0 ? (
              <DataState
                title="Belum ada proyek pada kategori ini"
                detail="Pilih kategori lain atau buka halaman portofolio untuk melihat arsip yang tersedia."
              />
            ) : status === 'ready' ? (
              <div className="mt-10 grid border-l-2 border-t-2 border-black md:grid-cols-2 lg:grid-cols-3">
                {filteredPortfolio.map((item) => (
                  <article
                    key={item.id}
                    className="flex min-w-0 flex-col border-b-2 border-r-2 border-black bg-white"
                  >
                    <div className="relative aspect-[4/3] border-b-2 border-black bg-white">
                      <Image
                        src={
                          item.cover_image ||
                          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=900&auto=format&fit=crop'
                        }
                        alt={`Foto referensi visual untuk kategori ${categoryLabels[item.category]}`}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-200 hover:scale-[1.02]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex flex-wrap gap-2">
                        <span className="border border-black bg-[#8766AC] px-2.5 py-1 text-xs font-bold text-white">
                          {categoryLabels[item.category]}
                        </span>
                        {item.has_ar && (
                          <span className="border border-black bg-[#FD5392] px-2.5 py-1 text-xs font-bold">
                            Memuat fitur AR
                          </span>
                        )}
                      </div>
                      <p className="mt-5 text-xs font-bold text-neutral-700">
                        {item.school_name}
                      </p>
                      <h3 className="mt-1 text-xl font-bold leading-tight">
                        {item.title}
                      </h3>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-800">
                        {item.description}
                      </p>
                      <Link
                        href={`/portfolio/${item.slug}`}
                        className={`${textLinkClass} mt-5 border-t border-black pt-4`}
                      >
                        Buka rincian proyek{' '}
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
            <div className="mt-10 flex justify-end">
              <Link
                href="/portfolio"
                className={`${controlClass} bg-white`}
              >
                {homepage.portfolio_cta_label || 'Buka semua portofolio'}{' '}
                <ArrowRight aria-hidden="true" className="size-5" />
              </Link>
            </div>
          </div>
        </section>

        <PublicPartnersSection />

        {/* TESTIMONIALS SECTION */}
        {testimonials.length > 0 && (
          <section className="border-b-2 border-black bg-[#F8F6EF] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-2 border-black pb-8">
                <div>
                  <div className="inline-block border-2 border-black bg-[#FFBD12] px-3 py-1 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] mb-4">
                    Ulasan Klien Nyata
                  </div>
                  <h2 className="text-[clamp(2rem,5vw,4rem)] font-black leading-[0.95] tracking-[-0.05em] text-black">
                    Apa Kata Panitia & Sekolah
                  </h2>
                  <p className="mt-4 max-w-2xl text-base text-neutral-700 font-medium sm:text-lg">
                    Pengalaman nyata panitia buku tahunan sekolah dan tim kesiswaan saat berkolaborasi bersama Satukelas Projects.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-1.5 border-2 border-black bg-white px-3.5 py-2 shadow-[2px_2px_0px_0px_#000] rounded-[2px]">
                    <Star className="size-4 fill-[#FFBD12] stroke-black stroke-[1.5]" aria-hidden="true" />
                    <span className="text-sm font-black text-black">
                      {testimonialStats.average} / 5.0 Rating Rata-rata
                    </span>
                  </div>
                  <div className="border-2 border-black bg-[#FFBD12] px-3.5 py-2 shadow-[2px_2px_0px_0px_#000] rounded-[2px]">
                    <span className="text-xs font-black text-black">
                      {testimonialStats.count} Ulasan Terverifikasi
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testimonials.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-4 mb-4">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`size-4 stroke-black stroke-[1.5] ${
                                idx < item.rating
                                  ? 'fill-[#FFC93E] text-[#FFC93E]'
                                  : 'fill-neutral-200 text-neutral-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="border border-black bg-[#F8F6EF] px-2 py-0.5 text-[11px] font-black uppercase text-black">
                          Angkatan {item.year}
                        </span>
                      </div>

                      <div className="relative mb-6">
                        <p className="text-sm sm:text-base font-medium leading-relaxed text-neutral-800 italic">
                          “{item.quote}”
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 border-t-2 border-black pt-4">
                      <div className="relative size-12 shrink-0 overflow-hidden border-2 border-black bg-[#FD5392] shadow-[2px_2px_0px_0px_#000]">
                        {item.avatar ? (
                          <Image
                            src={item.avatar}
                            alt={item.author}
                            fill
                            sizes="48px"
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-base font-black text-white">
                            {item.author.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-black text-black">
                          {item.author}
                        </h3>
                        <p className="truncate text-xs font-bold text-[#FD5392]">
                          {item.role}
                        </p>
                        <p className="truncate text-xs font-medium text-neutral-600">
                          {item.school}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* KONSULTASI SECTION */}
        <section className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto grid max-w-7xl border-2 border-black lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
            <div className="bg-black p-7 text-white sm:p-10 lg:p-14">
              <p className="text-sm font-semibold text-[#F6BF75]">
                {homepage.consultation_badge || 'Bawa brief yang sudah ada'}
              </p>
              <h2 className="mt-6 max-w-4xl text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.055em]">
                {homepage.consultation_title || 'Bahas kebutuhan proyek sekolahmu.'}
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">
                {homepage.consultation_subtitle}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                    currentTopic.waMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-white bg-[#FD5392] px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] active:bg-[#F86F64]"
                >
                  <MessageSquare aria-hidden="true" className="size-5" />{' '}
                  {currentTopic.buttonText}
                </a>
                <Link
                  href="/contact"
                  className="inline-flex min-h-11 items-center justify-center border-2 border-white bg-black px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] active:bg-[#F6BF75] active:text-black"
                >
                  {homepage.consultation_form_label || 'Gunakan formulir kontak'}
                </Link>
              </div>
            </div>

            <div className="grid min-h-64 grid-rows-[auto_1fr_auto] border-t-2 border-black bg-[#F8F6EF] lg:border-l-2 lg:border-t-0">
              <div className="border-b-2 border-black bg-white p-3.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-neutral-600 mb-2">
                  Pilih topik konsultasi:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {topicList.map((topic, idx) => (
                    <button
                      key={topic.id || idx}
                      type="button"
                      onClick={() => setActiveTopicIndex(idx)}
                      className={`border-2 border-black px-2.5 py-1 text-xs font-bold transition-all ${
                        activeTopicIndex === idx
                          ? 'bg-[#FD5392] text-black shadow-[2px_2px_0px_0px_#000]'
                          : 'bg-[#F8F6EF] hover:bg-neutral-100'
                      }`}
                    >
                      {topic.tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between overflow-hidden px-6 pt-5 pb-0">
                <div className="relative mb-2 border-2 border-black bg-white p-3 text-xs sm:text-sm font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
                  <p>&ldquo;{currentTopic.bubble}&rdquo;</p>
                  <div className="absolute -bottom-2 left-8 size-3 rotate-45 border-b-2 border-r-2 border-black bg-white" />
                </div>
                <div className="flex items-end justify-center">
                  <CharacterPerson
                    variant="presenting"
                    className="h-auto w-full max-w-[15.5rem] translate-y-[2px]"
                  />
                </div>
              </div>

              <div className="border-t-2 border-black bg-white px-6 py-3.5 text-xs font-bold flex items-center justify-between">
                <span>
                  {homepage.consultation_status_label ||
                    'Konsultasi online via WhatsApp'}
                </span>
                <span className="flex items-center gap-1.5 text-[#FD5392]">
                  <span className="size-2 rounded-full bg-[#FD5392] animate-pulse" />{' '}
                  Respon Cepat
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function DataState({
  title,
  detail,
  loading = false,
}: {
  title: string;
  detail: string;
  loading?: boolean;
}) {
  return (
    <div
      className="mt-10 border-2 border-black bg-white p-6"
      role={loading ? 'status' : undefined}
    >
      <h3 className="font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6">{detail}</p>
    </div>
  );
}
