import { DEFAULT_CONCEPT_CATEGORIES, type ConceptCategory, type ConceptItem } from '@/components/home/impact-concept-data';
import { safePartnerUrl } from './partners';

function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
function text(value: unknown, max: number, required = true): value is string {
  return typeof value === 'string' && value.trim().length <= max && (!required || Boolean(value.trim()));
}

export function validConceptCategoryId(value: unknown): value is string {
  return text(value, 80) && /^[a-z0-9_-]+$/.test(value.trim()) && value.trim() !== 'all';
}

export function validConceptCategoryInput(value: unknown): value is ConceptCategory {
  if (!record(value)) return false;
  return (
    validConceptCategoryId(value.id) &&
    text(value.label, 80) &&
    (value.description === undefined || text(value.description, 500, false)) &&
    (value.is_default === undefined || typeof value.is_default === 'boolean')
  );
}

export function parseConceptCategories(value: unknown): ConceptCategory[] {
  if (!Array.isArray(value)) return DEFAULT_CONCEPT_CATEGORIES;
  const ids = new Set<string>();
  const parsed = value.flatMap((row): ConceptCategory[] => {
    if (!validConceptCategoryInput(row) || ids.has(row.id.trim())) return [];
    ids.add(row.id.trim());
    return [{
      id: row.id.trim(),
      label: row.label.trim(),
      ...(row.description && row.description.trim() ? { description: row.description.trim() } : {}),
      is_default: DEFAULT_CONCEPT_CATEGORIES.some(({ id }) => id === row.id.trim()),
    }];
  });
  return parsed.length > 0 ? parsed : DEFAULT_CONCEPT_CATEGORIES;
}

export function validConceptInput(value: unknown): value is ConceptItem {
  if (!record(value)) return false;
  return text(value.id, 100) && text(value.title, 160) && text(value.category, 80) &&
    /^[a-z0-9-_]+$/.test((value.category as string).trim()) &&
    text(value.categoryLabel, 80) && text(value.tagline, 240) && text(value.description, 4000) &&
    text(value.wardrobeGuide, 1000) && text(value.location, 300) && text(value.badgeText, 80, false) &&
    Array.isArray(value.photos) && value.photos.length >= 1 && value.photos.length <= 20 &&
    value.photos.every((photo) => record(photo) && text(photo.url, 2048) && Boolean(safePartnerUrl(photo.url, true)) && text(photo.caption, 240)) &&
    Array.isArray(value.colorPalette) && value.colorPalette.length >= 1 && value.colorPalette.length <= 8 &&
    value.colorPalette.every((color) => record(color) && typeof color.hex === 'string' && /^#[0-9a-f]{6}$/i.test(color.hex) && text(color.name, 80)) &&
    (value.videoUrl === undefined || (text(value.videoUrl, 2048, false) && (!value.videoUrl.trim() || Boolean(safePartnerUrl(value.videoUrl, true))))) &&
    (value.videoLabel === undefined || text(value.videoLabel, 160, false));
}
export function parseConcepts(value: unknown, categories?: ConceptCategory[]): ConceptItem[] {
  if (!Array.isArray(value)) return [];
  const labels = new Map(categories?.map(({ id, label }) => [id, label]));
  const ids = new Set<string>();
  return value.flatMap((row): ConceptItem[] => {
    if (!validConceptInput(row) || ids.has(row.id.trim())) return [];
    ids.add(row.id.trim());
    return [{
      id: row.id.trim(), title: row.title.trim(), category: row.category.trim(),
      categoryLabel: labels.get(row.category.trim()) ?? row.categoryLabel.trim(),
      tagline: row.tagline.trim(), description: row.description.trim(),
      colorPalette: row.colorPalette.map(({ hex, name }) => ({ hex, name: name.trim() })),
      photos: row.photos.map(({ url, caption }) => ({ url: safePartnerUrl(url, true), caption: caption.trim() })),
      ...(row.videoUrl === undefined ? {} : { videoUrl: safePartnerUrl(row.videoUrl, true) }),
      ...(row.videoLabel === undefined ? {} : { videoLabel: row.videoLabel.trim() }),
      wardrobeGuide: row.wardrobeGuide.trim(), location: row.location.trim(), badgeText: row.badgeText.trim(),
    }];
  });
}
