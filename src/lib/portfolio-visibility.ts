import type { PortfolioItem } from '@/types';

/**
 * Portofolio tampil publik kecuali ditandai `is_hidden: true`. Baris lama tanpa
 * kolom/field ini tetap tampil (default visible).
 */
export function isPortfolioPublic(item: Pick<PortfolioItem, 'is_hidden'> | null | undefined): boolean {
  return Boolean(item) && item?.is_hidden !== true;
}

/**
 * Untuk IndexNow (fail-closed): publik hanya bila `is_hidden === false` terbukti.
 * Flag yang tidak diketahui dianggap tidak publik. Jalur render publik tetap
 * memakai `isPortfolioPublic`.
 */
export function isPortfolioProvenPublic(item: Pick<PortfolioItem, 'is_hidden'> | null | undefined): boolean {
  return item?.is_hidden === false;
}

/**
 * Berkas lokal otoritatif: baris lama tanpa `is_hidden` memang tampil publik,
 * jadi flag-nya dimaterialisasi sebelum dikirim ke builder IndexNow.
 */
export function withMaterializedVisibility<T extends Pick<PortfolioItem, 'is_hidden'>>(row: T): T & { is_hidden: boolean } {
  return { ...row, is_hidden: row.is_hidden === true };
}

export function filterPublicPortfolio<T extends Pick<PortfolioItem, 'is_hidden'>>(items: T[]): T[] {
  return items.filter(isPortfolioPublic);
}
