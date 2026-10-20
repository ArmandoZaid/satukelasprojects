'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { BookSnapshot } from '@gullabs/react-flipbook';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Keyboard,
  LoaderCircle,
  Maximize,
  Minimize,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FlipbookAdapter, type FlipbookAdapterHandle } from './FlipbookAdapter';
import { ReaderErrorBoundary } from './ReaderErrorBoundary';
import { getAdjacentPageIndex, getPageLabel } from './reader-navigation';
import { getYearbookPageCount, getYearbookPageOptions } from './yearbook-reader-model';
import type { DemoYearbook } from './yearbook-data';
import type { YearbookRecord } from '@/lib/yearbook-management';

interface YearbookReaderProps {
  yearbook: DemoYearbook | YearbookRecord;
}

export function YearbookReader({ yearbook }: YearbookReaderProps) {
  const pageCount = getYearbookPageCount(yearbook);
  const pageOptions = getYearbookPageOptions(yearbook);
  const [readerError, setReaderError] = useState('');
  const containerRef = useRef<HTMLElement | null>(null);
  const adapterRef = useRef<FlipbookAdapterHandle | null>(null);
  const [snapshot, setSnapshot] = useState<BookSnapshot>({
    page: 0,
    pageCount: pageCount,
    orientation: 'portrait',
    visiblePages: [0],
  });
  const [ready, setReady] = useState(false);
  const [navigationNotice, setNavigationNotice] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch {
      // Ignored if not supported or denied
    }
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(1.5, Math.round((prev + 0.25) * 100) / 100));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(1.0, Math.round((prev - 0.25) * 100) / 100));
  };

  const handleResetZoom = () => {
    setZoom(1.0);
  };

  const visiblePages = snapshot.visiblePages.length > 0 ? snapshot.visiblePages : [snapshot.page];
  const firstVisible = visiblePages[0] ?? 0;
  const lastVisible = visiblePages.at(-1) ?? firstVisible;
  const atStart = firstVisible <= 0;
  const atEnd = lastVisible >= pageCount - 1;
  const visibleLabel = visiblePages.map((page) => getPageLabel(page, pageCount)).join(' — ');

  const turn = (direction: 'previous' | 'next') => {
    const nextPage = getAdjacentPageIndex(
      snapshot.page,
      pageCount,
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
      jumpTo(event.key === 'Home' ? 0 : pageCount - 1);
    }
  };

  return (
    <section
      ref={containerRef}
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
            <span className="inline-flex items-center gap-2"><BookOpen className="size-4" aria-hidden="true" /> {`${pageCount} halaman`}</span>
            <span className="inline-flex items-center gap-2"><Keyboard className="size-4" aria-hidden="true" /> Panah, swipe, atau tombol</span>
          </div>
        </div>

        <div className={`relative flex min-h-[430px] items-center justify-center border-2 border-white/80 bg-[#292929] px-1 py-5 sm:min-h-[650px] sm:px-5 sm:py-7 ${zoom > 1 ? 'overflow-auto' : 'overflow-hidden'}`}>
          <div className="absolute inset-0 opacity-20" aria-hidden="true" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
          {!ready && !readerError && (
            <div role="status" className="absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 border-2 border-white bg-black px-4 py-3 text-sm font-bold">
              <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Menyiapkan halaman…
            </div>
          )}
          {readerError && (
            <div role="alert" className="relative z-20 max-w-lg border-2 border-black bg-[#F86F64] p-5 font-bold text-black">
              <p>{readerError}</p>
              <button type="button" onClick={() => window.location.reload()} className="mt-4 min-h-11 border-2 border-black bg-white px-4">Muat ulang reader</button>
            </div>
          )}
          <div
            className={`relative z-10 w-full transition-opacity duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`}
            style={{
              transform: zoom > 1 ? `scale(${zoom})` : undefined,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease-out, opacity 0.2s ease-in',
            }}
          >
            <ReaderErrorBoundary>
              <FlipbookAdapter
                ref={adapterRef}
                yearbook={yearbook}
                onSnapshot={setSnapshot}
                onReady={() => setReady(true)}
                onError={setReaderError}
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

          <div className="flex flex-col gap-3 border-t-2 border-black bg-[#F6BF75] p-3 sm:p-4 md:flex-row md:items-center md:justify-between">
            {/* Page Jump */}
            <div className="flex items-center gap-2">
              <label htmlFor="yearbook-page-jump" className="text-xs sm:text-sm font-black whitespace-nowrap">
                Lompat:
              </label>
              <select
                id="yearbook-page-jump"
                value={snapshot.page}
                onChange={(event) => jumpTo(Number(event.target.value))}
                disabled={!ready}
                className="min-h-10 border-2 border-black bg-white px-2.5 text-xs sm:text-sm font-bold w-full sm:w-auto sm:min-w-52"
              >
                {pageOptions.map((page) => (
                  <option key={page.number} value={page.number}>
                    {page.label}
                  </option>
                ))}
              </select>
            </div>

            {/* View & Zoom Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Zoom Controls */}
              <div className="flex items-center border-2 border-black bg-white rounded-[2px] shadow-[2px_2px_0px_#000]">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={!ready || zoom <= 1.0}
                  aria-label="Perkecil Tampilan"
                  className="p-2 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-white border-r border-black"
                >
                  <ZoomOut className="size-4 text-black" aria-hidden="true" />
                </button>
                <span className="px-2.5 text-xs font-black text-black min-w-14 text-center select-none">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={!ready || zoom >= 1.5}
                  aria-label="Perbesar Tampilan"
                  className="p-2 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-white border-l border-black"
                >
                  <ZoomIn className="size-4 text-black" aria-hidden="true" />
                </button>
                {zoom > 1.0 && (
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    aria-label="Reset Zoom"
                    className="p-2 hover:bg-neutral-100 border-l border-black"
                    title="Reset Zoom ke 100%"
                  >
                    <RotateCcw className="size-3.5 text-black" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Fullscreen Button */}
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Keluar Mode Layar Penuh' : 'Mode Layar Penuh'}
                className="flex items-center gap-1.5 min-h-10 border-2 border-black bg-white hover:bg-[#FFBD12] px-3 py-1.5 text-xs font-black text-black shadow-[2px_2px_0px_#000] active:translate-y-0.5 transition-colors"
              >
                {isFullscreen ? (
                  <>
                    <Minimize className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Keluar Layar Penuh</span>
                  </>
                ) : (
                  <>
                    <Maximize className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Layar Penuh</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-[#F6BF75]">{navigationNotice}</p>
      </div>
    </section>
  );
}
