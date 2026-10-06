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
