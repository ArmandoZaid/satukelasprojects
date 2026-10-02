'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getPortfolioBySlug, getSiteSettings } from '@/lib/data-service';
import { PortfolioItem, SiteSettings } from '@/types';
import { 
  ArrowLeft, 
  Sparkles, 
  Play, 
  School, 
  Calendar, 
  MessageSquare, 
  ExternalLink,
  Quote
} from 'lucide-react';

export default function PortfolioDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [item, setItem] = useState<PortfolioItem | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      getPortfolioBySlug(slug),
      getSiteSettings()
    ]).then(([portItem, stg]) => {
      setItem(portItem || null);
      setSettings(stg);
      if (portItem) setSelectedImage(portItem.cover_image);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col justify-center items-center">
        <h1 className="text-2xl font-bold mb-4">Portofolio tidak ditemukan</h1>
        <Link href="/portfolio">
          <Button variant="default">Kembali ke Portofolio</Button>
        </Link>
      </div>
    );
  }

  const waNumber = settings?.whatsapp_number || '6281234567890';
  const waUrl = `https://wa.me/${waNumber}?text=Halo%20Satukelas%20Projects,%20saya%20tertarik%20dengan%20proyek%20${encodeURIComponent(item.title)}%20(${encodeURIComponent(item.school_name)}).`;

  const allImages = [item.cover_image, ...(item.gallery_images || [])];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        {/* Back Link */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-amber-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Semua Portofolio
          </Link>
        </div>

        {/* Project Header Info */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="amber">
              {item.category.toUpperCase()}
            </Badge>
            {item.has_ar && (
              <Badge variant="amber" className="bg-amber-500/20 text-amber-300">
                <Sparkles className="w-3 h-3 mr-1" /> Dilengkapi Fitur AR
              </Badge>
            )}
            <Badge variant="outline" className="text-neutral-400">
              Tahun {item.year}
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight mb-4">
            {item.title}
          </h1>

          <div className="flex items-center gap-2 text-sm text-amber-400 font-semibold">
            <School className="w-4 h-4" />
            <span>{item.school_name}</span>
          </div>
        </section>

        {/* Media Showcase (Main Image + Gallery Thumbnails) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Visual */}
            <div className="lg:col-span-8">
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-neutral-900 border border-neutral-800 shadow-2xl">
                <img
                  src={selectedImage || item.cover_image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-all duration-300"
                />
              </div>

              {/* Gallery Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-2">
                  {allImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        selectedImage === imgUrl ? 'border-amber-400 scale-105' : 'border-neutral-800 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar Details */}
            <div className="lg:col-span-4 space-y-6">
              <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
                <h3 className="text-lg font-bold text-white border-b border-neutral-800 pb-3">
                  Deskripsi Proyek
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {item.description}
                </p>

                {item.has_ar && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                    <strong>Fitur Augmented Reality Aktif:</strong> Siswa dan orang tua dapat memindai foto di buku fisik ini untuk melihat video pesan kenangan.
                  </div>
                )}

                {item.video_url && (
                  <a
                    href={item.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex"
                  >
                    <Button variant="secondary" className="w-full gap-2 text-xs">
                      <Play className="w-4 h-4 text-amber-400" />
                      Tonton Video Showreel Proyek
                    </Button>
                  </a>
                )}
              </div>

              {/* Client Feedback quote if exists */}
              {item.client_feedback && (
                <div className="p-6 rounded-2xl bg-neutral-900/40 border border-neutral-800 relative">
                  <Quote className="w-6 h-6 text-amber-500/30 mb-2" />
                  <p className="text-xs text-neutral-300 italic leading-relaxed">
                    "{item.client_feedback}"
                  </p>
                  <span className="text-[11px] font-bold text-amber-400 mt-2 block">
                    — Panitia {item.school_name}
                  </span>
                </div>
              )}

              {/* CTA card */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-900/90 border border-amber-500/30 space-y-3">
                <h4 className="text-sm font-bold text-white">Ingin Konsep Seperti Ini?</h4>
                <p className="text-xs text-neutral-400">
                  Konsultasikan tema dan kebutuhan buku/video angkatan sekolahmu bersama tim kami.
                </p>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="block">
                  <Button variant="default" size="sm" className="w-full gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Tanya Konsep Proyek Ini
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
