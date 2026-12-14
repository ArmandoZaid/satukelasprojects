import type { PortfolioItem } from '@/types';

type EditableKey = Exclude<keyof PortfolioItem, 'id' | 'created_at' | 'is_hidden'>;

const EDITABLE_KEYS: EditableKey[] = [
  'title', 'slug', 'school_name', 'category', 'year', 'description', 'cover_image', 'gallery_images',
  'video_url', 'has_ar', 'featured', 'client_feedback',
  'seo_title', 'seo_description', 'seo_keywords', 'seo_canonical_url', 'seo_image', 'seo_no_index',
];

function normalize(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (value === false || value === '') return '';
  return JSON.stringify(value);
}

/**
 * Bangun patch per-field dari form edit: hanya field yang benar-benar berubah
 * dibanding data saat modal dibuka. `is_hidden`, `id`, dan `created_at` tidak
 * pernah ikut, sehingga edit dari tab lama tidak menimpa status visibilitas
 * atau field yang tidak disentuh.
 */
export function buildPortfolioPatch(
  original: Partial<PortfolioItem>,
  form: Partial<Record<keyof PortfolioItem, unknown>> & Record<string, unknown>,
): Partial<Pick<PortfolioItem, EditableKey>> {
  const patch: Record<string, unknown> = {};
  for (const key of EDITABLE_KEYS) {
    if (!(key in form)) continue;
    const before = key === 'gallery_images' ? original[key] ?? [] : original[key];
    if (normalize(before) === normalize(form[key])) continue;
    patch[key] = form[key];
  }
  return patch as Partial<Pick<PortfolioItem, EditableKey>>;
}
