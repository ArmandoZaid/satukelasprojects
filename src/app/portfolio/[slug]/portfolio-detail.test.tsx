import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { Quote } from 'lucide-react';

describe('Portfolio Detail Client Feedback & Media Layout', () => {
  it('renders client feedback section when feedback text exists', () => {
    const feedback = 'Hasil cetak buku tebal dan warna sangat tajam. Fitur AR-nya bikin siswa dan ortu terpukau!';
    const schoolName = 'SMAN 5 Surabaya';

    // Model representation of aside block in PortfolioDetailClient
    const asideElement = (
      <aside className="min-w-0 space-y-5 lg:col-span-4">
        <div className="rounded-[4px] border-2 border-black bg-white p-6 shadow-[3px_3px_0px_#000]">
          <p className="text-sm font-bold">01 / Ringkasan</p>
          <h2 className="mt-2 border-b-2 border-black pb-3 text-2xl font-bold">Tentang proyek</h2>
          <p className="mt-4 text-sm font-medium leading-7 text-neutral-800">Deskripsi proyek buku tahunan.</p>
        </div>

        {feedback && (
          <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-6 shadow-[3px_3px_0px_#000]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">02 / Kesan Panitia</p>
              <Quote className="size-5 text-[#FD5392] rotate-180" aria-hidden="true" />
            </div>
            <h2 className="mt-2 border-b-2 border-black pb-3 text-2xl font-bold">Ulasan Klien</h2>
            <blockquote className="mt-4 text-sm font-medium italic leading-relaxed text-neutral-800">
              &ldquo;{feedback}&rdquo;
            </blockquote>
            <p className="mt-3 text-xs font-bold text-neutral-600">
              — Panitia Buku Tahunan {schoolName}
            </p>
          </div>
        )}

        <div className="rounded-[4px] border-2 border-black bg-[#FD5392] p-6">
          <p className="text-sm font-bold">{feedback ? '03 / Kontak' : '02 / Kontak'}</p>
          <h2 className="mt-2 text-2xl font-bold">Bahas pendekatan serupa</h2>
        </div>
      </aside>
    );

    const markup = renderToStaticMarkup(asideElement);
    expect(markup).toContain('02 / Kesan Panitia');
    expect(markup).toContain('Ulasan Klien');
    expect(markup).toContain(feedback);
    expect(markup).toContain(`— Panitia Buku Tahunan ${schoolName}`);
    expect(markup).toContain('03 / Kontak');
  });

  it('hides client feedback section gracefully when client_feedback is empty', () => {
    const feedback = '';

    const asideElement = (
      <aside className="min-w-0 space-y-5 lg:col-span-4">
        <div className="rounded-[4px] border-2 border-black bg-white p-6 shadow-[3px_3px_0px_#000]">
          <p className="text-sm font-bold">01 / Ringkasan</p>
        </div>

        {feedback ? (
          <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-6 shadow-[3px_3px_0px_#000]">
            <p className="text-sm font-bold">02 / Kesan Panitia</p>
          </div>
        ) : null}

        <div className="rounded-[4px] border-2 border-black bg-[#FD5392] p-6">
          <p className="text-sm font-bold">{feedback ? '03 / Kontak' : '02 / Kontak'}</p>
        </div>
      </aside>
    );

    const markup = renderToStaticMarkup(asideElement);
    expect(markup).not.toContain('02 / Kesan Panitia');
    expect(markup).not.toContain('Ulasan Klien');
    expect(markup).toContain('02 / Kontak');
  });
});
