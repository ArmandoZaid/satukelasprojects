'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import {
  Building2,
  MapPin,
  BookOpen,
  Sparkles,
  Camera,
  Video,
  Palette,
  MessageSquare,
  Check,
  ChevronRight,
  Map,
  Compass,
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { PortfolioVideoPlayer } from '@/components/portfolio/PortfolioVideoPlayer';
import { buildWhatsappUrl, contactCtaLabel, whatsappLinkProps } from '@/lib/public-contact';
import {
  IMPACT_METRICS,
  DEFAULT_CONCEPT_CATEGORIES,
  type ConceptCategory,
  MetricInfo,
  ConceptItem,
} from './impact-concept-data';

export interface ImpactConceptShowcaseProps {
  concepts?: ConceptItem[];
  categories?: ConceptCategory[];
  whatsappNumber?: string;
  className?: string;
}

const focusStyle =
  'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#4150B1]';

const METRIC_ICONS: Record<string, React.ReactNode> = {
  schools: <Building2 aria-hidden="true" className="size-6 text-black" />,
  cities: <MapPin aria-hidden="true" className="size-6 text-black" />,
  yearbooks: <BookOpen aria-hidden="true" className="size-6 text-black" />,
  concepts: <Sparkles aria-hidden="true" className="size-6 text-black" />,
};

