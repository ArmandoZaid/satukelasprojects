import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { YearbookPageView } from './YearbookPageView';
import { YearbookCover } from './YearbookCover';
import { DEMO_YEARBOOKS, type YearbookPage } from './yearbook-data';

const photo = {
  src: '/api/yearbooks/book-1/assets/11111111-1111-4111-8111-111111111111.jpg',
  alt: 'Siswa kelas XII di halaman sekolah',
  caption: 'Hari terakhir bersama',
};
const page: YearbookPage = {
  number: 1, kind: 'gallery', layout: 'photo-grid', kicker: 'Kenangan',
  title: 'Kelas XII', items: ['Label lama bukan foto'], photos: [photo],
};
const book = { ...DEMO_YEARBOOKS[0], pages: [page] };

describe('actual yearbook photo rendering', () => {
  it.each(['photo-grid', 'portrait-grid'] as const)('renders uploaded images, alt and caption for %s', (layout) => {
    const markup = renderToStaticMarkup(<YearbookPageView page={{ ...page, layout }} yearbook={book} />);
    expect(markup).toContain(`<img`);
    expect(markup).toContain(`src="${photo.src}"`);
    expect(markup).toContain(`alt="${photo.alt}"`);
    expect(markup).toContain('<figcaption');
    expect(markup).toContain(photo.caption);
    expect(markup).not.toContain('Label lama bukan foto');
    expect(markup).not.toContain('/_next/image');
    expect(markup).not.toContain('Slot foto produksi');
  });

  it.each(['photo-grid', 'portrait-grid'] as const)('shows an honest empty state instead of fake photos for %s', (layout) => {
    const markup = renderToStaticMarkup(<YearbookPageView page={{ ...page, layout, photos: undefined }} yearbook={book} />);
    expect(markup).toContain('Belum ada foto pada halaman ini.');
    expect(markup).not.toContain('<img');
    expect(markup).not.toContain('Label lama bukan foto');
    expect(markup).not.toContain('Slot foto produksi');
    expect(markup).not.toContain('rounded-full');
  });

  it('renders a page cover photo ahead of the book cover image', () => {
    const coverPage = { ...page, kind: 'front-cover' as const, layout: 'cover' as const };
    const coverBook = { ...book, coverImage: '/api/yearbooks/book-1/assets/cover.jpg' };
    const markup = renderToStaticMarkup(<YearbookPageView page={coverPage} yearbook={coverBook} />);
    expect(markup).toContain(`src="${photo.src}"`);
    expect(markup).toContain(photo.caption);
    expect(markup).not.toContain('src="/api/yearbooks/book-1/assets/cover.jpg"');
  });

  it('uses the actual book cover image when a front cover has no page photo', () => {
    const coverPage = { ...page, kind: 'front-cover' as const, layout: 'cover' as const, photos: [] };
    const coverBook = { ...book, coverImage: '/api/yearbooks/book-1/assets/cover.jpg' };
    const markup = renderToStaticMarkup(<YearbookPageView page={coverPage} yearbook={coverBook} />);
    expect(markup).toContain('src="/api/yearbooks/book-1/assets/cover.jpg"');
    expect(markup).not.toContain('/_next/image');
  });

  it('does not repeat the front cover image on the back cover', () => {
    const coverPage = { ...page, kind: 'back-cover' as const, layout: 'cover' as const, photos: [] };
    const markup = renderToStaticMarkup(<YearbookPageView page={coverPage} yearbook={{ ...book, coverImage: '/api/yearbooks/book-1/assets/cover.jpg' }} />);
    expect(markup).not.toContain('<img');
  });

  it('uses zero-based page indexes for registration and displayed page numbers', () => {
    const legacyPage = { ...page, number: 0 };
    const markup = renderToStaticMarkup(<YearbookPageView page={legacyPage} yearbook={{ ...book, pages: [legacyPage, { ...page, number: 1 }] }} />);
    expect(markup).toContain('1/2');
    expect(markup).toContain('Cover');
    const contentPage = { ...page, number: 1 };
    const normalized = renderToStaticMarkup(<YearbookPageView page={contentPage} yearbook={{ ...book, pages: [{ ...page, number: 0 }, contentPage, { ...page, number: 2 }] }} />);
    expect(normalized).toContain('2/3');
    expect(normalized).not.toContain('>End<');
  });
});

describe('yearbook list cover', () => {
  it('renders a private cover image directly and keeps readable book metadata', () => {
    const markup = renderToStaticMarkup(<YearbookCover yearbook={{ ...book, coverImage: '/api/yearbooks/book-1/assets/cover.jpg' }} />);
    expect(markup).toContain('src="/api/yearbooks/book-1/assets/cover.jpg"');
    expect(markup).toContain(book.title);
    expect(markup).not.toContain('/_next/image');
  });

  it('keeps the existing geometric cover when no uploaded cover exists', () => {
    const markup = renderToStaticMarkup(<YearbookCover yearbook={book} />);
    expect(markup).toContain(book.title);
    expect(markup).not.toContain('<img');
    expect(markup).not.toContain('Slot foto produksi');
  });
});
