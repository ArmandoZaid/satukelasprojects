import { describe, expect, it } from 'vitest';
import { DEMO_YEARBOOKS, getYearbookBySlug } from './yearbook-data';
import {
  clampPageIndex,
  getAdjacentPageIndex,
  getPageLabel,
  getPrefetchPageIndexes,
} from './reader-navigation';

describe('demo yearbook catalog', () => {
  it('uses unique slugs and complete cover-to-cover page sequences', () => {
    const slugs = DEMO_YEARBOOKS.map((yearbook) => yearbook.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(DEMO_YEARBOOKS.length).toBeGreaterThanOrEqual(3);

    for (const yearbook of DEMO_YEARBOOKS) {
      expect(yearbook.pages.length).toBeGreaterThanOrEqual(8);
      expect(yearbook.pages[0]?.kind).toBe('front-cover');
      expect(yearbook.pages.at(-1)?.kind).toBe('back-cover');
      expect(yearbook.pages.map((page) => page.number)).toEqual(
        yearbook.pages.map((_, index) => index),
      );
    }
  });

  it('finds a yearbook by slug without inventing a fallback record', () => {
    const first = DEMO_YEARBOOKS[0];

    expect(getYearbookBySlug(first.slug)).toEqual(first);
    expect(getYearbookBySlug('tidak-ada')).toBeUndefined();
  });
});

describe('yearbook reader navigation', () => {
  it('clamps direct page jumps to the available page range', () => {
    expect(clampPageIndex(-3, 10)).toBe(0);
    expect(clampPageIndex(4, 10)).toBe(4);
    expect(clampPageIndex(99, 10)).toBe(9);
    expect(clampPageIndex(Number.NaN, 10)).toBe(0);
  });

  it('labels front cover, numbered leaves, and back cover in Indonesian', () => {
    expect(getPageLabel(0, 10)).toBe('Cover depan');
    expect(getPageLabel(4, 10)).toBe('Halaman 4');
    expect(getPageLabel(9, 10)).toBe('Cover belakang');
  });

  it('moves between covers and spreads using explicit page targets', () => {
    expect(getAdjacentPageIndex(0, 12, 'next', 'landscape')).toBe(2);
    expect(getAdjacentPageIndex(1, 12, 'next', 'landscape')).toBe(3);
    expect(getAdjacentPageIndex(3, 12, 'previous', 'landscape')).toBe(1);
    expect(getAdjacentPageIndex(1, 12, 'previous', 'landscape')).toBe(0);
    expect(getAdjacentPageIndex(9, 12, 'next', 'landscape')).toBe(11);
    expect(getAdjacentPageIndex(11, 12, 'previous', 'landscape')).toBe(9);
    expect(getAdjacentPageIndex(4, 12, 'next', 'portrait')).toBe(5);
    expect(getAdjacentPageIndex(4, 12, 'previous', 'portrait')).toBe(3);
  });

  it('returns only nearby indexes for progressive page rendering', () => {
    expect(getPrefetchPageIndexes(0, 10, 2)).toEqual([0, 1, 2]);
    expect(getPrefetchPageIndexes(5, 10, 2)).toEqual([3, 4, 5, 6, 7]);
    expect(getPrefetchPageIndexes(9, 10, 2)).toEqual([7, 8, 9]);
  });
});
