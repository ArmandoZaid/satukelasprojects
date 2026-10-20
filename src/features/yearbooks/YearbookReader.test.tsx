import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { YearbookReader } from './YearbookReader';
import { DEMO_YEARBOOKS } from './yearbook-data';

// Mock child FlipbookAdapter to prevent Canvas/WebGL/DOM measuring issues in node test environment
vi.mock('./FlipbookAdapter', () => ({
  FlipbookAdapter: () => <div data-testid="mock-flipbook-adapter">Mock Flipbook</div>,
}));

describe('PDF yearbook reader', () => {
  it('renders actual PDF page navigation instead of zero pages or a demo label', () => {
    const pdfBook = {
      ...DEMO_YEARBOOKS[0], pages: [],
      pdf: { url: '/api/yearbooks/yb-test/pdf/book.pdf', filename: 'book.pdf', originalName: 'Kenangan.pdf', pageCount: 3, size: 100 },
    };
    const markup = renderToStaticMarkup(<YearbookReader yearbook={pdfBook} />);
    expect(markup).toContain('3 halaman');
    expect(markup).not.toContain('lembar demo');
    expect(markup).toContain('value="2"');
    expect(markup).toContain('Cover belakang');
  });
});

describe('YearbookReader UI Controls', () => {
  const sampleYearbook = DEMO_YEARBOOKS[0];

  it('renders zoom and fullscreen controls with accessible attributes', () => {
    const markup = renderToStaticMarkup(<YearbookReader yearbook={sampleYearbook} />);

    // Title and basic headers
    expect(markup).toContain(sampleYearbook.title);
    expect(markup).toContain('Reader /');

    // Zoom controls
    expect(markup).toContain('aria-label="Perkecil Tampilan"');
    expect(markup).toContain('aria-label="Perbesar Tampilan"');
    expect(markup).toContain('100%');

    // Fullscreen controls
    expect(markup).toContain('Mode Layar Penuh');
    expect(markup).toContain('Layar Penuh');

    // Navigation and Jump
    expect(markup).toContain('Lompat:');
    expect(markup).toContain('id="yearbook-page-jump"');
    expect(markup).toContain('Sebelumnya');
    expect(markup).toContain('Berikutnya');
  });
});
