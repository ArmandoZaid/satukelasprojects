import type { YearbookPage } from './yearbook-data';
import type { YearbookPdf } from '@/lib/yearbook-pdf-shared';
import { getPageLabel } from './reader-navigation';

type ReaderSource = { pages: YearbookPage[]; pdf?: YearbookPdf };

export function getYearbookPageCount(book: ReaderSource): number {
  return book.pdf?.pageCount ?? book.pages.length;
}

export function getYearbookPageOptions(book: ReaderSource): { number: number; label: string }[] {
  if (book.pdf) {
    return Array.from({ length: book.pdf.pageCount }, (_, number) => ({
      number, label: getPageLabel(number, book.pdf!.pageCount),
    }));
  }
  return book.pages.map((page) => ({ number: page.number, label: `${getPageLabel(page.number, book.pages.length)} — ${page.kicker}` }));
}

export function getPdfCanvasScale(width: number, height: number, targetWidth: number, pixelRatio: number): number {
  return Math.min(
    targetWidth * Math.min(pixelRatio, 2) / width,
    Math.sqrt(4_000_000 / (width * height)),
    4096 / Math.max(width, height),
  );
}
