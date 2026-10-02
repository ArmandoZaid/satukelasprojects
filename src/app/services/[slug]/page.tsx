'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { getServiceBySlug, getSiteSettings } from '@/lib/data-service';
import { formatCurrency } from '@/lib/utils';
import { ServiceItem, SiteSettings } from '@/types';
import { ArrowLeft, Check, MessageSquare, RefreshCw } from 'lucide-react';

const FALLBACK_WHATSAPP = '6281234567890';

export default function ServiceDetailPage() {
  const params = useParams();
  const slug = typeof params?.slug === 'string' ? params.slug : '';

  const [service, setService] = useState<ServiceItem | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'not-found' | 'error'>('loading');

  const loadData = useCallback(async () => {
    if (!slug) {
      await Promise.resolve();
      setStatus('not-found');
      return;
    }

    try {
      const [serviceData, settingData] = await Promise.all([
        getServiceBySlug(slug),
        getSiteSettings(),
      ]);
      if (!serviceData) {
        setService(null);
        setStatus('not-found');
        return;
      }
      setService(serviceData);
      setSettings(settingData);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [slug]);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-black">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
          <div role="status" className="w-full max-w-xl border-2 border-black bg-[#FACC15] p-7 shadow-[7px_7px_0_#000] sm:p-10">
            <RefreshCw aria-hidden="true" className="mb-5 h-8 w-8 animate-spin motion-reduce:animate-none" />
            <h1 className="text-3xl font-black">Menyiapkan rincian layanan...</h1>
            <p className="mt-3 font-medium">Data paket, fitur, harga, dan kontak sedang dimuat.</p>
            <Link href="/services" className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke layanan
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-black">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
          <div role="alert" className="w-full max-w-xl border-2 border-black bg-[#FB923C] p-7 shadow-[7px_7px_0_#000] sm:p-10">
            <p className="text-sm font-black uppercase tracking-[0.08em]">Data tidak tersambung</p>
            <h1 className="mt-2 text-3xl font-black">Rincian layanan gagal dimuat.</h1>
            <p className="mt-3 font-medium">Coba muat ulang. Jika masalah berlanjut, kembali ke daftar layanan.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => { setStatus('loading'); void loadData(); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                <RefreshCw aria-hidden="true" className="h-4 w-4" /> Muat ulang
              </button>
              <Link href="/services" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke layanan
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (status === 'not-found' || !service) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-black">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
          <div role="status" className="w-full max-w-xl border-2 border-black bg-[#DDD6FE] p-7 shadow-[7px_7px_0_#000] sm:p-10">
            <p className="text-sm font-black uppercase tracking-[0.08em]">Layanan tidak ditemukan</p>
            <h1 className="mt-2 text-3xl font-black">Tautan ini tidak memiliki paket yang aktif.</h1>
            <p className="mt-3 font-medium">Periksa alamat halaman atau pilih layanan lain dari daftar yang tersedia.</p>
            <Link href="/services" className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke layanan
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const waNumber = settings?.whatsapp_number || FALLBACK_WHATSAPP;
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Halo Satukelas Projects, saya tertarik tanya detail paket ${service.title}.`
  )}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-black selection:bg-[#FACC15] selection:text-black">
      <Navbar />

      <main className="flex-1 overflow-x-hidden pb-20 pt-28 sm:pb-24 sm:pt-32">
        <div className="mx-auto mb-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/services" className="inline-flex min-h-11 items-center gap-2 border-b-2 border-black text-sm font-black focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-black">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke semua layanan
          </Link>
        </div>

        <section className="mx-auto mb-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-6 lg:col-span-7">
              {service.badge && <Badge variant="amber" className="-rotate-1">{service.badge}</Badge>}
              <h1 className="text-4xl font-black leading-[0.95] tracking-[-0.04em] sm:text-6xl">{service.title}</h1>
              <p className="inline-block border-2 border-black bg-[#86EFAC] px-3 py-2 text-base font-black sm:text-lg">{service.tagline}</p>
              <p className="max-w-3xl font-medium leading-relaxed text-neutral-800 sm:text-lg">{service.description}</p>

              <div className="flex flex-col gap-4 border-t-2 border-black pt-6 sm:flex-row sm:items-center">
                <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
                  <span className="block text-xs font-black uppercase tracking-[0.06em]">Estimasi mulai dari</span>
                  <span className="mt-1 block text-2xl font-black">
                    {service.starting_price ? formatCurrency(service.starting_price) : 'Menyesuaikan proyek'}
                    {service.starting_price && service.slug === 'buku-tahunan-sekolah-ar' && <span className="text-sm"> / siswa</span>}
                  </span>
                </div>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                  <MessageSquare aria-hidden="true" className="h-5 w-5" /> Tanya paket ini
                </a>
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[7px_7px_0_#000]">
                <Image src={service.image_url} alt={service.title} width={900} height={675} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] h-full w-full object-cover" />
              </div>
              <span className="absolute -bottom-4 right-3 -rotate-2 border-2 border-black bg-[#FB923C] px-4 py-2 text-xs font-black uppercase tracking-[0.08em] shadow-[3px_3px_0_#000]">Rincian paket</span>
            </div>
          </div>
        </section>

        <section className="border-y-2 border-black bg-[#F5F2EA] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.08em]">Isi paket</p>
                <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">Yang tercantum dalam layanan ini.</h2>
              </div>
              {service.features.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {service.features.map((feature, index) => (
                    <div key={feature} className={`flex items-start gap-3 border-2 border-black p-4 shadow-[4px_4px_0_#000] ${index % 2 === 0 ? 'bg-white' : 'bg-[#DDD6FE]'}`}>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-black bg-[#FACC15]">
                        <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
                      </span>
                      <span className="font-semibold leading-relaxed">{feature}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div role="status" className="border-2 border-black bg-white p-6 font-bold shadow-[5px_5px_0_#000]">
                  Rincian fitur belum tersedia. Tanyakan ruang lingkup paket melalui WhatsApp.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 border-2 border-black bg-[#FACC15] p-6 shadow-[7px_7px_0_#000] sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.08em]">Lanjutkan pembahasan</p>
              <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">Cocokkan paket dengan kebutuhan sekolah.</h2>
              <p className="mt-4 max-w-2xl font-medium leading-relaxed">Minta rincian harga, ruang lingkup produksi, atau jadwal pembahasan langsung melalui WhatsApp.</p>
            </div>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
              <MessageSquare aria-hidden="true" className="h-5 w-5" /> Hubungi via WhatsApp
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
