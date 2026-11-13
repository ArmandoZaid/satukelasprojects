'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { PublicPartnersSection } from '@/components/public/PublicPartnersSection';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';
import { Check, Eye, MessageSquare, RefreshCw, Target } from 'lucide-react';

const FALLBACK_WHATSAPP = '6281234567890';
const focusStyle = 'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#4150B1]';

export default function AboutClient() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [activeCrew, setActiveCrew] = useState<'photographer' | 'editor' | 'director'>('photographer');

  const crewDetails = {
    photographer: {
      name: 'Tim Fotografi & Tata Cahaya',
      role: 'Sesi Lapangan & Foto Studio',
      variant: 'photographer' as const,
      badgeColor: 'bg-[#FFBD12]',
      quote: 'Kami mengarahkan pose secara santai agar ekspresi siswa tetap natural dan membawa lighting studio portabel ke sekolah.',
      skills: ['Pengarahan pose candid & kelompok', 'Tata cahaya portabel sekolah', 'Retouching tone seragam angkatan'],
    },
    editor: {
      name: 'Tim Desain & Tata Letak',
      role: 'Studio Grafis & Proofing',
      variant: 'editor' as const,
      badgeColor: 'bg-[#FD5392]',
      quote: 'Setiap angkatan punya ceritanya sendiri. Kami menyusun layout eksklusif dan mengintegrasikan penanda AR interaktif.',
      skills: ['Desain layout buku tahunan', 'Aktivasi barcode & marker AR', 'Uji coba ketebalan dan cetak fisik'],
    },
    director: {
      name: 'Pengarah Lapangan & Acara',
      role: 'Koordinasi Panitia & Rundown',
      variant: 'director' as const,
      badgeColor: 'bg-[#00C6AE]',
      quote: 'Kunci pemotretan sekolah yang lancar adalah koordinasi waktu yang presisi antara panitia OSIS dan pihak sekolah.',
      skills: ['Penjadwalan sesi foto per kelas', 'Briefing panitia & wali kelas', 'Manajemen timeline produksi'],
    },
  };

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
            <div className="flex flex-col justify-between border-t-2 border-black bg-[#F8F6EF] p-5 sm:p-6 lg:border-l-2 lg:border-t-0">
              <div>
                <span className="inline-block border border-black bg-[#FFBD12] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-black">Studio kreatif Surabaya</span>
                <p className="mt-4 text-base font-semibold leading-relaxed">
                  Studio kreatif berbasis di Surabaya yang berfokus pada buku tahunan dengan fitur Augmented Reality, video profile, dan dokumentasi sekolah.
                </p>
              </div>
              <div className="mt-6 overflow-hidden border-t-2 border-black pt-4">
                <div className="flex items-end justify-center">
                  <CharacterPerson variant="arms-crossed" className="h-auto w-full max-w-[15rem] translate-y-[2px]" />
                </div>
                <div className="border-t-2 border-black bg-white px-3 py-2 text-center text-xs font-bold">
                  Karakter editorial resmi Satukelas
                </div>
              </div>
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

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="border-2 border-black bg-[#F8F6EF]">
            <div className="border-b-2 border-black bg-white p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <span className="border border-black bg-[#FD5392] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">Di Balik Layar</span>
                  <h2 className="mt-3 text-3xl font-black sm:text-4xl">Tim Produksi Kreatif Satukelas</h2>
                  <p className="mt-2 text-sm sm:text-base font-medium text-neutral-700">Kenali peran tim yang mendampingi angkatanmu dari perencanaan hingga buku selesai dicetak.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['photographer', 'editor', 'director'] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setActiveCrew(role)}
                      className={`border-2 border-black px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
                        activeCrew === role
                          ? `${crewDetails[role].badgeColor} text-black shadow-[3px_3px_0px_0px_#000]`
                          : 'bg-white hover:bg-neutral-100'
                      }`}
                    >
                      {role === 'photographer' ? '📸 Fotografer' : role === 'editor' ? '🎨 Editor' : '🎬 Director'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_20rem] items-end">
              <div className="p-6 sm:p-8 space-y-5">
                <div className="inline-block border-2 border-black bg-white px-3 py-1 text-xs sm:text-sm font-extrabold shadow-[2px_2px_0px_0px_#000]">
                  {crewDetails[activeCrew].name}
                </div>
                <div className="relative border-2 border-black bg-white p-4 sm:p-5 text-sm sm:text-base font-bold leading-relaxed shadow-[4px_4px_0px_0px_#000]">
                  <p>&quot;{crewDetails[activeCrew].quote}&quot;</p>
                  <div className="absolute -bottom-2.5 left-8 size-4 rotate-45 border-b-2 border-r-2 border-black bg-white" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-neutral-600 mb-2">Fokus Pekerjaan:</p>
                  <ul className="grid sm:grid-cols-2 gap-2 text-xs sm:text-sm font-semibold">
                    {crewDetails[activeCrew].skills.map((skill, i) => (
                      <li key={i} className="flex items-center gap-2 border border-black bg-white px-3 py-2">
                        <span className="size-2 border border-black bg-[#FD5392]" />
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex justify-center border-t-2 border-black lg:border-l-2 lg:border-t-0 bg-white p-4">
                <div className="h-60 w-52 sm:h-72 sm:w-60 flex items-end justify-center">
                  <CharacterPerson variant={crewDetails[activeCrew].variant} className="h-full w-full object-contain translate-y-[2px]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <PublicPartnersSection />

        <section className="mx-auto mt-6 max-w-7xl px-4 sm:mt-10 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1.2fr)_22rem]">
            <div className="bg-black p-6 text-white sm:p-10 lg:p-12">
              <p className="text-sm font-bold text-[#F6BF75]">Bicarakan proyeknya</p>
              <h2 className="mt-4 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">Punya konsep yang ingin dibawa ke meja diskusi?</h2>
              <p className="mt-4 max-w-2xl font-medium leading-relaxed">Ceritakan kebutuhan sekolah, jenis acara, dan hasil akhir yang diharapkan melalui WhatsApp.</p>
              <div className="mt-8">
                {status === 'loading' && <div role="status" className="flex min-h-11 items-center gap-3 border-2 border-white px-4 py-3 font-bold"><RefreshCw aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />Menyiapkan kontak...</div>}
                {status === 'error' && <div role="alert" className="border-2 border-white p-4"><p className="font-bold">Kontak terbaru gagal dimuat. Nomor cadangan tetap tersedia.</p><button type="button" onClick={() => { setStatus('loading'); void loadSettings(); }} className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-[4px] border-2 border-white bg-[#F6BF75] px-4 py-2 text-sm font-bold text-black transition-colors hover:bg-white ${focusStyle}`}><RefreshCw aria-hidden="true" className="h-4 w-4" /> Muat ulang kontak</button></div>}
                {status === 'ready' && !settings && <div role="status" className="border-2 border-white p-4 font-bold">Data kontak belum tersedia. Gunakan nomor WhatsApp cadangan.</div>}
                {status !== 'loading' && <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-white bg-[#FD5392] px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-white ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-5 w-5" /> Tanya via WhatsApp</a>}
              </div>
            </div>
            <div className="flex flex-col justify-between border-t-2 border-black bg-[#F8F6EF] p-6 lg:border-l-2 lg:border-t-0">
              <div className="relative border-2 border-black bg-white p-3 text-xs sm:text-sm font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
                <p>&quot;Diskusikan ide tema buku tahunan atau video sekolahmu bersama tim kami.&quot;</p>
                <div className="absolute -bottom-2 left-6 size-3 rotate-45 border-b-2 border-r-2 border-black bg-white" />
              </div>
              <div className="mt-4 flex items-end justify-center overflow-hidden">
                <CharacterPerson variant="presenting" className="h-auto w-full max-w-[14rem] translate-y-[2px]" />
              </div>
              <div className="border-t-2 border-black bg-white px-4 py-2.5 text-center text-xs font-bold">
                Konsultasi Bebas Biaya
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
