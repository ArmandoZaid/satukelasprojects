import type { ConceptItem } from '@/components/home/impact-concept-data';
import { safePartnerUrl } from './partners';

const categories = ['editorial', 'outdoor', 'retro', 'creative'];
function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
function text(value: unknown, max: number, required = true): value is string {
  return typeof value === 'string' && value.trim().length <= max && (!required || Boolean(value.trim()));
}
export function validConceptInput(value: unknown): value is ConceptItem {
  if (!record(value)) return false;
  return text(value.id, 100) && text(value.title, 160) && categories.includes(value.category as string) &&
    text(value.categoryLabel, 80) && text(value.tagline, 240) && text(value.description, 4000) &&
    text(value.wardrobeGuide, 1000) && text(value.location, 300) && text(value.badgeText, 80, false) &&
    Array.isArray(value.photos) && value.photos.length >= 1 && value.photos.length <= 20 &&
    value.photos.every((photo) => record(photo) && text(photo.url, 2048) && Boolean(safePartnerUrl(photo.url, true)) && text(photo.caption, 240)) &&
    Array.isArray(value.colorPalette) && value.colorPalette.length >= 1 && value.colorPalette.length <= 8 &&
    value.colorPalette.every((color) => record(color) && typeof color.hex === 'string' && /^#[0-9a-f]{6}$/i.test(color.hex) && text(color.name, 80)) &&
    (value.videoUrl === undefined || (text(value.videoUrl, 2048, false) && (!value.videoUrl.trim() || Boolean(safePartnerUrl(value.videoUrl, true))))) &&
    (value.videoLabel === undefined || text(value.videoLabel, 160, false));
}
export function parseConcepts(value: unknown): ConceptItem[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set<string>();
  return value.flatMap((row): ConceptItem[] => {
    if (!validConceptInput(row) || ids.has(row.id.trim())) return [];
    ids.add(row.id.trim());
    return [{
      id: row.id.trim(), title: row.title.trim(), category: row.category, categoryLabel: row.categoryLabel.trim(),
      tagline: row.tagline.trim(), description: row.description.trim(),
      colorPalette: row.colorPalette.map(({ hex, name }) => ({ hex, name: name.trim() })),
      photos: row.photos.map(({ url, caption }) => ({ url: safePartnerUrl(url, true), caption: caption.trim() })),
      ...(row.videoUrl === undefined ? {} : { videoUrl: safePartnerUrl(row.videoUrl, true) }),
      ...(row.videoLabel === undefined ? {} : { videoLabel: row.videoLabel.trim() }),
      wardrobeGuide: row.wardrobeGuide.trim(), location: row.location.trim(), badgeText: row.badgeText.trim(),
    }];
  });
}
