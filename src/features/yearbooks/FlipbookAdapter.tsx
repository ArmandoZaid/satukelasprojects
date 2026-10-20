'use client';

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';
import { PdfPageView } from './PdfPageView';
import { openYearbookPdf } from './pdf-document';
import HTMLFlipBook, {
  type BookSnapshot,
  type FlipBookHandle,
} from '@gullabs/react-flipbook';
import { YearbookPageView } from './YearbookPageView';
import type { DemoYearbook } from './yearbook-data';
import type { YearbookRecord } from '@/lib/yearbook-management';

export interface FlipbookAdapterHandle {
  goTo: (page: number, instant?: boolean) => boolean;
}

interface FlipbookAdapterProps {
  yearbook: DemoYearbook | YearbookRecord;
  initialPage?: number;
  onSnapshot: (snapshot: BookSnapshot) => void;
  onReady: () => void;
  onError?: (message: string) => void;
}

const formatLiveRegionText = (_: number, pageCount: number, info: { pages: number[] }) => {
  const visible = info.pages.map((page) => (page === 0 ? 'cover depan' : page === pageCount - 1 ? 'cover belakang' : `halaman ${page}`));
  return `Menampilkan ${visible.join(' dan ')} dari ${pageCount} lembar.`;
};

export const FlipbookAdapter = forwardRef<FlipbookAdapterHandle, FlipbookAdapterProps>(
  function FlipbookAdapter({ yearbook, initialPage = 0, onSnapshot, onReady, onError }, ref) {
    const pdfSource = 'pdf' in yearbook ? yearbook.pdf : undefined;
    const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null);
    const [dimensions, setDimensions] = useState({ width: 420, height: 594 });
    const callbacks = useRef({ onSnapshot, onReady, onError });
    callbacks.current = { onSnapshot, onReady, onError };
    useEffect(() => {
      setPdfDocument(null);
      if (!pdfSource) return;
      let cancelled = false;
      let task: PDFDocumentLoadingTask | undefined;
      const load = async () => {
        try {
          task = await openYearbookPdf(pdfSource.url);
          if (cancelled) { await task.destroy(); return; }
          const document = await task.promise;
          if (document.numPages !== pdfSource.pageCount) throw new Error('Jumlah halaman tidak sesuai.');
          const page = await document.getPage(1);
          const viewport = page.getViewport({ scale: 1 });
          if (cancelled) return;
          const ratio = viewport.height / viewport.width;
          const width = Math.min(420, 594 / ratio);
          setDimensions({ width, height: width * ratio });
          setPdfDocument(document);
          if (document.numPages === 1) {
            callbacks.current.onSnapshot({ page: 0, pageCount: 1, orientation: 'portrait', visiblePages: [0] });
            callbacks.current.onReady();
          }
        } catch {
          if (!cancelled) callbacks.current.onError?.('PDF belum dapat dibuka. Sesi mungkin berakhir atau akses buku telah berubah. Muat ulang untuk mencoba lagi.');
        }
      };
      void load();
      return () => { cancelled = true; void task?.destroy(); };
    }, [pdfSource]);
    const bookRef = useRef<FlipBookHandle | null>(null);
    const pageElements = useMemo(
      () => pdfSource
        ? pdfDocument ? Array.from({ length: pdfSource.pageCount }, (_, number) => (
          <div key={`${yearbook.id}-pdf-${number}`}>
            <PdfPageView document={pdfDocument} number={number} />
          </div>
        )) : []
        : yearbook.pages.map((page) => (
          <div key={`${yearbook.slug}-${page.number}`}>
            <YearbookPageView page={page} yearbook={yearbook} />
          </div>
        )),
      [yearbook, pdfSource, pdfDocument],
    );

    useImperativeHandle(ref, () => ({
      goTo: (page, instant = false) => instant
        ? bookRef.current?.turnToPage(page) ?? false
        : bookRef.current?.flipToPage(page) ?? false,
    }), []);

    const handleLoaded = (snapshot: BookSnapshot) => {
      onSnapshot(snapshot);
      onReady();
    };

    if (pdfSource && !pdfDocument) return null;
    if (pdfSource?.pageCount === 1 && pdfDocument) {
      return <div className="mx-auto w-full max-w-[420px]" style={{ aspectRatio: `${dimensions.width}/${dimensions.height}` }}><PdfPageView document={pdfDocument} number={0} /></div>;
    }
    return (
      <HTMLFlipBook
        ref={bookRef}
        width={dimensions.width}
        height={dimensions.height}
        sizing="responsive"
        minWidth={Math.min(260, dimensions.width)}
        maxWidth={dimensions.width}
        minHeight={Math.min(260, dimensions.width) * dimensions.height / dimensions.width}
        maxHeight={dimensions.height}
        autoSize
        usePortrait
        initialPage={initialPage}
        hardCovers
        drawShadow
        maxShadowOpacity={0.35}
        flippingTime={850}
        allowTouchScroll
        respectInteractiveContent
        useKeyboard={false}
        swipeDistance={24}
        foldCornerOnHover
        flipOnClick="corners"
        respectReducedMotion
        lazyRadius={2}
        controls="none"
        liveRegion
        liveRegionText={formatLiveRegionText}
        roleDescription="buku tahunan interaktif"
        aria-label={`Buku tahunan ${yearbook.title}`}
        pageBackground={yearbook.paper}
        onLoaded={handleLoaded}
        onPageChange={onSnapshot}
        onPagesChanged={onSnapshot}
      >
        {pageElements}
      </HTMLFlipBook>
    );
  },
);
