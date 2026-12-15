'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { buildWhatsappUrl, contactCtaLabel, whatsappLinkProps } from '@/lib/public-contact';
import { getServiceFaqs } from '@/lib/service-faq';
import { ServiceItem, SiteSettings } from '@/types';
import { ArrowLeft, Check, MessageSquare, Plus } from 'lucide-react';

const focusStyle = 'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#4150B1]';

type ServiceDetailClientProps = {
  service: ServiceItem;
  settings: SiteSettings | null;
};

export default function ServiceDetailClient({ service, settings }: ServiceDetailClientProps) {
  const [selectedTip, setSelectedTip] = useState<number>(0);

  const tips = getServiceFaqs(service.slug);
  const waLink = whatsappLinkProps(
    buildWhatsappUrl(settings?.whatsapp_number, `Halo Satukelas Projects, saya tertarik tanya detail paket ${service.title}.`)
  );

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
            <div className="border-t-2 border-black lg:col-span-5 lg:border-l-2 lg:border-t-0"><Image src={service.image_url} alt={service.title} width={900} height={675} sizes="(min-width: 1280px) 520px, (min-width: 1024px) 42vw, calc(100vw - 2rem)" preload fetchPriority="high" className="aspect-[4/3] h-full w-full object-cover" /></div>
            <div className="grid border-t-2 border-black md:grid-cols-2 lg:col-span-12 lg:grid-cols-[1fr_22rem]">
              <div className="bg-[#F8F6EF] p-5 sm:p-6">
                <span className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Konsultasi Paket</span>
                <span className="mt-1 block text-lg font-black sm:text-xl text-black">Spesifikasi & Fasilitas Disesuaikan Kebutuhan Angkatan</span>
              </div>
              <div className="border-t-2 border-black p-5 sm:p-6 md:border-l-2 md:border-t-0">
                <a {...waLink} className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] border-2 border-black bg-black px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#4150B1] ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-5 w-5" /> Tanya paket ini</a>
              </div>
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
            ) : <div role="status" className="border-2 border-black bg-[#F6BF75] p-6 font-bold">Rincian fitur belum tersedia. Tanyakan ruang lingkup paket {waLink.target ? 'melalui WhatsApp' : 'melalui formulir kontak'}.</div>}
          </div>
        </section>

        <section aria-labelledby="service-faq-heading" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="border-2 border-black bg-[#F8F6EF]">
            <div className="border-b-2 border-black bg-white p-6 sm:p-8">
              <span className="border border-black bg-[#FFBD12] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">Panduan Produksi</span>
              <h2 id="service-faq-heading" className="mt-3 text-3xl font-black sm:text-4xl">Pertanyaan Sering Ditanyakan seputar Layanan Ini</h2>
              <p className="mt-2 text-sm sm:text-base font-medium text-neutral-700">Buka pertanyaan di bawah untuk melihat penjelasan tim kreatif kami.</p>
            </div>

            <div className="grid lg:grid-cols-[1fr_20rem] items-end">
              {/* Semua jawaban ada di HTML (sama dengan FAQPage JSON-LD); <details> memberi buka/tutup yang aksesibel tanpa JavaScript. */}
              <div className="p-6 sm:p-8 space-y-3">
                {tips.map((tip, idx) => (
                  <details
                    key={tip.q}
                    open={idx === 0}
                    onToggle={(event) => {
                      if (event.currentTarget.open) setSelectedTip(idx);
                    }}
                    className="group border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000]"
                  >
                    <summary className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm sm:text-base font-bold group-open:bg-[#FD5392] [&::-webkit-details-marker]:hidden ${focusStyle}`}>
                      {tip.q}
                      <Plus aria-hidden="true" className="size-5 shrink-0 transition-transform group-open:rotate-45" strokeWidth={3} />
                    </summary>
                    <p data-faq-answer className="border-t-2 border-black p-4 sm:p-5 text-sm sm:text-base font-semibold leading-relaxed">{tip.a}</p>
                  </details>
                ))}
                <p className="pt-2 text-xs font-bold text-neutral-600">
                  Konsultasikan spesifikasi rinci buku atau video sekolahmu bersama tim produksi Satukelas Projects.
                </p>
              </div>
              <div className="flex justify-center border-t-2 border-black lg:border-l-2 lg:border-t-0 bg-white p-4">
                <div className="h-60 w-52 sm:h-72 sm:w-60 flex items-end justify-center">
                  <CharacterPerson
                    variant={tips[selectedTip].char}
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
              <p className="mt-4 max-w-2xl font-medium leading-relaxed">Minta rincian harga, ruang lingkup produksi, atau jadwal pembahasan langsung {waLink.target ? 'melalui WhatsApp' : 'melalui formulir kontak'}.</p>
              <div className="mt-8">
                <a {...waLink} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border-2 border-white bg-[#FD5392] px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-white ${focusStyle}`}><MessageSquare aria-hidden="true" className="h-5 w-5" /> {contactCtaLabel(waLink, 'Hubungi via WhatsApp')}</a>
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
