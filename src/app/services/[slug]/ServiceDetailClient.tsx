'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { getServiceBySlug, getSiteSettings } from '@/lib/data-service';
import { formatCurrency } from '@/lib/utils';
import { ServiceItem, SiteSettings } from '@/types';
import { ArrowLeft, Check, MessageSquare, RefreshCw } from 'lucide-react';

const FALLBACK_WHATSAPP = '6281234567890';
const focusStyle = 'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#4150B1]';

function StateShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-black">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">{children}</main>
      <Footer />
    </div>
  );
}

export default function ServiceDetailClient() {
  const params = useParams();
  const slug = typeof params?.slug === 'string' ? params.slug : '';

  const [service, setService] = useState<ServiceItem | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'not-found' | 'error'>('loading');
  const [selectedTip, setSelectedTip] = useState<number>(0);

  const tipsBTS = [
    {
      q: 'Berapa lama estimasi produksi buku?',
      a: 'Rata-rata 2 hingga 3 bulan sejak sesi pemotretan selesai, tergantung kelengkapan data siswa dan proses approval dummy cetak.',
      char: 'wrist-device' as const,
    },
    {
      q: 'Bagaimana cara siswa menikmati fitur AR?',
      a: 'Cukup scan penanda foto di halaman fisik menggunakan ponsel, video perpisahan atau behind-the-scenes langsung berputar!',
      char: 'thoughtful' as const,
    },
    {
      q: 'Apakah bisa request konsep desain bebas?',
      a: 'Bisa banget! Tim desainer Satukelas membuat layout custom per angkatan, bukan template kaku yang pasaran.',
      char: 'editor' as const,
    },
  ];

  const tipsGeneral = [
    {
      q: 'Apakah peralatan studio dibawa ke sekolah?',
      a: 'Ya, seluruh perlengkapan lighting studio profesional, audio wireless, dan kamera sinema dibawa langsung ke lokasi sekolah.',
      char: 'photographer' as const,
    },
    {
      q: 'Bagaimana alur penyusunan rundown?',
      a: 'Kami susun jadwal pemotretan dan shooting bertahap per kelas agar kegiatan belajar di sekolah tetap berjalan nyaman.',
      char: 'director' as const,
    },
    {
      q: 'Berapa format hasil akhir yang didapatkan?',
      a: 'Mulai dari master resolusi 4K untuk arsip sekolah, teaser vertikal untuk Instagram/TikTok, hingga format cetak eksklusif.',
      char: 'presenting' as const,
    },
  ];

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
      <StateShell>
        <div role="status" className="w-full max-w-xl border-2 border-black bg-[#F6BF75] p-7 sm:p-10">
          <RefreshCw aria-hidden="true" className="h-8 w-8 animate-spin motion-reduce:animate-none" />
          <p className="mt-8 text-sm font-bold">Rincian layanan</p>
          <h1 className="mt-3 text-3xl font-black">Menyiapkan rincian layanan...</h1>
          <p className="mt-3 font-medium">Data paket, fitur, harga, dan kontak sedang dimuat.</p>
          <Link href="/services" className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-white px-5 py-3 text-sm font-bold transition-colors hover:bg-[#FD5392] ${focusStyle}`}><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke layanan</Link>
        </div>
      </StateShell>
    );
  }

  if (status === 'error') {
    return (
      <StateShell>
        <div role="alert" className="w-full max-w-xl border-2 border-black bg-[#F86F64] p-7 sm:p-10">
          <p className="text-sm font-bold">Data tidak tersambung</p>
          <h1 className="mt-3 text-3xl font-black">Rincian layanan gagal dimuat.</h1>
          <p className="mt-3 font-medium">Coba muat ulang. Jika masalah berlanjut, kembali ke daftar layanan.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => { setStatus('loading'); void loadData(); }} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-black px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#4150B1] ${focusStyle}`}><RefreshCw aria-hidden="true" className="h-4 w-4" /> Muat ulang</button>
            <Link href="/services" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-white px-5 py-3 text-sm font-bold transition-colors hover:bg-[#F6BF75] ${focusStyle}`}><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke layanan</Link>
          </div>
        </div>
      </StateShell>
    );
  }

  if (status === 'not-found' || !service) {
    return (
      <StateShell>
        <div role="status" className="w-full max-w-xl border-2 border-black bg-[#8766AC] p-7 text-white sm:p-10">
          <p className="text-sm font-bold">Layanan tidak ditemukan</p>
          <h1 className="mt-3 text-3xl font-black">Tautan ini tidak memiliki paket yang aktif.</h1>
          <p className="mt-3 font-medium">Periksa alamat halaman atau pilih layanan lain dari daftar yang tersedia.</p>
          <Link href="/services" className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-white px-5 py-3 text-sm font-bold text-black transition-colors hover:bg-[#F6BF75] ${focusStyle}`}><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke layanan</Link>
        </div>
      </StateShell>
    );
  }

  const waNumber = settings?.whatsapp_number || FALLBACK_WHATSAPP;
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Halo Satukelas Projects, saya tertarik tanya detail paket ${service.title}.`
  )}`;

  return (
    <div className="flex min-h-screen flex-col bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 overflow-x-hidden pb-16 pt-24 sm:pb-20 sm:pt-28">
        <div className="mx-auto mb-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/services" className={`inline-flex min-h-11 items-center gap-2 rounded-[4px] border-2 border-black px-4 py-2 text-sm font-bold transition-colors hover:bg-[#F6BF75] ${focusStyle}`}><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Kembali ke semua layanan</Link>
        </div>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-12">
            <div className="flex flex-col justify-center bg-[#FD5392] p-6 sm:p-10 lg:col-span-7 lg:p-12">
              <div className="flex flex-wrap gap-2 text-sm font-bold"><span>Layanan</span>{service.badge && <span className="border-l-2 border-black pl-2">{service.badge}</span>}</div>
              <h1 className="mt-8 text-4xl font-black leading-[1.02] tracking-[-0.035em] sm:text-6xl">{service.title}</h1>
              <p className="mt-6 max-w-3xl text-lg font-bold leading-relaxed">{service.tagline}</p>
              <p className="mt-5 max-w-3xl font-medium leading-relaxed">{service.description}</p>
            </div>
            <div className="border-t-2 border-black lg:col-span-5 lg:border-l-2 lg:border-t-0"><Image src={service.image_url} alt={service.title} width={900} height={675} sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/3] h-full w-full object-cover" /></div>
            <div className="grid border-t-2 border-black md:grid-cols-2 lg:col-span-12 lg:grid-cols-[1fr_22rem]">
              <div className="bg-[#F6BF75] p-5 sm:p-6"><span className="block text-xs font-bold">Estimasi mulai dari</span><span className="mt-1 block text-2xl font-black sm:text-3xl">{service.starting_price ? formatCurrency(service.starting_price) : 'Menyesuaikan proyek'}{service.starting_price && service.slug === 'buku-tahunan-sekolah-ar' && <span className="text-sm font-bold"> / siswa</span>}</span></div>
              <div className="border-t-2 border-black p-5 sm:p-6 md:border-l-2 md:border-t-0"><a href={waUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-black px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#4150B1] ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-5 w-5" /> Tanya paket ini</a></div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
            <div><p className="text-sm font-bold text-[#8766AC]">Isi paket</p><h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Yang tercantum dalam layanan ini.</h2></div>
            {service.features.length > 0 ? (
              <div className="grid grid-cols-1 border-l-2 border-t-2 border-black md:grid-cols-2 xl:grid-cols-3">
                {service.features.map((feature, index) => (
                  <div key={feature} className={`flex min-h-36 flex-col justify-between border-b-2 border-r-2 border-black p-5 ${index % 3 === 1 ? 'bg-[#F6BF75]' : index % 3 === 2 ? 'bg-[#FD5392]' : 'bg-white'}`}>
                    <span className="text-sm font-bold text-[#4150B1]">{String(index + 1).padStart(2, '0')}</span>
                    <span className="mt-8 flex items-start gap-3 font-semibold leading-relaxed"><Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={3} />{feature}</span>
                  </div>
                ))}
              </div>
            ) : <div role="status" className="border-2 border-black bg-[#F6BF75] p-6 font-bold">Rincian fitur belum tersedia. Tanyakan ruang lingkup paket melalui WhatsApp.</div>}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="border-2 border-black bg-[#F8F6EF]">
            <div className="border-b-2 border-black bg-white p-6 sm:p-8">
              <span className="border border-black bg-[#FFBD12] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">Panduan Produksi</span>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">Pertanyaan Sering Ditanyakan seputar Layanan Ini</h2>
              <p className="mt-2 text-sm sm:text-base font-medium text-neutral-700">Pilih topik di bawah untuk melihat penjelasan tim kreatif kami.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {(service.slug === 'buku-tahunan-sekolah-ar' ? tipsBTS : tipsGeneral).map((tip, idx) => (
                  <button
                    key={tip.q}
                    type="button"
                    onClick={() => setSelectedTip(idx)}
                    className={`border-2 border-black px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
                      selectedTip === idx
                        ? 'bg-[#FD5392] text-black shadow-[3px_3px_0px_0px_#000] -translate-y-0.5'
                        : 'bg-white hover:bg-neutral-100 text-neutral-800'
                    }`}
                  >
                    💬 {tip.q}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_20rem] items-end">
              <div className="p-6 sm:p-8 space-y-4">
                <div className="inline-block border-2 border-black bg-white px-3 py-1 text-xs sm:text-sm font-extrabold shadow-[2px_2px_0px_0px_#000]">
                  Jawaban Tim Kreatif:
                </div>
                <div className="relative border-2 border-black bg-white p-4 sm:p-5 text-sm sm:text-base font-bold leading-relaxed shadow-[4px_4px_0px_0px_#000]">
                  <p>&ldquo;{(service.slug === 'buku-tahunan-sekolah-ar' ? tipsBTS : tipsGeneral)[selectedTip].a}&rdquo;</p>
                  <div className="absolute -bottom-2.5 left-8 size-4 rotate-45 border-b-2 border-r-2 border-black bg-white" />
                </div>
                <p className="text-xs font-bold text-neutral-600">
                  Konsultasikan spesifikasi rinci buku atau video sekolahmu bersama tim produksi Satukelas Projects.
                </p>
              </div>
              <div className="flex justify-center border-t-2 border-black lg:border-l-2 lg:border-t-0 bg-white p-4">
                <div className="h-60 w-52 sm:h-72 sm:w-60 flex items-end justify-center">
                  <CharacterPerson
                    variant={(service.slug === 'buku-tahunan-sekolah-ar' ? tipsBTS : tipsGeneral)[selectedTip].char}
                    className="h-full w-full object-contain translate-y-[2px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1.2fr)_22rem]">
            <div className="bg-black p-6 sm:p-10 text-white lg:p-12">
              <p className="text-sm font-bold text-[#F6BF75]">Lanjutkan pembahasan</p>
              <h2 className="mt-4 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">Cocokkan paket dengan kebutuhan sekolah.</h2>
              <p className="mt-4 max-w-2xl font-medium leading-relaxed">Minta rincian harga, ruang lingkup produksi, atau jadwal pembahasan langsung melalui WhatsApp.</p>
              <div className="mt-8">
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-white bg-[#FD5392] px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-white ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-5 w-5" /> Hubungi via WhatsApp</a>
              </div>
            </div>
            <div className="flex flex-col justify-between border-t-2 border-black bg-[#F8F6EF] p-5 lg:border-l-2 lg:border-t-0 lg:p-6">
              <div className="relative border-2 border-black bg-white p-3 text-xs sm:text-sm font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
                <p>&ldquo;Siap membantu mewujudkan {service.title} terbaik untuk sekolahmu!&rdquo;</p>
                <div className="absolute -bottom-2 left-6 size-3 rotate-45 border-b-2 border-r-2 border-black bg-white" />
              </div>
              <div className="mt-4 flex items-end justify-center overflow-hidden">
                <CharacterPerson variant="presenting" className="h-auto w-full max-w-[14rem] translate-y-[2px]" />
              </div>
              <div className="border-t-2 border-black bg-white px-3 py-2 text-center text-xs font-bold">
                Respon Cepat via WhatsApp
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
