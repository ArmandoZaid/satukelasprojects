'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Handshake, RefreshCw } from 'lucide-react';
import type { PartnerItem } from '@/types';
import { parsePartners } from '@/lib/partners';

function PartnerLogo({ partner }: { partner: PartnerItem }) {
  const [failed, setFailed] = useState(false);
  if (!partner.logo_url || failed) return null;
  return (
    <Image
      src={partner.logo_url}
      alt={`Logo ${partner.name}`}
      width={240}
      height={96}
      unoptimized
      onError={() => setFailed(true)}
      className="mb-5 h-20 w-full object-contain sm:h-24"
    />
  );
}

type PartnersSectionProps = {
  partners?: PartnerItem[];
  status?: 'loading' | 'ready' | 'error';
  onRetry?: () => void;
};

export function PartnersSection({ partners = [], status = 'ready', onRetry }: PartnersSectionProps) {
  const items = parsePartners(partners);
  return (
    <section id="mitra-satukelas" aria-labelledby="partners-title" className="scroll-mt-24 border-y-2 border-black bg-white text-black">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid border-2 border-black md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div className="bg-[#FD5392] p-6 sm:p-8">
            <div className="mb-8 flex items-center gap-3 text-sm font-bold">
              <Handshake aria-hidden="true" className="size-6 shrink-0" />
              <span>Kolaborasi Satukelas</span>
            </div>
            <h2 id="partners-title" className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">Mitra Satukelas Projects</h2>
          </div>
          <div className="flex flex-col justify-center border-t-2 border-black p-6 sm:p-8 md:border-l-2 md:border-t-0">
            <p className="text-xl font-bold leading-snug sm:text-2xl">Cerita yang baik dikerjakan bersama.</p>
            <p className="mt-4 max-w-xl text-base leading-7 text-neutral-700">Kenali mitra yang berkolaborasi dengan Satukelas Projects dalam proses kreatif dan produksi.</p>
          </div>
        </div>

        {status === 'loading' ? (
          <p role="status" className="mt-6 flex items-center gap-3 border-2 border-black bg-[#F8F6EF] p-6 font-semibold">
            <RefreshCw aria-hidden="true" className="size-5 shrink-0 animate-spin motion-reduce:animate-none" />Memuat daftar mitra...
          </p>
        ) : status === 'error' ? (
          <div role="alert" className="mt-6 border-2 border-black bg-[#F8F6EF] p-6">
            <p className="font-semibold">Daftar mitra belum dapat dimuat.</p>
            {onRetry && <button type="button" onClick={onRetry} className="mt-4 inline-flex min-h-11 items-center gap-2 border-2 border-black bg-white px-4 py-2 font-bold hover:bg-[#F6BF75] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#4150B1]"><RefreshCw aria-hidden="true" className="size-4" />Muat ulang mitra</button>}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 border-2 border-black bg-[#F8F6EF] p-6 sm:p-8">
            <p className="font-bold">Daftar mitra belum dipublikasikan.</p>
            <p className="mt-2 text-sm leading-6 text-neutral-700">Informasi mitra akan ditampilkan setelah nama dan materi publikasinya dikonfirmasi.</p>
          </div>
        ) : (
          <ul aria-label="Daftar mitra" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((partner) => (
              <li key={partner.id} className="flex min-w-0 flex-col border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] sm:p-6">
                <PartnerLogo key={partner.logo_url} partner={partner} />
                <h3 className="break-words text-lg font-extrabold leading-snug">{partner.name}</h3>
                {partner.description && <p className="mt-2 break-words text-sm leading-6 text-neutral-700">{partner.description}</p>}
                {partner.website_url && <a href={partner.website_url} target="_blank" rel="noopener noreferrer" aria-label={`Kunjungi situs ${partner.name}`} className="mt-5 inline-flex min-h-11 items-center justify-between gap-2 border-t-2 border-black pt-3 text-sm font-bold underline decoration-[#FD5392] decoration-2 underline-offset-4 hover:text-[#4150B1] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#4150B1]">Kunjungi situs<ArrowUpRight aria-hidden="true" className="size-5 shrink-0" /></a>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
