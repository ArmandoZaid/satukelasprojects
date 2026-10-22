import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ImpactConceptShowcase } from './ImpactConceptShowcase';

describe('ImpactConceptShowcase Component', () => {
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
      <ImpactConceptShowcase whatsappNumber="6281234567890" />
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
      <ImpactConceptShowcase whatsappNumber="6281234567890" />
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
      <ImpactConceptShowcase whatsappNumber="6281234567890" />
    );

    expect(markup).toContain('https://wa.me/6281234567890?text=');
    expect(markup).toContain('The%20High-School%20Editorial');
  });

  it('includes accessible region labels and interactive buttons', () => {
    const markup = renderToStaticMarkup(
      <ImpactConceptShowcase whatsappNumber="6281234567890" />
    );

    expect(markup).toContain('aria-label="Pencapaian dan Skala Produksi Satukelas Projects"');
    expect(markup).toContain('aria-label="Eksplorasi Foto dan Video Konsep Kreatif"');
  });
});
