'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { getServices, getSiteSettings } from '@/lib/data-service';
import { ServiceItem, SiteSettings } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  MessageSquare, 
  PhoneCall,
  ChevronRight
} from 'lucide-react';

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    getServices().then(setServices);
    getSiteSettings().then(setSettings);
  }, []);

  const waNumber = settings?.whatsapp_number || '6281234567890';

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        {/* Header */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center">
          <Badge variant="amber" className="mb-4 py-1 px-3">
            Layanan & Solusi
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-black text-white max-w-4xl mx-auto leading-tight mb-6">
            Paket Kreatif Komprehensif untuk Institusi & Sekolah
          </h1>
          <p className="text-neutral-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Dari perencanaan konsep, sesi fotografi & sinematografi profesional, 
            integrasi Augmented Reality, hingga pengemasan mewah.
          </p>
        </section>

        {/* Detailed Services Listing */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {services.map((service, index) => {
            const isEven = index % 2 === 1;
            const waInquiry = `https://wa.me/${waNumber}?text=Halo%20Satukelas%20Projects,%20saya%20ingin%20tanya%20detail%20layanan%20${encodeURIComponent(service.title)}.`;

            return (
              <div
                key={service.id}
                id={service.slug}
                className="rounded-3xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-10 transition-all hover:border-neutral-700 overflow-hidden shadow-2xl"
              >
                <div className={`grid grid-cols-1 lg:grid-cols-12 gap-10 items-center ${isEven ? 'lg:flex-row-reverse' : ''}`}>
                  {/* Visual Side */}
                  <div className={`lg:col-span-6 relative ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                    <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-neutral-800 shadow-xl border border-neutral-800">
                      <img
                        src={service.image_url}
                        alt={service.title}
                        className="w-full h-full object-cover"
                      />
                      {service.badge && (
                        <div className="absolute top-4 left-4">
                          <Badge variant="amber" className="bg-neutral-950/80 backdrop-blur-md px-3 py-1 font-bold">
                            {service.badge}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content Side */}
                  <div className={`lg:col-span-6 space-y-5 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                        {service.tagline}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                        {service.title}
                      </h2>
                    </div>

                    <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                      {service.description}
                    </p>

                    {/* Features list */}
                    <div className="space-y-2.5 pt-2">
                      <h4 className="text-xs uppercase font-bold tracking-wider text-neutral-400">
                        Fitur & Fasilitas Yang Didapatkan:
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {service.features.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-start gap-2 text-xs sm:text-sm text-neutral-300">
                            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Price and Actions */}
                    <div className="pt-6 border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {service.starting_price ? (
                        <div>
                          <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">
                            Estimasi Mulai Dari
                          </span>
                          <span className="text-xl sm:text-2xl font-black text-amber-400">
                            {formatCurrency(service.starting_price)}
                            <span className="text-xs text-neutral-400 font-normal">
                              {service.slug === 'buku-tahunan-sekolah-ar' ? ' / siswa' : ''}
                            </span>
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-xs text-neutral-400">Harga menyesuaikan skala proyek</span>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <Link href={`/services/${service.slug}`}>
                          <Button variant="outline" size="sm" className="border-neutral-700">
                            Rincian Lengkap
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                        <a href={waInquiry} target="_blank" rel="noopener noreferrer">
                          <Button variant="default" size="sm" className="gap-1.5">
                            <MessageSquare className="w-4 h-4" />
                            Tanya Paket Ini
                          </Button>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Custom inquiry CTA */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20 mt-16 border-t border-neutral-800">
          <h2 className="text-3xl font-black text-white mb-4">
            Butuh Paket Khusus atau Penawaran Custom?
          </h2>
          <p className="text-neutral-400 mb-8 max-w-xl mx-auto text-sm">
            Setiap angkatan dan sekolah memiliki jumlah siswa, konsep, serta anggaran yang berbeda. 
            Konsultasikan dengan tim kami secara fleksibel untuk mendapatkan opsi terbaik.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href={`https://wa.me/${waNumber}?text=Halo%20Satukelas%20Projects,%20saya%20ingin%20diskusi%20custom%20paket%20sekolah%20kami.`} target="_blank" rel="noopener noreferrer">
              <Button variant="default" size="lg" className="gap-2">
                <MessageSquare className="w-5 h-5" />
                Konsultasi Bebas via WhatsApp
              </Button>
            </a>
            <Link href="/contact">
              <Button variant="outline" size="lg">
                Isi Formulir Penawaran
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
