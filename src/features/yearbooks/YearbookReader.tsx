'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import type { BookSnapshot } from '@gullabs/react-flipbook';
import { ArrowLeft, ArrowRight, BookOpen, Keyboard, LoaderCircle } from 'lucide-react';
import { FlipbookAdapter, type FlipbookAdapterHandle } from './FlipbookAdapter';
import { ReaderErrorBoundary } from './ReaderErrorBoundary';
import { getAdjacentPageIndex, getPageLabel } from './reader-navigation';
import type { DemoYearbook } from './yearbook-data';
import type { YearbookRecord } from '@/lib/yearbook-management';

interface YearbookReaderProps {
  yearbook: DemoYearbook | YearbookRecord;
}

export function YearbookReader({ yearbook }: YearbookReaderProps) {
  const adapterRef = useRef<FlipbookAdapterHandle | null>(null);
  const [snapshot, setSnapshot] = useState<BookSnapshot>({
    page: 0,
    pageCount: yearbook.pages.length,
    orientation: 'portrait',
    visiblePages: [0],
  });
  const [ready, setReady] = useState(false);
  const [navigationNotice, setNavigationNotice] = useState('');

  const visiblePages = snapshot.visiblePages.length > 0 ? snapshot.visiblePages : [snapshot.page];
  const firstVisible = visiblePages[0] ?? 0;
  const lastVisible = visiblePages.at(-1) ?? firstVisible;
  const atStart = firstVisible <= 0;
  const atEnd = lastVisible >= yearbook.pages.length - 1;
  const visibleLabel = visiblePages.map((page) => getPageLabel(page, yearbook.pages.length)).join(' — ');

  const turn = (direction: 'previous' | 'next') => {
    const nextPage = getAdjacentPageIndex(
      snapshot.page,
      yearbook.pages.length,
      direction,
      snapshot.orientation,
    );
    const accepted = adapterRef.current?.goTo(nextPage, true);

    if (accepted === false) setNavigationNotice('Reader masih menyiapkan halaman. Coba sekali lagi.');
    else setNavigationNotice('');
  };

  const jumpTo = (page: number) => {
    const accepted = adapterRef.current?.goTo(page, true);
    if (accepted === false) setNavigationNotice('Halaman belum dapat dibuka. Coba sekali lagi.');
    else setNavigationNotice('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target !== event.currentTarget) return;

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      turn(event.key === 'ArrowRight' ? 'next' : 'previous');
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      jumpTo(event.key === 'Home' ? 0 : yearbook.pages.length - 1);
    }
  };

  return (
    <section
      aria-labelledby="reader-heading"
      aria-keyshortcuts="ArrowLeft ArrowRight Home End"
      className="scroll-mt-24 border-y-2 border-black bg-[#111111] text-white outline-none focus-visible:ring-4 focus-visible:ring-[#F6BF75] focus-visible:ring-inset"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mb-5 flex flex-col gap-4 border-2 border-white/80 bg-black p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#F6BF75]">Reader / {yearbook.edition}</p>
            <h2 id="reader-heading" className="mt-1 text-2xl font-black tracking-[-0.035em] sm:text-3xl">{yearbook.title}</h2>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-white/75">
            <span className="inline-flex items-center gap-2"><BookOpen className="size-4" aria-hidden="true" /> {yearbook.pages.length} lembar demo</span>
            <span className="inline-flex items-center gap-2"><Keyboard className="size-4" aria-hidden="true" /> Panah, swipe, atau tombol</span>
          </div>
        </div>

        <div className="relative flex min-h-[430px] items-center justify-center overflow-hidden border-2 border-white/80 bg-[#292929] px-1 py-5 sm:min-h-[650px] sm:px-5 sm:py-7">
          <div className="absolute inset-0 opacity-20" aria-hidden="true" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
          {!ready && (
            <div role="status" className="absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 border-2 border-white bg-black px-4 py-3 text-sm font-bold">
              <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Menyiapkan halaman…
            </div>
          )}
          <div className={`relative z-10 w-full transition-opacity duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <ReaderErrorBoundary>
              <FlipbookAdapter
                ref={adapterRef}
                yearbook={yearbook}
                onSnapshot={setSnapshot}
                onReady={() => setReady(true)}
              />
            </ReaderErrorBoundary>
          </div>
        </div>

        <div className="border-x-2 border-b-2 border-white/80 bg-white text-black">
          <div className="grid md:grid-cols-[auto_minmax(0,1fr)_auto]">
            <button
              type="button"
              onClick={() => turn('previous')}
              disabled={!ready || atStart}
              className="inline-flex min-h-14 items-center justify-center gap-2 border-b-2 border-black px-5 text-sm font-black hover:bg-[#F6BF75] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500 md:border-b-0 md:border-r-2"
            >
              <ArrowLeft className="size-5" aria-hidden="true" /> Sebelumnya
            </button>

            <div className="flex min-w-0 flex-col justify-center gap-1 border-b-2 border-black px-4 py-3 text-center md:border-b-0">
              <p className="truncate text-sm font-black">{visibleLabel}</p>
              <p className="text-xs font-semibold text-neutral-600">{snapshot.orientation === 'landscape' ? 'Mode spread' : 'Mode satu halaman'}</p>
            </div>

            <button
              type="button"
              onClick={() => turn('next')}
              disabled={!ready || atEnd}
              className="inline-flex min-h-14 items-center justify-center gap-2 px-5 text-sm font-black hover:bg-[#FD5392] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500 md:border-l-2"
            >
              Berikutnya <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col gap-3 border-t-2 border-black bg-[#F6BF75] p-4 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor="yearbook-page-jump" className="text-sm font-black">Lompat ke halaman</label>
            <select
              id="yearbook-page-jump"
              value={snapshot.page}
              onChange={(event) => jumpTo(Number(event.target.value))}
              disabled={!ready}
              className="min-h-11 w-full border-2 border-black bg-white px-3 text-sm font-bold sm:w-auto sm:min-w-56"
            >
              {yearbook.pages.map((page) => (
                <option key={page.number} value={page.number}>{getPageLabel(page.number, yearbook.pages.length)} — {page.kicker}</option>
              ))}
            </select>
          </div>
        </div>

        <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-[#F6BF75]">{navigationNotice}</p>
      </div>
    </section>
  );
}
