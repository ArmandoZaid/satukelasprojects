import { HomePageContent } from '@/types';
import { INITIAL_HOMEPAGE_CONTENT } from './data/mock-data';
import { parsePartners } from './partners';

export function parseHomepageContent(input: unknown): HomePageContent {
  if (!input || typeof input !== 'object') {
    return { ...INITIAL_HOMEPAGE_CONTENT };
  }

  // Field milik editor terpisah (katalog, SEO halaman): jangan ikut ke payload publik (RSC homepage).
  // Pembaca admin membaca baris `homepage_content` mentah, bukan lewat parser ini.
  const { portfolio_categories, concept_categories, concepts, page_seo, ...raw } = input as Partial<HomePageContent> & {
    portfolio_categories?: unknown;
    concept_categories?: unknown;
    concepts?: unknown;
    page_seo?: unknown;
  };
  void portfolio_categories;
  void concept_categories;
  void concepts;
  void page_seo;

  return {
    ...INITIAL_HOMEPAGE_CONTENT,
    ...raw,
    partners: parsePartners(raw.partners),
    about_image_url: typeof raw.about_image_url === 'string' ? raw.about_image_url : '',
    about_image_alt: typeof raw.about_image_alt === 'string' ? raw.about_image_alt : '',
    hero_crew_profiles: Array.isArray(raw.hero_crew_profiles) && raw.hero_crew_profiles.length > 0
      ? raw.hero_crew_profiles
      : INITIAL_HOMEPAGE_CONTENT.hero_crew_profiles,
    marquee_items: Array.isArray(raw.marquee_items)
      ? raw.marquee_items
      : INITIAL_HOMEPAGE_CONTENT.marquee_items,
    consultation_topics: Array.isArray(raw.consultation_topics) && raw.consultation_topics.length > 0
      ? raw.consultation_topics
      : INITIAL_HOMEPAGE_CONTENT.consultation_topics,
    marquee_enabled: typeof raw.marquee_enabled === 'boolean'
      ? raw.marquee_enabled
      : INITIAL_HOMEPAGE_CONTENT.marquee_enabled,
    ar_section_enabled: typeof raw.ar_section_enabled === 'boolean'
      ? raw.ar_section_enabled
      : INITIAL_HOMEPAGE_CONTENT.ar_section_enabled,
  };
}
