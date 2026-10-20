import { describe, expect, it } from 'vitest';
import { DEMO_YEARBOOKS } from './yearbook-data';
import { getYearbookPageCount, getYearbookPageOptions, getPdfCanvasScale } from './yearbook-reader-model';

const pdfBook = {
  ...DEMO_YEARBOOKS[0],
  pages: [],
  pdf: { url: '/api/yearbooks/yb-test/pdf/book.pdf', filename: 'book.pdf', originalName: 'Kenangan.pdf', pageCount: 3, size: 100 },
};

describe('yearbook reader source model', () => {
  it('uses the PDF page count, even without structured pages', () => {
    expect(getYearbookPageCount(pdfBook)).toBe(3);
    expect(getYearbookPageOptions(pdfBook)).toEqual([
      { number: 0, label: 'Cover depan' },
      { number: 1, label: 'Halaman 1' },
      { number: 2, label: 'Cover belakang' },
    ]);
  });
  it('supports a single-page PDF without creating a fake back cover', () => {
    expect(getYearbookPageOptions({ ...pdfBook, pdf: { ...pdfBook.pdf, pageCount: 1 } })).toEqual([{ number: 0, label: 'Cover depan' }]);
  });
  it('preserves legacy structured books', () => {
    expect(getYearbookPageCount(DEMO_YEARBOOKS[0])).toBe(DEMO_YEARBOOKS[0].pages.length);
    expect(getYearbookPageOptions(DEMO_YEARBOOKS[0])[0].label).toContain('Cover depan');
  });
  it('caps canvas memory for unusually tall or large PDF pages', () => {
    for (const [width, height] of [[600, 900], [1, 100000], [100000, 1]]) {
      const scale = getPdfCanvasScale(width, height, 420, 5);
      expect(scale).toBeGreaterThan(0);
      expect(width * height * scale * scale).toBeLessThanOrEqual(4_000_001);
      expect(Math.max(width, height) * scale).toBeLessThanOrEqual(4097);
    }
  });
});
