import type { YearbookPage } from './yearbook-data';

type PagePhoto = NonNullable<YearbookPage['photos']>[number];
export const MAX_YEARBOOK_PAGES = 300;
export const MAX_PAGE_PHOTOS = 12;

function numbered(pages: YearbookPage[]): YearbookPage[] {
  return pages.map((page, number) => ({ ...page, number }));
}

export function isCoverPage(page: YearbookPage): boolean {
  return page.kind === 'front-cover' || page.kind === 'back-cover';
}

export function addPage(pages: YearbookPage[]): YearbookPage[] {
  if (pages.length >= MAX_YEARBOOK_PAGES) return pages;
  if (pages.length === 0) {
    return [
      { number: 0, kind: 'front-cover', layout: 'cover', kicker: 'Buku tahunan', title: 'Sampul depan' },
      { number: 1, kind: 'back-cover', layout: 'cover', kicker: 'Penutup', title: 'Sampul belakang' },
    ];
  }
  const insertAt = pages.at(-1)?.kind === 'back-cover' ? pages.length - 1 : pages.length;
  const next = [...pages];
  next.splice(insertAt, 0, {
    number: insertAt, kind: 'gallery', layout: 'photo-grid', kicker: 'Galeri', title: `Halaman ${insertAt + 1}`,
  });
  return numbered(next);
}

export function updatePage(pages: YearbookPage[], index: number, patch: Partial<Omit<YearbookPage, 'number'>>): YearbookPage[] {
  if (!pages[index]) return pages;
  return numbered(pages.map((page, i) => i === index ? { ...page, ...patch } : page));
}

export function duplicatePage(pages: YearbookPage[], index: number): YearbookPage[] {
  const page = pages[index];
  if (!page || isCoverPage(page) || pages.length >= MAX_YEARBOOK_PAGES) return pages;
  const copy = {
    ...page,
    title: `${page.title} (salinan)`,
    items: page.items ? [...page.items] : undefined,
    photos: page.photos?.map((photo) => ({ ...photo })),
  };
  const next = [...pages];
  next.splice(index + 1, 0, copy);
  return numbered(next);
}

export function movePage(pages: YearbookPage[], index: number, direction: -1 | 1): YearbookPage[] {
  const destination = index + direction;
  if (!pages[index] || !pages[destination] || isCoverPage(pages[index]) || isCoverPage(pages[destination])) return pages;
  const next = [...pages];
  [next[index], next[destination]] = [next[destination], next[index]];
  return numbered(next);
}

export function removePage(pages: YearbookPage[], index: number): YearbookPage[] {
  if (!pages[index] || isCoverPage(pages[index])) return pages;
  return numbered(pages.filter((_, i) => i !== index));
}

export function parsePageItems(text: string): string[] {
  return text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

export function addPagePhoto(page: YearbookPage, photo: PagePhoto): YearbookPage {
  const photos = page.photos || [];
  if (photos.length >= MAX_PAGE_PHOTOS) return page;
  return { ...page, photos: [...photos, { ...photo }] };
}

export function updatePagePhoto(page: YearbookPage, index: number, patch: Partial<Pick<PagePhoto, 'alt' | 'caption'>>): YearbookPage {
  if (!page.photos?.[index]) return page;
  return { ...page, photos: page.photos.map((photo, i) => i === index ? { ...photo, ...patch } : photo) };
}

export function removePagePhoto(page: YearbookPage, index: number): YearbookPage {
  if (!page.photos?.[index]) return page;
  return { ...page, photos: page.photos.filter((_, i) => i !== index) };
}

export function movePagePhoto(page: YearbookPage, index: number, direction: -1 | 1): YearbookPage {
  const photos = [...(page.photos || [])];
  const destination = index + direction;
  if (!photos[index] || !photos[destination]) return page;
  [photos[index], photos[destination]] = [photos[destination], photos[index]];
  return { ...page, photos };
}
