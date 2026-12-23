import { describe, expect, it } from 'vitest';
import { INITIAL_HOMEPAGE_CONTENT } from './data/mock-data';
import { parseHomepageContent } from './homepage-content';

describe('homepage content schema and parser', () => {
  it('contains comprehensive default homepage content structure', () => {
    expect(INITIAL_HOMEPAGE_CONTENT.hero_title).toBeDefined();
    expect(INITIAL_HOMEPAGE_CONTENT.hero_whatsapp_label).toBeDefined();
    expect(INITIAL_HOMEPAGE_CONTENT.hero_book_image).toBeDefined();
    expect(INITIAL_HOMEPAGE_CONTENT.marquee_items.length).toBeGreaterThan(0);
    expect(INITIAL_HOMEPAGE_CONTENT.ar_section_enabled).toBe(true);
    expect(INITIAL_HOMEPAGE_CONTENT.hero_crew_profiles.length).toBe(3);
    expect(INITIAL_HOMEPAGE_CONTENT.consultation_topics.length).toBe(3);
  });

  it('safely merges partial or empty input with default values', () => {
    const parsedEmpty = parseHomepageContent(null);
    expect(parsedEmpty.hero_title).toBe(INITIAL_HOMEPAGE_CONTENT.hero_title);
    expect(parsedEmpty.hero_book_image).toBe(INITIAL_HOMEPAGE_CONTENT.hero_book_image);

    const custom = parseHomepageContent({
      hero_title: 'Headline Baru untuk Sekolah',
      marquee_enabled: false,
    });
    expect(custom.hero_title).toBe('Headline Baru untuk Sekolah');
    expect(custom.marquee_enabled).toBe(false);
    expect(custom.hero_subtitle).toBe(INITIAL_HOMEPAGE_CONTENT.hero_subtitle);
    expect(custom.hero_crew_profiles.length).toBe(3);
  });

  it('preserves array updates when provided', () => {
    const custom = parseHomepageContent({
      marquee_items: ['Item 1', 'Item 2'],
    });
    expect(custom.marquee_items).toEqual(['Item 1', 'Item 2']);
  });
});

describe('parseHomepageContent strips catalog-owned fields', () => {
  it('drops portfolio_categories, concept_categories and concepts from the public payload', () => {
    const parsed = parseHomepageContent({
      hero_title: 'Judul',
      portfolio_categories: [{ id: 'pentas-seni', label: 'Pentas Seni' }],
      concept_categories: [{ id: 'retro', label: 'Retro' }],
      concepts: [{ id: 'c1' }],
    }) as unknown as Record<string, unknown>;
    expect(parsed.hero_title).toBe('Judul');
    expect(parsed).not.toHaveProperty('portfolio_categories');
    expect(parsed).not.toHaveProperty('concept_categories');
    expect(parsed).not.toHaveProperty('concepts');
  });
});

describe('parseHomepageContent about studio image fields', () => {
  it.each([null, 42, { x: 1 }, undefined])('normalizes non-string about image values (%j) to empty strings', async (bad) => {
    const { parseHomepageContent } = await import('./homepage-content');
    const parsed = parseHomepageContent({ about_image_url: bad, about_image_alt: bad });
    expect(parsed.about_image_url).toBe('');
    expect(parsed.about_image_alt).toBe('');
  });

  it('drops page_seo, which belongs to the page SEO editor, from the public homepage payload', () => {
    expect(parseHomepageContent({ hero_title: 'x', page_seo: { about: { seo_title: 'y' } } })).not.toHaveProperty('page_seo');
  });
});