export function ImpactConceptShowcase({
  whatsappNumber,
  className = '',
  concepts = [],
  categories = DEFAULT_CONCEPT_CATEGORIES,
}: ImpactConceptShowcaseProps) {
  // Metric Interactive State
  const [selectedMetricKey, setSelectedMetricKey] = useState<string>('schools');

  // Concept Interactive State
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeConceptId, setActiveConceptId] = useState<string>('');
  const [selectionRevision, setSelectionRevision] = useState(0);

  // Filtered concepts based on category
  const filteredConcepts = useMemo(() => {
    if (activeCategory === 'all') return concepts;
    return concepts.filter((item) => item.category === activeCategory);
  }, [activeCategory, concepts]);

  // Active concept object
  const activeConcept = useMemo(() => {
    const found = filteredConcepts.find((c) => c.id === activeConceptId);
    if (found) return found;
    return filteredConcepts[0];
  }, [filteredConcepts, activeConceptId]);

  // Active metric info
  const activeMetric: MetricInfo = IMPACT_METRICS[selectedMetricKey] || IMPACT_METRICS.schools;

  // Consultation WhatsApp Link for Active Concept
  const waConceptUrl = useMemo(() => {
    if (!activeConcept) return null;
    const text = `Halo Satukelas Projects, saya tertarik dengan konsep "${activeConcept.title}" (${activeConcept.categoryLabel}) untuk buku tahunan sekolah kami. Boleh diskusi teknis dan jadwal pemotretannya?`;
    return buildWhatsappUrl(whatsappNumber, text);
  }, [activeConcept, whatsappNumber]);

  const handleCategoryChange = (catId: string) => {
    setActiveCategory(catId);
    setActiveConceptId('');
    setSelectionRevision((revision) => revision + 1);
  };

  const handleConceptSelect = (conceptId: string) => {
    setActiveConceptId(conceptId);
    setSelectionRevision((revision) => revision + 1);
  };

  return (
    <section
      aria-label="Pencapaian dan Skala Produksi Satukelas Projects"
      className={`border-b-2 border-black bg-[#F8F6EF] text-black ${className}`}
    >
      {/* PART 1: 4 IMPACT METRIC CARDS (INTERACTIVE COUNTERS) */}
      <div className="border-b-2 border-black bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-neutral-600">
              Pilih Metrik untuk Melihat Detail Capaian:
            </span>
            <span className="hidden text-xs font-bold text-neutral-500 sm:inline-block">
              Klik kartu untuk eksplorasi
            </span>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Object.values(IMPACT_METRICS).map((metric) => {
              const isSelected = selectedMetricKey === metric.id;
              return (
                <button
                  key={metric.id}
                  type="button"
                  onClick={() => setSelectedMetricKey(metric.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col justify-between border-2 border-black p-4 text-left transition-all sm:p-6 ${
                    isSelected
                      ? `${metric.accentColor} -translate-y-1 shadow-[5px_5px_0px_0px_#000]`
                      : 'bg-white hover:-translate-y-0.5 hover:bg-[#F8F6EF] shadow-[3px_3px_0px_0px_#000]'
                  } ${focusStyle}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center border-2 border-black bg-white shadow-[2px_2px_0px_0px_#000]">
                      {METRIC_ICONS[metric.id]}
                    </div>
                    <span
                      className={`border border-black px-2 py-0.5 text-[11px] font-black uppercase tracking-wider ${
                        isSelected ? 'bg-black text-white' : 'bg-white text-black'
                      }`}
                    >
                      {metric.badge}
                    </span>
                  </div>

                  <div className="mt-6">
                    <span className="block font-black text-3xl sm:text-4xl lg:text-5xl tracking-tight">
                      {metric.count}
                    </span>
                    <span className="mt-1 block text-sm sm:text-base font-extrabold leading-tight">
                      {metric.label}
                    </span>
                    <span className="mt-1 block text-xs font-medium text-neutral-700">
                      {metric.subtitle}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/30 pt-2 text-[11px] font-bold">
                    <span>{isSelected ? 'Sedang Ditampilkan' : 'Klik Rincian'}</span>
                    <ChevronRight
                      aria-hidden="true"
                      className={`size-4 transition-transform ${isSelected ? 'rotate-90' : 'group-hover:translate-x-1'}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Metric Details Drawer */}
          <div className="mt-6 border-2 border-black bg-[#F8F6EF] p-5 sm:p-7 shadow-[4px_4px_0px_0px_#000]">
            <div className="grid gap-6 md:grid-cols-[1fr_auto] lg:grid-cols-[1.2fr_0.8fr] items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`border border-black px-2.5 py-0.5 text-xs font-black uppercase tracking-wider ${activeMetric.badgeColor}`}
                  >
                    Fokus Metrik
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black">
                    {activeMetric.count} {activeMetric.label}
                  </h3>
                </div>
                <p className="mt-2 text-sm sm:text-base font-semibold text-neutral-700 leading-relaxed">
                  {activeMetric.description}
                </p>

                <div className="mt-4">
                  <span className="block text-xs font-black uppercase tracking-wider text-neutral-600 mb-2">
                    {selectedMetricKey === 'cities'
                      ? 'Daftar Wilayah Jangkauan Tim:'
                      : selectedMetricKey === 'schools'
                      ? 'Contoh Sekolah Mitra Angkatan:'
                      : selectedMetricKey === 'yearbooks'
                      ? 'Spesifikasi & Standar Yearbook:'
                      : 'Eksplorasi Konsep Populer:'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeMetric.highlights.map((item, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 border border-black bg-white px-3 py-1 text-xs font-bold shadow-[2px_2px_0px_0px_#000]"
                      >
                        <Check aria-hidden="true" className="size-3 text-[#FD5392]" strokeWidth={3} />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex justify-end border-t-2 border-black pt-4 md:border-t-0 md:pt-0">
                <div className="flex items-center gap-3 border-2 border-black bg-white p-3 shadow-[3px_3px_0px_0px_#000]">
                  <div className="size-14 overflow-hidden rounded-full border-2 border-black bg-[#FFBD12]">
                    <CharacterPerson variant="thoughtful" className="h-full w-full object-contain translate-y-1" />
                  </div>
                  <div className="text-left">
                    <span className="block text-[11px] font-black uppercase text-[#FD5392]">
                      Siap Berangkat
                    </span>
                    <span className="block text-xs font-bold leading-tight">
                      Konsultasikan jadwal &amp; skala sekolahmu
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Introduction bridges the operational metrics and the creative catalogue. */}
      <div aria-labelledby="impact-introduction-title" className="border-b-2 border-black bg-white">
        <div className="mx-auto grid max-w-7xl md:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col justify-between gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
            <h2
              id="impact-introduction-title"
              className="max-w-[11ch] text-4xl font-black leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-6xl"
            >
              Jangkauan Nyata, Kreasi Tanpa Batas.
            </h2>
            <div className="flex items-center gap-3 border-t-2 border-black pt-5">
              <Compass aria-hidden="true" className="size-6 shrink-0" />
              <p className="text-sm font-bold leading-relaxed">
                <span className="block">Skala Operasional</span>
                <span className="block">&amp; Eksplorasi Kreatif</span>
              </p>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-6 border-t-2 border-black bg-[#FD5392] px-4 pt-8 md:border-t-0 md:border-l-2 sm:px-6 sm:pt-10 lg:px-8 lg:pt-12">
            <p className="max-w-sm text-base font-semibold leading-relaxed sm:text-lg">
              Dipercaya puluhan angkatan sekolah di berbagai kota dengan ratusan konsep visual foto &amp; video tematik berstandar editorial.
            </p>
            <div className="flex items-end justify-between gap-3">
              <a
                href="#home-concept-explorer"
                className={`mb-8 inline-flex min-h-12 max-w-52 items-center gap-3 border-2 border-black bg-white px-4 py-3 text-sm font-black shadow-[4px_4px_0px_0px_#000] transition-colors hover:bg-[#F6BF75] sm:mb-10 ${focusStyle}`}
              >
                Jelajahi konsep angkatan
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 rotate-90" />
              </a>
              <div aria-hidden="true" className="w-24 shrink-0 sm:w-40 md:w-24 lg:w-44">
                <CharacterPerson variant="presenting" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: INTERACTIVE CONCEPT EXPLORER (FOTO & VIDEO KONSEP) */}
      <div
        id="home-concept-explorer"
        aria-label="Eksplorasi Foto dan Video Konsep Kreatif"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b-2 border-black pb-6">
          <div>
            <div className="inline-flex items-center gap-2 border-2 border-black bg-[#FD5392] px-3 py-1 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000]">
              <Camera aria-hidden="true" className="size-4" />
              Katalog Konsep Kreatif
            </div>
            <h3 className="mt-3 text-3xl font-black sm:text-4xl">
              Foto &amp; Video Konsep Interaktif
            </h3>
            <p className="mt-1 text-sm sm:text-base font-semibold text-neutral-700">
              Pilih tema visual angkatan untuk melihat moodboard foto, palette warna, dan teaser video.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori Tema Konsep">
            {[{ id: 'all', label: 'Semua Tema' }, ...categories].map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`border-2 border-black px-3 py-1.5 text-xs font-black uppercase tracking-wider transition-all ${
                  activeCategory === cat.id
                    ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                    : 'bg-white hover:bg-neutral-100 text-black'
                } ${focusStyle}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Concept Selector Pills */}
        <div className="mt-6 flex flex-wrap gap-2 border-2 border-black bg-white p-3 shadow-[3px_3px_0px_0px_#000]">
          <span className="flex items-center text-xs font-black uppercase tracking-wider text-neutral-500 mr-2">
            Pilih Konsep:
          </span>
          {filteredConcepts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleConceptSelect(item.id)}
              className={`border-2 border-black px-3 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                activeConcept?.id === item.id
                  ? 'bg-[#FFBD12] text-black shadow-[2px_2px_0px_0px_#000] -translate-y-0.5'
                  : 'bg-white text-neutral-800 hover:bg-[#F8F6EF]'
              } ${focusStyle}`}
            >
              {item.title}
            </button>
          ))}
        </div>

        {activeConcept ? (
          <ConceptDetails
            key={JSON.stringify([activeConcept, selectionRevision])}
            activeConcept={activeConcept}
            waConceptUrl={waConceptUrl}
          />
        ) : (
          <p role="status" className="mt-6 border-2 border-black bg-white p-6 font-bold">
            {concepts.length === 0 ? 'Belum ada konsep tersedia.' : 'Belum ada konsep di kategori ini. Pilih kategori lain.'}
          </p>
        )}
      </div>
    </section>
  );
}

function ConceptDetails({ activeConcept, waConceptUrl }: { activeConcept: ConceptItem; waConceptUrl: string | null }) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [mediaView, setMediaView] = useState<'photo' | 'video'>('photo');
  const currentPhoto = activeConcept.photos[activePhotoIndex] || activeConcept.photos[0];

  return (

        <div className="mt-6 grid border-2 border-black bg-white shadow-[6px_6px_0px_0px_#000] lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Column: Visual Media Display (Photo Gallery / Video Player) */}
          <div className="flex flex-col border-b-2 border-black lg:border-b-0 lg:border-r-2">
            {/* View Mode Switcher Header */}
            <div className="flex items-center justify-between border-b-2 border-black bg-[#F8F6EF] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full border border-black bg-[#FD5392]" />
                <span className="size-3 rounded-full border border-black bg-[#FFBD12]" />
                <span className="size-3 rounded-full border border-black bg-[#00C6AE]" />
                <span className="ml-2 text-xs font-black uppercase tracking-wider">
                  {mediaView === 'photo' ? 'Pratinjau Foto Konsep' : 'Pemutar Video Konsep'}
                </span>
              </div>

              {activeConcept.videoUrl && (
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setMediaView('photo')}
                    className={`border border-black px-2.5 py-1 text-xs font-bold transition-colors ${
                      mediaView === 'photo'
                        ? 'bg-black text-white'
                        : 'bg-white hover:bg-neutral-100 text-black'
                    }`}
                  >
                    Foto ({activeConcept.photos.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaView('video')}
                    className={`border border-black px-2.5 py-1 text-xs font-bold transition-colors flex items-center gap-1 ${
                      mediaView === 'video'
                        ? 'bg-[#FD5392] text-black font-black'
                        : 'bg-white hover:bg-neutral-100 text-black'
                    }`}
                  >
                    <Video aria-hidden="true" className="size-3.5" />
                    Video Teaser
                  </button>
                </div>
              )}
            </div>

            {/* Main Stage */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-black flex items-center justify-center">
              {mediaView === 'photo' ? (
                currentPhoto ? <>
                  <Image
                    src={currentPhoto.url}
                    alt={currentPhoto.caption}
                    fill
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover"
                    priority
                    unoptimized
                  />
                  <div className="absolute bottom-0 inset-x-0 border-t-2 border-black bg-black/80 px-4 py-2.5 text-white backdrop-blur-sm">
                    <p className="text-xs sm:text-sm font-bold flex items-center gap-2">
                      <Camera aria-hidden="true" className="size-4 text-[#FFBD12]" />
                      {currentPhoto.caption}
                    </p>
                  </div>
                </>
                : <p className="text-sm font-bold text-white">Foto belum tersedia</p>
              ) : (
                <div className="h-full w-full bg-black p-2 flex items-center justify-center">
                  {activeConcept.videoUrl ? (
                    <PortfolioVideoPlayer
                      videoUrl={activeConcept.videoUrl}
                      title={activeConcept.title}
                    />
                  ) : (
                    <p className="text-sm font-bold text-white">Video tidak tersedia</p>
                  )}
                </div>
              )}
            </div>

            {/* Photo Thumbnails Selector Strip */}
            <div className="border-t-2 border-black bg-[#F8F6EF] p-3">
              <span className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 mb-2">
                Sudut Pengambilan Foto (Pilih Thumbnail):
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {activeConcept.photos.map((photo, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    aria-label={`Lihat foto ${pIdx + 1}: ${photo.caption}`}
                    aria-pressed={activePhotoIndex === pIdx && mediaView === 'photo'}
                    onClick={() => {
                      setActivePhotoIndex(pIdx);
                      setMediaView('photo');
                    }}
                    className={`relative aspect-[4/3] h-16 shrink-0 overflow-hidden border-2 border-black transition-transform ${
                      activePhotoIndex === pIdx && mediaView === 'photo'
                        ? 'scale-105 shadow-[2px_2px_0px_0px_#000] border-[#FD5392]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={photo.url}
                      alt={photo.caption}
                      fill
                      sizes="64px"
                      className="object-cover"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Concept Philosophy, Swatches, Wardrobe Guide, & WhatsApp CTA */}
          <div className="flex flex-col justify-between p-6 sm:p-8 bg-white">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-4">
                <span className="border border-black bg-[#FFBD12] px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black">
                  {activeConcept.categoryLabel}
                </span>
                <span className="border border-black bg-[#F8F6EF] px-2.5 py-0.5 text-xs font-bold text-neutral-800">
                  {activeConcept.badgeText}
                </span>
              </div>

              <div>
                <h4 className="text-2xl sm:text-3xl font-black text-black">
                  {activeConcept.title}
                </h4>
                <p className="mt-1 text-sm sm:text-base font-bold text-[#FD5392]">
                  {activeConcept.tagline}
                </p>
              </div>

              <p className="text-sm font-medium leading-relaxed text-neutral-700">
                {activeConcept.description}
              </p>

              {/* Color Palette Swatches */}
              <div className="border-2 border-black bg-[#F8F6EF] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-neutral-700 mb-2">
                  <Palette aria-hidden="true" className="size-4 text-[#8766AC]" />
                  Palette Warna Moodboard:
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {activeConcept.colorPalette.map((col, cIdx) => (
                    <div
                      key={cIdx}
                      className="flex items-center gap-2 border border-black bg-white p-1.5 shadow-[1px_1px_0px_0px_#000]"
                    >
                      <span
                        className="size-5 shrink-0 border border-black"
                        style={{ backgroundColor: col.hex }}
                      />
                      <div className="overflow-hidden">
                        <span className="block truncate text-[11px] font-bold">{col.name}</span>
                        <span className="block font-mono text-[10px] text-neutral-500">{col.hex}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Specifications Guide */}
              <div className="space-y-2 text-xs sm:text-sm font-semibold">
                <div className="flex items-start gap-2 border border-black bg-[#F8F6EF] p-2.5">
                  <Map aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#00C6AE]" />
                  <div>
                    <span className="font-bold text-black">Rekomendasi Set/Lokasi: </span>
                    <span className="text-neutral-700">{activeConcept.location}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2 border border-black bg-[#F8F6EF] p-2.5">
                  <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#FD5392]" />
                  <div>
                    <span className="font-bold text-black">Panduan Wardrobe: </span>
                    <span className="text-neutral-700">{activeConcept.wardrobeGuide}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom CTA Action Bar */}
            <div className="mt-8 border-t-2 border-black pt-6">
              <a
                {...whatsappLinkProps(waConceptUrl)}
                className={`flex w-full min-h-12 items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-black px-6 py-3 text-sm sm:text-base font-black text-white shadow-[4px_4px_0px_0px_#FD5392] transition-all hover:bg-[#4150B1] hover:shadow-[4px_4px_0px_0px_#000] active:translate-y-0.5 ${focusStyle}`}
              >
                <MessageSquare aria-hidden="true" className="size-5" />
                {contactCtaLabel(waConceptUrl, 'Konsultasikan Konsep Ini via WhatsApp', 'Konsultasikan Konsep Ini lewat formulir kontak')}
              </a>
              {waConceptUrl && (
                <span className="mt-2 block text-center text-xs font-semibold text-neutral-500">
                  Pesan WhatsApp otomatis menyertakan nama konsep terpilih
                </span>
              )}
            </div>
          </div>
        </div>
  );
}

