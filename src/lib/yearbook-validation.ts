import type { YearbookPage } from '@/features/yearbooks/yearbook-data';

export class YearbookValidationError extends Error {}

const kinds = ['front-cover', 'inside-cover', 'title', 'contents', 'class', 'gallery', 'message', 'credits', 'back-cover'];
const layouts = ['cover', 'statement', 'contents', 'portrait-grid', 'photo-grid', 'quote', 'credits'];
const hexColor = /^#[0-9a-f]{6}$/i;

function privateAssetPath(value: unknown, bookId: string): boolean {
  if (typeof value !== 'string') return false;
  const prefix = `/api/yearbooks/${encodeURIComponent(bookId)}/assets/`;
  return value.startsWith(prefix)
    && /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(value.slice(prefix.length));
}

export function validateYearbookImages(bookId: string, pages: YearbookPage[], coverImage?: string): void {
  if (coverImage !== undefined && coverImage !== '' && !privateAssetPath(coverImage, bookId)) {
    throw new YearbookValidationError('Cover harus menggunakan aset privat buku yang sama.');
  }
  for (const page of pages) {
    if (page.photos !== undefined && (!Array.isArray(page.photos) || page.photos.length > 12
      || !page.photos.every((photo) => photo && typeof photo === 'object'
        && privateAssetPath(photo.src, bookId) && text(photo.alt, 500, true)
        && (photo.caption === undefined || text(photo.caption, 1000))))) {
      throw new YearbookValidationError(`Foto halaman ${page.number + 1} tidak valid. Gunakan upload privat dan isi teks alternatif.`);
    }
  }
}

function text(value: unknown, max: number, required = false): boolean {
  return typeof value === 'string' && value.length <= max && (!required || value.trim().length > 0);
}

export function validateYearbookPages(pages: YearbookPage[], published: boolean): void {
  if (!Array.isArray(pages) || pages.length > 300) {
    throw new YearbookValidationError('Isi buku harus berupa daftar maksimal 300 halaman.');
  }
  if (published && pages.length < 2) {
    throw new YearbookValidationError('Buku terbit wajib memiliki halaman cover depan dan belakang.');
  }
  if (pages.length && (pages.length < 2 || pages[0]?.kind !== 'front-cover'
    || pages.at(-1)?.kind !== 'back-cover')) {
    throw new YearbookValidationError('Urutan buku wajib dimulai cover depan dan diakhiri cover belakang.');
  }
  pages.forEach((page, index) => {
    if (!page || typeof page !== 'object' || page.number !== index
      || !kinds.includes(page.kind) || !layouts.includes(page.layout)
      || !text(page.title, 300, true) || !text(page.kicker, 300)
      || (page.body !== undefined && !text(page.body, 10000))
      || (page.quote !== undefined && !text(page.quote, 2000))
      || (page.accent !== undefined && !hexColor.test(page.accent))
      || (page.items !== undefined && (!Array.isArray(page.items) || page.items.length > 100
        || !page.items.every((item) => text(item, 1000))))) {
      throw new YearbookValidationError(`Data halaman ${index + 1} tidak valid.`);
    }
    const boundary = index === 0 || index === pages.length - 1;
    if (boundary ? page.layout !== 'cover' : ['front-cover', 'back-cover'].includes(page.kind) || page.layout === 'cover') {
      throw new YearbookValidationError('Cover hanya boleh berada di awal dan akhir buku dengan layout cover.');
    }
  });
}
