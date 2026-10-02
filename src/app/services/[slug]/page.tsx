'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getServiceBySlug, getSiteSettings, getPortfolio } from '@/lib/data-service';
import { ServiceItem, SiteSettings, PortfolioItem } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { 
  CheckCircle2, 
  ArrowLeft, 
  MessageSquare, 
  Sparkles, 
  ShieldCheck, 
  Camera, 
  FileText
} from 'lucide-react';

export default function ServiceDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [service, setService] = useState<ServiceItem | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [relatedPortfolio, setRelatedPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      getServiceBySlug(slug),
      getSiteSettings(),
      getPortfolio()
    ]).then(([srv, stg, port]) => {
      setService(srv || null);
      setSettings(stg);
      if (srv) {
        // filter related portfolio
        setRelatedPortfolio(port.slice(0, 3));
      }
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

  if (!service) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col justify-center items-center">
        <h1 className="text-2xl font-bold mb-4">Layanan tidak ditemukan</h1>
        <Link href="/services">
          <Button variant="default">Kembali ke Layanan</Button>
        </Link>
      </div>
    );
  }

  const waNumber = settings?.whatsapp_number || '6281234567890';
  const waUrl = `https://wa.me/${waNumber}?text=Halo%20Satukelas%20Projects,%20saya%20tertarik%20tanya%20detail%20paket%20${encodeURIComponent(service.title)}.`;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        {/* Breadcrumb & Top Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-amber-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Semua Layanan
          </Link>
        </div>

        {/* Hero Banner for Service */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              {service.badge && (
                <Badge variant="amber" className="py-1 px-3">
                  <Sparkles className="w-3.5 h-3.5 mr-1" />
                  {service.badge}
                </Badge>
              )}

              <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">
                {service.title}
              </h1>

              <p className="text-base sm:text-xl text-amber-400/90 font-medium">
                {service.tagline}
              </p>

              <p className="text-neutral-300 leading-relaxed text-sm sm:text-base">
                {service.description}
              </p>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                {service.starting_price && (
                  <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
                    <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">
                      Estimasi Investasi
                    </span>
                    <span className="text-2xl font-black text-amber-400">
                      {formatCurrency(service.starting_price)}
                    </span>
                  </div>
                )}

                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="default" size="lg" className="gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Konsultasi & Booking Jadwal
                  </Button>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border border-neutral-800 shadow-2xl">
                <img
                  src={service.image_url}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Inclusions */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
          <div className="p-8 sm:p-12 rounded-3xl bg-neutral-900/50 border border-neutral-800">
            <h2 className="text-2xl font-black text-white mb-6">
              Apa Saja Yang Termasuk Dalam Paket Ini?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {service.features.map((feature, i) => (
                <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-neutral-200">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-8">
          <div className="p-8 rounded-3xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 border border-amber-500/20">
            <h3 className="text-2xl font-black text-white mb-3">
              Tertarik dengan Layanan Ini untuk Sekolahmu?
            </h3>
            <p className="text-neutral-400 text-sm max-w-lg mx-auto mb-6">
              Kami dengan senang hati mengirimkan proposal resmi, pricelist terperinci, atau menjadwalkan kunjungan ke sekolah.
            </p>
            <a href={waUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="default" size="lg" className="gap-2">
                <MessageSquare className="w-4 h-4" />
                Hubungi Kami via WhatsApp
              </Button>
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
