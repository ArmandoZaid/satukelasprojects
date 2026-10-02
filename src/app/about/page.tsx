'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';
import { Check, Eye, MessageSquare, RefreshCw, Target } from 'lucide-react';

const FALLBACK_WHATSAPP = '6281234567890';

export default function AboutPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const loadSettings = useCallback(async () => {
    try {
      const data = await getSiteSettings();
      setSettings(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadSettings);
  }, [loadSettings]);

  const waNumber = settings?.whatsapp_number || FALLBACK_WHATSAPP;
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Halo Satukelas Projects, saya ingin tahu lebih banyak tentang layanan kalian.'
  )}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-black selection:bg-[#FACC15] selection:text-black">
      <Navbar />

      <main className="flex-1 overflow-x-hidden pb-20 pt-28 sm:pb-24 sm:pt-32">
        <section className="mx-auto mb-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-y-2 border-black py-10 sm:py-14">
            <Badge variant="amber" className="mb-5 -rotate-1">Tentang Satukelas Projects</Badge>
            <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <h1 className="max-w-5xl text-4xl font-black leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Kenangan sekolah dirancang untuk{' '}
                <span className="inline bg-[#FACC15] px-2 decoration-clone box-decoration-clone">tetap terasa hidup.</span>
              </h1>
              <p className="border-l-4 border-black pl-4 text-base font-semibold leading-relaxed sm:text-lg">
                Studio kreatif berbasis di Surabaya untuk buku tahunan, video sekolah, dokumentasi acara, dan identitas angkatan.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto mb-20 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="relative lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[6px_6px_0_#000]">
                <Image
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop"
                  alt="Sekelompok pelajar berdiskusi di meja"
                  width={1200}
                  height={900}
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  className="aspect-[4/3] h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-5 left-3 rotate-1 border-2 border-black bg-[#FB923C] px-4 py-2 text-xs font-black uppercase tracking-[0.08em] shadow-[3px_3px_0_#000] sm:left-8 sm:text-sm">
                Dibuat bareng, bukan dari template
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <p className="text-sm font-black uppercase tracking-[0.08em]">Catatan dari studio</p>
              <h2 className="text-3xl font-black leading-tight sm:text-4xl">Bukan sekadar mencetak buku atau merekam acara.</h2>
              <p className="font-medium leading-relaxed text-neutral-800">
                Satukelas Projects membantu sekolah dan panitia menyusun konsep, produksi visual, serta hasil akhir yang sesuai dengan karakter angkatan.
              </p>
              <p className="font-medium leading-relaxed text-neutral-800">
                Buku tahunan dapat dipadukan dengan Augmented Reality, sementara video dikerjakan dengan pendekatan cerita agar momen sekolah mudah dinikmati kembali.
              </p>
              <div className="border-2 border-black bg-[#86EFAC] p-5 shadow-[4px_4px_0_#000]">
                <p className="text-sm font-black uppercase tracking-[0.06em]">Cara kami bekerja</p>
                <p className="mt-2 font-semibold leading-relaxed">
                  Konsep dibicarakan bersama, kebutuhan sekolah dipetakan, lalu produksi disusun berdasarkan ruang lingkup proyek.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y-2 border-black bg-[#F5F2EA] py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
            <Card className="bg-[#DDD6FE] shadow-[6px_6px_0_#000] md:-rotate-1">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-white">
                <Eye aria-hidden="true" className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black">Visi</h2>
              <p className="mt-3 font-medium leading-relaxed text-neutral-800">
                Menjadi partner produksi kreatif sekolah yang menggabungkan desain, dokumentasi, dan pengalaman digital dalam satu proses yang terarah.
              </p>
            </Card>

            <Card className="bg-white shadow-[6px_6px_0_#000] md:translate-y-8 md:rotate-1">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-[#FACC15]">
                <Target aria-hidden="true" className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black">Misi</h2>
              <ul className="mt-4 space-y-4 font-medium text-neutral-800">
                {[
                  'Menyusun sesi foto yang nyaman bagi siswa dan pihak sekolah.',
                  'Mengembangkan pengalaman AR yang mudah diakses dari perangkat pengguna.',
                  'Menyesuaikan bahan, format, dan alur produksi dengan kebutuhan proyek.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-2 border-black bg-[#86EFAC]">
                      <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 border-2 border-black bg-[#FACC15] p-6 shadow-[7px_7px_0_#000] sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="mb-3 text-sm font-black uppercase tracking-[0.08em]">Bicarakan proyeknya</p>
              <h2 className="text-3xl font-black leading-tight sm:text-4xl">Punya konsep yang ingin dibawa ke meja diskusi?</h2>
              <p className="mt-4 max-w-2xl font-medium leading-relaxed">
                Ceritakan kebutuhan sekolah, jenis acara, dan hasil akhir yang diharapkan melalui WhatsApp.
              </p>
            </div>
            <div className="min-w-0 lg:text-right">
              {status === 'loading' && (
                <div role="status" className="inline-flex min-h-11 items-center gap-2 border-2 border-black bg-white px-4 py-2 font-bold shadow-[3px_3px_0_#000]">
                  <RefreshCw aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> Menyiapkan kontak...
                </div>
              )}
              {status === 'error' && (
                <div role="alert" className="space-y-3 border-2 border-black bg-white p-4 text-left shadow-[3px_3px_0_#000]">
                  <p className="font-bold">Kontak terbaru gagal dimuat. Nomor cadangan tetap tersedia.</p>
                  <button type="button" onClick={() => { setStatus('loading'); void loadSettings(); }} className="inline-flex min-h-11 items-center gap-2 border-2 border-black bg-[#FB923C] px-4 py-2 text-sm font-black uppercase shadow-[3px_3px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">
                    <RefreshCw aria-hidden="true" className="h-4 w-4" /> Muat ulang kontak
                  </button>
                </div>
              )}
              {status === 'ready' && !settings && (
                <div role="status" className="border-2 border-black bg-white p-4 text-left font-bold shadow-[3px_3px_0_#000]">
                  Data kontak belum tersedia. Gunakan nomor WhatsApp cadangan.
                </div>
              )}
              {status !== 'loading' && (
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-6 py-3 text-sm font-black uppercase tracking-[0.04em] shadow-[4px_4px_0_#000] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black sm:w-auto lg:mt-0">
                  <MessageSquare aria-hidden="true" className="h-5 w-5" /> Tanya via WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
