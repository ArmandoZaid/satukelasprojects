import { describe, expect, it } from 'vitest';
import { INITIAL_PORTFOLIO } from './data/mock-data';
import { buildPortfolioPatch } from './portfolio-edit';

const original = { ...INITIAL_PORTFOLIO[0], is_hidden: true, video_url: undefined, seo_no_index: undefined };
const formOf = (item: typeof original) => ({
  title: item.title, slug: item.slug, school_name: item.school_name, category: item.category, year: item.year,
  description: item.description, cover_image: item.cover_image, gallery_images: [...item.gallery_images],
  video_url: item.video_url || '', has_ar: item.has_ar, featured: item.featured, client_feedback: item.client_feedback || '',
  seo_title: item.seo_title || '', seo_description: item.seo_description || '', seo_keywords: item.seo_keywords || '',
  seo_canonical_url: item.seo_canonical_url || '', seo_image: item.seo_image || '', seo_no_index: Boolean(item.seo_no_index),
});

describe('buildPortfolioPatch', () => {
  it('returns an empty patch when nothing changed (empty strings equal missing optionals)', () => {
    expect(buildPortfolioPatch(original, formOf(original))).toEqual({});
  });

  it('returns only the edited fields and never is_hidden, id or created_at', () => {
    const form = { ...formOf(original), title: 'Baru', gallery_images: ['/x.jpg'], is_hidden: false, id: 'z', created_at: 'now' };
    expect(buildPortfolioPatch(original, form)).toEqual({ title: 'Baru', gallery_images: ['/x.jpg'] });
  });
});
