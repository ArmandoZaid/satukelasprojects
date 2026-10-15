'use client';

import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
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
}

export const FlipbookAdapter = forwardRef<FlipbookAdapterHandle, FlipbookAdapterProps>(
  function FlipbookAdapter({ yearbook, initialPage = 0, onSnapshot, onReady }, ref) {
    const bookRef = useRef<FlipBookHandle | null>(null);
    const pageElements = useMemo(
      () => yearbook.pages.map((page) => (
        <div key={`${yearbook.slug}-${page.number}`}>
          <YearbookPageView page={page} yearbook={yearbook} />
        </div>
      )),
      [yearbook],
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

    return (
      <HTMLFlipBook
        ref={bookRef}
        width={420}
        height={594}
        sizing="responsive"
        minWidth={260}
        maxWidth={420}
        minHeight={368}
        maxHeight={594}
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
        liveRegionText={(_, pageCount, info) => {
          const visible = info.pages.map((page) => page === 0 ? 'cover depan' : page === pageCount - 1 ? 'cover belakang' : `halaman ${page}`);
          return `Menampilkan ${visible.join(' dan ')} dari ${pageCount} lembar.`;
        }}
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
