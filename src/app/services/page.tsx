'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { getServices, getSiteSettings } from '@/lib/data-service';
import { formatCurrency } from '@/lib/utils';
import { ServiceItem, SiteSettings } from '@/types';
import { ArrowRight, Check, MessageSquare, RefreshCw } from 'lucide-react';

const FALLBACK_WHATSAPP = '6281234567890';
const ACCENTS = ['bg-[#FD5392]', 'bg-[#F6BF75]', 'bg-[#D77185]', 'bg-[#8766AC] text-white', 'bg-[#4150B1] text-white'];
const focusStyle = 'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#4150B1]';

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [activeStep, setActiveStep] = useState<number>(0);

  const workflowSteps = [
    {
      step: '01',
      title: 'Diskusi Konsep & Estimasi',
      badge: 'Tahap Perencanaan',
      badgeColor: 'bg-[#FFBD12]',
      variant: 'thoughtful' as const,
      bubble: 'Tentukan tema visual angkatan, jumlah murid, dan simulasi biaya per siswa secara transparan.',
      points: ['Simulasi harga per peserta', 'Eksplorasi tema & moodboard', 'Penentuan fitur cetak + AR'],
    },
    {
      step: '02',
      title: 'Rundown & Briefing Sekolah',
      badge: 'Tahap Koordinasi',
      badgeColor: 'bg-[#00C6AE]',
      variant: 'director' as const,
      bubble: 'Jadwal pemotretan disusun per kelas agar kegiatan belajar di sekolah tetap tertib dan terarah.',
      points: ['Penyusunan jadwal sesi per kelas', 'Briefing seragam & konsep foto', 'Survei spot foto di sekolah'],
    },
    {
      step: '03',
      title: 'Sesi Foto & Rekaman Video',
      badge: 'Tahap Eksekusi',
      badgeColor: 'bg-[#FD5392]',
      variant: 'photographer' as const,
      bubble: 'Tim fotografer membawa peralatan lighting studio portabel untuk pemotretan kelas dan perorangan.',
      points: ['Lighting studio di lokasi sekolah', 'Sesi foto kelas dan dewan guru', 'Pengambilan footage video profile'],
    },
    {
      step: '04',
      title: 'Desain Layout, Cetak & AR',
      badge: 'Tahap Finalisasi',
      badgeColor: 'bg-[#F6BF75]',
      variant: 'editor' as const,
      bubble: 'Penyusunan tata letak editorial, koreksi warna, proofing dummy fisik, dan aktivasi penanda AR.',
      points: ['Desain layout bertema per angkatan', 'Proofing dummy cetak fisik', 'Integrasi video pada penanda AR'],
    },
  ];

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
    <div className="flex min-h-screen flex-col bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 overflow-x-hidden pb-16 pt-24 sm:pb-20 sm:pt-28">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="bg-[#FD5392] p-6 sm:p-10 lg:p-12">
              <p className="mb-8 text-sm font-bold">Layanan kreatif sekolah</p>
              <h1 className="max-w-4xl text-4xl font-black leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-7xl">Satu proyek, banyak cara untuk dikenang.</h1>
            </div>
            <div className="flex flex-col justify-between border-t-2 border-black bg-[#F8F6EF] p-5 sm:p-6 lg:border-l-2 lg:border-t-0">
              <div>
                <span className="inline-block border border-black bg-[#FFBD12] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-black">Paket / Produksi / Diskusi</span>
                <p className="mt-3 text-sm sm:text-base font-semibold leading-relaxed">
                  Pilih layanan sesuai kebutuhan angkatan sekolah atau acara. Rincian dan harga tetap mengikuti data paket yang tersedia.
                </p>
              </div>
              <div className="mt-4 overflow-hidden border-t-2 border-black pt-3">
                <div className="flex items-end justify-center">
                  <CharacterPerson variant="open-gesture" className="h-auto w-full max-w-[15rem] translate-y-[2px]" />
                </div>
                <div className="border-t-2 border-black bg-white px-3 py-1.5 text-center text-xs font-bold">
                  Konsultasi Konsep Tanpa Biaya
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-live="polite" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          {status === 'loading' && <div role="status" className="flex min-h-52 items-center justify-center border-2 border-black bg-[#F6BF75] p-8 text-center"><div><RefreshCw aria-hidden="true" className="mx-auto h-8 w-8 animate-spin motion-reduce:animate-none" /><p className="mt-5 text-lg font-bold">Memuat daftar layanan dan harga...</p></div></div>}
          {status === 'error' && <div role="alert" className="border-2 border-black bg-[#F86F64] p-6 sm:p-8"><p className="text-sm font-bold">Data tidak tersambung</p><h2 className="mt-3 text-2xl font-black">Daftar layanan gagal dimuat.</h2><p className="mt-3 font-medium">Periksa koneksi, lalu coba kembali. Tidak ada data paket yang ditampilkan sebagian.</p><button type="button" onClick={() => { setStatus('loading'); void loadData(); }} className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded-[4px] border-2 border-black bg-white px-5 py-2 text-sm font-bold transition-colors hover:bg-[#F6BF75] ${focusStyle}`}><RefreshCw aria-hidden="true" className="h-4 w-4" /> Muat ulang layanan</button></div>}
          {status === 'ready' && services.length === 0 && <div role="status" className="border-2 border-black bg-[#8766AC] p-6 text-white sm:p-8"><p className="text-sm font-bold">Daftar layanan</p><h2 className="mt-3 text-2xl font-black">Belum ada layanan yang ditampilkan.</h2><p className="mt-3 font-medium">Hubungi tim untuk membicarakan kebutuhan proyek sekolah Anda.</p><a href={customWaUrl} target="_blank" rel="noopener noreferrer" className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded-[4px] border-2 border-black bg-white px-5 py-2 text-sm font-bold text-black transition-colors hover:bg-[#F6BF75] ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-4 w-4" /> Tanya via WhatsApp</a></div>}

          {status === 'ready' && services.length > 0 && (
            <div className="grid grid-cols-1 border-l-2 border-t-2 border-black md:grid-cols-2 xl:grid-cols-3">
              {services.map((service, index) => {
                const waInquiry = `https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Satukelas Projects, saya ingin tanya detail layanan ${service.title}.`)}`;
                return (
                  <article key={service.id} id={service.slug} className="scroll-mt-28 border-b-2 border-r-2 border-black bg-white">
                    <div className="relative border-b-2 border-black">
                      <Image src={service.image_url} alt={service.title} width={900} height={675} sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="aspect-[4/3] h-full w-full object-cover" />
                      <span className={`absolute bottom-0 left-0 border-r-2 border-t-2 border-black px-3 py-2 text-xs font-bold ${ACCENTS[index % ACCENTS.length]}`}>{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <div className="flex flex-col p-5 sm:p-6">
                      <div className="min-h-14"><p className="text-sm font-bold text-[#8766AC]">{service.tagline}</p>{service.badge && <p className="mt-2 text-xs font-bold text-[#4150B1]">{service.badge}</p>}</div>
                      <h2 className="mt-5 text-2xl font-black leading-tight">{service.title}</h2>
                      <p className="mt-4 font-medium leading-relaxed">{service.description}</p>
                      <ul className="mt-6 divide-y-2 divide-black border-y-2 border-black">{service.features.map((feature) => <li key={feature} className="flex items-start gap-2 py-3 text-sm font-semibold"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#8766AC]" strokeWidth={3} /><span>{feature}</span></li>)}</ul>
                      <div className="mt-6 border-2 border-black bg-[#F6BF75] p-4"><span className="block text-xs font-bold">Estimasi mulai dari</span>{service.starting_price ? <span className="mt-1 block text-2xl font-black">{formatCurrency(service.starting_price)}{service.slug === 'buku-tahunan-sekolah-ar' && <span className="text-sm font-bold"> / siswa</span>}</span> : <span className="mt-1 block font-bold">Harga menyesuaikan skala proyek</span>}</div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-1 2xl:grid-cols-2">
                        <Link href={`/services/${service.slug}`} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-[#F6BF75] ${focusStyle}`}>Rincian paket <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
                        <a href={waInquiry} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-black px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#4150B1] ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-4 w-4" /> Tanya paket</a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="border-2 border-black bg-[#F8F6EF]">
            <div className="border-b-2 border-black bg-white p-6 sm:p-8">
              <span className="border border-black bg-[#FFBD12] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">Alur Pemesanan</span>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">Bagaimana Kami Membantu Angkatanmu</h2>
              <p className="mt-2 text-sm sm:text-base font-medium text-neutral-700">Pilih tahapan alur kerja di bawah untuk melihat rincian proses dari perencanaan sampai cetak.</p>
              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-2">
                {workflowSteps.map((wf, idx) => (
                  <button
                    key={wf.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`border-2 border-black p-3 text-left transition-all ${
                      activeStep === idx
                        ? `${wf.badgeColor} text-black shadow-[3px_3px_0px_0px_#000] -translate-y-0.5`
                        : 'bg-white hover:bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    <span className="block text-xs font-black uppercase">{wf.step} / {wf.badge}</span>
                    <span className="mt-1 block text-xs sm:text-sm font-bold leading-snug">{wf.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_20rem] items-end">
              <div className="p-6 sm:p-8 space-y-4">
                <div className="inline-block border-2 border-black bg-white px-3 py-1 text-xs sm:text-sm font-extrabold shadow-[2px_2px_0px_0px_#000]">
                  Langkah {workflowSteps[activeStep].step}: {workflowSteps[activeStep].title}
                </div>
                <div className="relative border-2 border-black bg-white p-4 sm:p-5 text-sm sm:text-base font-bold leading-relaxed shadow-[4px_4px_0px_0px_#000]">
                  <p>&quot;{workflowSteps[activeStep].bubble}&quot;</p>
                  <div className="absolute -bottom-2.5 left-8 size-4 rotate-45 border-b-2 border-r-2 border-black bg-white" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-neutral-600 mb-2">Hal Penting Pada Tahap Ini:</p>
                  <ul className="space-y-1.5 text-xs sm:text-sm font-semibold">
                    {workflowSteps[activeStep].points.map((pt, i) => (
                      <li key={i} className="flex items-center gap-2 border border-black bg-white px-3 py-2">
                        <span className="size-2 border border-black bg-[#FD5392]" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex justify-center border-t-2 border-black lg:border-l-2 lg:border-t-0 bg-white p-4">
                <div className="h-60 w-52 sm:h-72 sm:w-60 flex items-end justify-center">
                  <CharacterPerson variant={workflowSteps[activeStep].variant} className="h-full w-full object-contain translate-y-[2px]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1.2fr)_22rem]">
            <div className="bg-black p-6 sm:p-9 text-white">
              <p className="text-sm font-bold text-[#F6BF75]">Paket khusus</p>
              <h2 className="mt-4 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">Kebutuhan sekolah tidak selalu muat dalam satu paket.</h2>
              <p className="mt-4 max-w-2xl font-medium leading-relaxed">Sampaikan jumlah peserta, konsep, hasil akhir, dan ruang lingkup proyek agar tim dapat menyiapkan pembahasan yang relevan.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={customWaUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-white bg-[#FD5392] px-5 py-3 text-sm font-bold text-black transition-colors hover:bg-white ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-5 w-5" /> Diskusi via WhatsApp</a>
                <Link href="/contact" className={`inline-flex min-h-11 items-center justify-center rounded-[4px] border-2 border-white bg-black px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black ${focusStyle}`}>Isi formulir penawaran</Link>
              </div>
            </div>
            <div className="flex flex-col justify-between border-t-2 border-black bg-[#F8F6EF] p-5 lg:border-l-2 lg:border-t-0 lg:p-6">
              <div className="relative border-2 border-black bg-white p-3 text-xs sm:text-sm font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
                <p>&quot;Kombinasikan buku tahunan dengan video dokumentasi atau drone sesuai kebutuhan.&quot;</p>
                <div className="absolute -bottom-2 left-6 size-3 rotate-45 border-b-2 border-r-2 border-black bg-white" />
              </div>
              <div className="mt-4 flex items-end justify-center overflow-hidden">
                <CharacterPerson variant="presenting" className="h-auto w-full max-w-[14rem] translate-y-[2px]" />
              </div>
              <div className="border-t-2 border-black bg-white px-3 py-2 text-center text-xs font-bold">
                Solusi Fleksibel Satukelas
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
