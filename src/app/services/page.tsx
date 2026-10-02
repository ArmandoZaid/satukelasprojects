'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { getServices, getSiteSettings } from '@/lib/data-service';
import { formatCurrency } from '@/lib/utils';
import { ServiceItem, SiteSettings } from '@/types';
import { ArrowRight, Check, MessageSquare, RefreshCw } from 'lucide-react';

const FALLBACK_WHATSAPP = '6281234567890';
const ACCENTS = ['bg-[#FACC15]', 'bg-[#86EFAC]', 'bg-[#FB923C]', 'bg-[#DDD6FE]', 'bg-[#F472B6]'];

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const loadData = useCallback(async () => {
    try {
      const [serviceData, settingData] = await Promise.all([getServices(), getSiteSettings()]);
      setServices(serviceData);
      setSettings(settingData);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  const waNumber = settings?.whatsapp_number || FALLBACK_WHATSAPP;
  const customWaUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Halo Satukelas Projects, saya ingin diskusi custom paket sekolah kami.'
  )}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-black selection:bg-[#FACC15] selection:text-black">
      <Navbar />

      <main className="flex-1 overflow-x-hidden pb-20 pt-28 sm:pb-24 sm:pt-32">
        <section className="mx-auto mb-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 border-b-2 border-black pb-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
            <div>
              <Badge variant="amber" className="mb-5 -rotate-1">Layanan kreatif sekolah</Badge>
              <h1 className="max-w-5xl text-4xl font-black leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Satu proyek, <span className="bg-[#FACC15] px-2 decoration-clone box-decoration-clone">banyak cara</span> untuk dikenang.
              </h1>
            </div>
            <p className="border-l-4 border-black pl-4 text-base font-semibold leading-relaxed sm:text-lg">
              Pilih layanan sesuai kebutuhan angkatan, sekolah, atau acara. Rincian dan harga tetap mengikuti data paket yang tersedia.
            </p>
          </div>
        </section>

        <section aria-live="polite" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {status === 'loading' && (
            <div role="status" className="grid gap-5 sm:grid-cols-2">
              {[0, 1].map((item) => (
                <div key={item} className="border-2 border-black bg-white p-6 shadow-[5px_5px_0_#000]">
                  <div className="mb-5 h-8 w-2/3 bg-[#F5F2EA]" />
                  <div className="mb-3 h-4 w-full bg-[#F5F2EA]" />
                  <div className="h-4 w-4/5 bg-[#F5F2EA]" />
                </div>
              ))}
              <p className="sm:col-span-2 font-bold">Memuat daftar layanan dan harga...</p>
            </div>
          )}

          {status === 'error' && (
            <div role="alert" className="border-2 border-black bg-[#FB923C] p-6 shadow-[6px_6px_0_#000] sm:p-8">
              <h2 className="text-2xl font-black">Daftar layanan gagal dimuat.</h2>
              <p className="mt-2 font-medium">Periksa koneksi, lalu coba kembali. Tidak ada data paket yang ditampilkan sebagian.</p>
              <button type="button" onClick={() => { setStatus('loading'); void loadData(); }} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-black bg-white px-5 py-2 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                <RefreshCw aria-hidden="true" className="h-4 w-4" /> Muat ulang layanan
              </button>
            </div>
          )}

          {status === 'ready' && services.length === 0 && (
            <div role="status" className="border-2 border-black bg-[#DDD6FE] p-6 shadow-[6px_6px_0_#000] sm:p-8">
              <h2 className="text-2xl font-black">Belum ada layanan yang ditampilkan.</h2>
              <p className="mt-2 font-medium">Hubungi tim untuk membicarakan kebutuhan proyek sekolah Anda.</p>
              <a href={customWaUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 py-2 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                <MessageSquare aria-hidden="true" className="h-4 w-4" /> Tanya via WhatsApp
              </a>
            </div>
          )}

          {status === 'ready' && services.length > 0 && (
            <div className="space-y-12 sm:space-y-16">
              {services.map((service, index) => {
                const imageFirst = index % 2 === 0;
                const waInquiry = `https://wa.me/${waNumber}?text=${encodeURIComponent(
                  `Halo Satukelas Projects, saya ingin tanya detail layanan ${service.title}.`
                )}`;

                return (
                  <article key={service.id} id={service.slug} className="scroll-mt-28 border-2 border-black bg-white p-4 shadow-[6px_6px_0_#000] sm:p-7 lg:p-9">
                    <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                      <div className={`relative lg:col-span-5 ${imageFirst ? 'lg:order-1' : 'lg:order-2'}`}>
                        <div className="overflow-hidden rounded-xl border-2 border-black bg-[#F5F2EA]">
                          <Image src={service.image_url} alt={service.title} width={900} height={675} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] h-full w-full object-cover" />
                        </div>
                        {service.badge && (
                          <Badge variant="amber" className="absolute -bottom-3 left-3 max-w-[calc(100%-1.5rem)] rotate-1 whitespace-normal">{service.badge}</Badge>
                        )}
                      </div>

                      <div className={`min-w-0 lg:col-span-7 ${imageFirst ? 'lg:order-2' : 'lg:order-1'}`}>
                        <div className={`mb-5 inline-block border-2 border-black px-3 py-1 text-xs font-black uppercase tracking-[0.06em] ${ACCENTS[index % ACCENTS.length]}`}>
                          {service.tagline}
                        </div>
                        <h2 className="text-3xl font-black leading-tight sm:text-4xl">{service.title}</h2>
                        <p className="mt-4 font-medium leading-relaxed text-neutral-800">{service.description}</p>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                          {service.features.map((feature) => (
                            <div key={feature} className="flex items-start gap-2 border-t-2 border-black pt-3 text-sm font-semibold">
                              <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-7 flex flex-col gap-5 border-t-2 border-black pt-6 xl:flex-row xl:items-end xl:justify-between">
                          <div>
                            <span className="block text-xs font-black uppercase tracking-[0.06em]">Estimasi mulai dari</span>
                            {service.starting_price ? (
                              <span className="mt-1 block text-2xl font-black sm:text-3xl">
                                {formatCurrency(service.starting_price)}
                                {service.slug === 'buku-tahunan-sekolah-ar' && <span className="text-sm font-bold"> / siswa</span>}
                              </span>
                            ) : (
                              <span className="mt-1 block font-bold">Harga menyesuaikan skala proyek</span>
                            )}
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Link href={`/services/${service.slug}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.04em] shadow-[4px_4px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                              Rincian paket <ArrowRight aria-hidden="true" className="h-4 w-4" />
                            </Link>
                            <a href={waInquiry} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-4 py-2 text-xs font-black uppercase tracking-[0.04em] shadow-[4px_4px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                              <MessageSquare aria-hidden="true" className="h-4 w-4" /> Tanya paket
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mx-auto mt-20 max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="border-2 border-black bg-[#86EFAC] p-6 shadow-[7px_7px_0_#000] sm:p-10">
            <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.08em]">Paket khusus</p>
                <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">Kebutuhan sekolah tidak selalu muat dalam satu paket.</h2>
                <p className="mt-4 max-w-2xl font-medium leading-relaxed">Sampaikan jumlah peserta, konsep, hasil akhir, dan ruang lingkup proyek agar tim dapat menyiapkan pembahasan yang relevan.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <a href={customWaUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                  <MessageSquare aria-hidden="true" className="h-5 w-5" /> Diskusi via WhatsApp
                </a>
                <Link href="/contact" className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-black bg-white px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                  Isi formulir penawaran
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
