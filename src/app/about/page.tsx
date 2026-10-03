'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';
import { Check, Eye, MessageSquare, RefreshCw, Target } from 'lucide-react';

const FALLBACK_WHATSAPP = '6281234567890';
const focusStyle = 'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#4150B1]';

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
    <div className="flex min-h-screen flex-col bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 overflow-x-hidden pb-16 pt-24 sm:pb-20 sm:pt-28">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="bg-[#FD5392] p-6 sm:p-10 lg:p-12">
              <p className="mb-8 text-sm font-bold">Tentang Satukelas Projects</p>
              <h1 className="max-w-4xl text-4xl font-black leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-7xl">Kenangan sekolah dirancang untuk tetap terasa hidup.</h1>
            </div>
            <div className="flex flex-col border-t-2 border-black p-5 lg:border-l-2 lg:border-t-0 lg:p-6">
              <span className="text-sm font-bold text-[#8766AC]">Studio kreatif / Surabaya</span>
              <CharacterPerson variant="reader" className="mx-auto mt-5 h-auto w-full max-w-xs" />
              <p className="mt-5 text-base font-semibold leading-relaxed">Studio kreatif berbasis di Surabaya untuk buku tahunan, video sekolah, dokumentasi acara, dan identitas angkatan.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid border-x-2 border-t-2 border-black md:grid-cols-2 lg:grid-cols-12">
            <div className="border-b-2 border-black lg:col-span-7">
              <Image src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop" alt="Sekelompok pelajar berdiskusi di meja" width={1200} height={900} sizes="(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw" className="aspect-[4/3] h-full w-full object-cover" />
            </div>
            <div className="flex flex-col border-b-2 border-black md:border-l-2 lg:col-span-5">
              <div className="border-b-2 border-black bg-[#F6BF75] px-5 py-4 text-sm font-bold">Dibuat bersama, bukan dari template</div>
              <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
                <p className="text-sm font-bold text-[#8766AC]">Catatan dari studio</p>
                <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">Bukan sekadar mencetak buku atau merekam acara.</h2>
                <p className="mt-6 font-medium leading-relaxed">Satukelas Projects membantu sekolah dan panitia menyusun konsep, produksi visual, serta hasil akhir yang sesuai dengan karakter angkatan.</p>
                <p className="mt-4 font-medium leading-relaxed">Buku tahunan dapat dipadukan dengan Augmented Reality, sementara video dikerjakan dengan pendekatan cerita agar momen sekolah mudah dinikmati kembali.</p>
              </div>
            </div>
            <div className="border-b-2 border-black bg-[#4150B1] p-6 text-white md:col-span-2 lg:col-span-12 lg:grid lg:grid-cols-[15rem_1fr] lg:items-center lg:gap-8 lg:p-8">
              <p className="text-sm font-bold">Cara kami bekerja</p>
              <p className="mt-3 font-semibold leading-relaxed lg:mt-0">Konsep dibicarakan bersama, kebutuhan sekolah dipetakan, lalu produksi disusun berdasarkan ruang lingkup proyek.</p>
            </div>
          </div>
        </section>

        <section className="border-y-2 border-black">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2">
              <article className="border-x-2 border-black p-6 sm:p-9">
                <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-[4px] border-2 border-black bg-[#FD5392]"><Eye aria-hidden="true" className="h-6 w-6" strokeWidth={2.5} /></div>
                <p className="text-sm font-bold text-[#8766AC]">01 / Visi</p>
                <h2 className="mt-3 text-3xl font-black">Visi</h2>
                <p className="mt-4 font-medium leading-relaxed">Menjadi partner produksi kreatif sekolah yang menggabungkan desain, dokumentasi, dan pengalaman digital dalam satu proses yang terarah.</p>
              </article>
              <article className="border-x-2 border-t-2 border-black p-6 sm:p-9 md:border-l-0 md:border-t-0">
                <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-[4px] border-2 border-black bg-[#F6BF75]"><Target aria-hidden="true" className="h-6 w-6" strokeWidth={2.5} /></div>
                <p className="text-sm font-bold text-[#8766AC]">02 / Misi</p>
                <h2 className="mt-3 text-3xl font-black">Misi</h2>
                <ul className="mt-5 divide-y-2 divide-black border-y-2 border-black font-medium">
                  {['Menyusun sesi foto yang nyaman bagi siswa dan pihak sekolah.','Mengembangkan pengalaman AR yang mudah diakses dari perangkat pengguna.','Menyesuaikan bahan, format, dan alur produksi dengan kebutuhan proyek.'].map((item) => (
                    <li key={item} className="flex items-start gap-3 py-4"><Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#8766AC]" strokeWidth={3} /><span>{item}</span></li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-14 max-w-7xl px-4 sm:mt-20 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="bg-[#FD5392] p-6 sm:p-9">
              <p className="text-sm font-bold">Bicarakan proyeknya</p>
              <h2 className="mt-4 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">Punya konsep yang ingin dibawa ke meja diskusi?</h2>
              <p className="mt-4 max-w-2xl font-medium leading-relaxed">Ceritakan kebutuhan sekolah, jenis acara, dan hasil akhir yang diharapkan melalui WhatsApp.</p>
            </div>
            <div className="flex flex-col justify-center border-t-2 border-black p-6 lg:border-l-2 lg:border-t-0 lg:p-8">
              {status === 'loading' && <div role="status" className="flex min-h-11 items-center gap-3 border-2 border-black px-4 py-3 font-bold"><RefreshCw aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />Menyiapkan kontak...</div>}
              {status === 'error' && <div role="alert" className="border-2 border-black p-4"><p className="font-bold">Kontak terbaru gagal dimuat. Nomor cadangan tetap tersedia.</p><button type="button" onClick={() => { setStatus('loading'); void loadSettings(); }} className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-[4px] border-2 border-black bg-[#F6BF75] px-4 py-2 text-sm font-bold transition-colors hover:bg-white ${focusStyle}`}><RefreshCw aria-hidden="true" className="h-4 w-4" /> Muat ulang kontak</button></div>}
              {status === 'ready' && !settings && <div role="status" className="border-2 border-black p-4 font-bold">Data kontak belum tersedia. Gunakan nomor WhatsApp cadangan.</div>}
              {status !== 'loading' && <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-black px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#4150B1] ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-5 w-5" /> Tanya via WhatsApp</a>}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
