// @vitest-environment happy-dom
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CONCEPT_ITEMS } from './impact-concept-data';

vi.mock('next/image', () => ({ default: ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={alt} />
) }));

afterEach(cleanup);
import { renderToStaticMarkup } from 'react-dom/server';
import { ImpactConceptShowcase } from './ImpactConceptShowcase';

describe('ImpactConceptShowcase Component', () => {
  it('defaults to an honest empty catalog without restoring static concepts', () => {
    const markup = renderToStaticMarkup(<ImpactConceptShowcase />);
    expect(markup).toContain('Belum ada konsep tersedia.');
    expect(markup).not.toContain('The High-School Editorial');
    expect(markup).not.toContain('https://wa.me/');
  });
  it('renders metrics before the introduction and keeps the concept explorer last', () => {
    const markup = renderToStaticMarkup(<ImpactConceptShowcase />);
    const metricsIndex = markup.indexOf('Pilih Metrik untuk Melihat Detail Capaian:');
    const introductionIndex = markup.indexOf('Jangkauan Nyata, Kreasi Tanpa Batas.');
    const explorerIndex = markup.indexOf('Foto &amp; Video Konsep Interaktif');

    expect(metricsIndex).toBeGreaterThanOrEqual(0);
    expect(introductionIndex).toBeGreaterThan(metricsIndex);
    expect(explorerIndex).toBeGreaterThan(introductionIndex);
  });

  it('connects the redesigned introduction to the concept explorer and retains its approved character', () => {
    const markup = renderToStaticMarkup(<ImpactConceptShowcase />);

    expect(markup).toContain('aria-labelledby="impact-introduction-title"');
    expect(markup).toContain('id="impact-introduction-title"');
    expect(markup).toContain('href="#home-concept-explorer"');
    expect(markup).toContain('id="home-concept-explorer"');
    expect(markup).toContain('Jelajahi konsep angkatan');
    expect(markup).toContain('/images/characters/04-presenting.svg');
  });

  it('renders all four operational metrics with counts and labels', () => {
    const markup = renderToStaticMarkup(
      <ImpactConceptShowcase concepts={CONCEPT_ITEMS} whatsappNumber="628999891745" />
    );

    // 1. Sekolah
    expect(markup).toContain('65+');
    expect(markup).toContain('Sekolah Terlayani');

    // 2. Kota
    expect(markup).toContain('14+');
    expect(markup).toContain('Kota &amp; Wilayah Jangkauan');

    // 3. Yearbook
    expect(markup).toContain('140+');
    expect(markup).toContain('Buku Tahunan Diproduksi');

    // 4. Konsep
    expect(markup).toContain('350+');
    expect(markup).toContain('Konsep Foto &amp; Video');
  });

  it('renders concept theme categories and active concept details', () => {
    const markup = renderToStaticMarkup(
      <ImpactConceptShowcase concepts={CONCEPT_ITEMS} whatsappNumber="628999891745" />
    );

    // Categories
    expect(markup).toContain('Semua Tema');
    expect(markup).toContain('Editorial Studio');
    expect(markup).toContain('Cinematic Outdoor');
    expect(markup).toContain('Retro &amp; Vintage');
    expect(markup).toContain('Creative Pop');

    // Default active concept
    expect(markup).toContain('The High-School Editorial');
    expect(markup).toContain('Sesi Potret Bersama Angkatan Studio Editorial');
    expect(markup).toContain('Obsidian Black');
  });

  it('renders WhatsApp inquiry button prefilled with active concept name', () => {
    const markup = renderToStaticMarkup(
      <ImpactConceptShowcase concepts={CONCEPT_ITEMS} whatsappNumber="628999891745" />
    );

    expect(markup).toContain('https://wa.me/628999891745?text=');
    expect(markup).toContain('The%20High-School%20Editorial');
  });

  it.each([undefined, '', '6281234567890'])('renders no wa.me link or placeholder number for whatsappNumber=%s', (whatsappNumber) => {
    const markup = renderToStaticMarkup(<ImpactConceptShowcase concepts={CONCEPT_ITEMS} whatsappNumber={whatsappNumber} />);
    expect(markup).not.toContain('wa.me');
    expect(markup).not.toContain('6281234567890');
    expect(markup).toContain('href="/contact"');
  });

  it('includes accessible region labels and interactive buttons', () => {
    const markup = renderToStaticMarkup(
      <ImpactConceptShowcase concepts={CONCEPT_ITEMS} whatsappNumber="628999891745" />
    );

    expect(markup).toContain('aria-label="Pencapaian dan Skala Produksi Satukelas Projects"');
    expect(markup).toContain('aria-label="Eksplorasi Foto dan Video Konsep Kreatif"');
  });

  it('renders honest empty state when a filtered category has no concepts', () => {
    // Pass only editorial concepts
    const editorialOnly = CONCEPT_ITEMS.filter((item) => item.category === 'editorial');
    render(<ImpactConceptShowcase concepts={editorialOnly} />);

    // Switch to Cinematic Outdoor
    fireEvent.click(screen.getByRole('tab', { name: 'Cinematic Outdoor' }));
    expect(screen.getByText('Belum ada konsep di kategori ini. Pilih kategori lain.')).toBeTruthy();

    // Switch back to Editorial Studio
    fireEvent.click(screen.getByRole('tab', { name: 'Editorial Studio' }));
    expect(screen.getByRole('heading', { name: editorialOnly[0].title })).toBeTruthy();
  });

  it('switches active concept and allows changing media and photo preview', () => {
    render(<ImpactConceptShowcase concepts={CONCEPT_ITEMS} />);

    // Check first concept is active
    expect(screen.getByRole('heading', { name: CONCEPT_ITEMS[0].title })).toBeTruthy();

    // Click second concept in explorer list
    const secondConceptBtn = screen.getByRole('button', { name: new RegExp(CONCEPT_ITEMS[1].title) });
    fireEvent.click(secondConceptBtn);

    // Now second concept is active
    expect(screen.getByRole('heading', { name: CONCEPT_ITEMS[1].title })).toBeTruthy();
  });
});
