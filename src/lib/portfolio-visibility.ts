import type { PortfolioItem } from '@/types';

/**
 * Portofolio tampil publik kecuali ditandai `is_hidden: true`. Baris lama tanpa
 * kolom/field ini tetap tampil (default visible).
 */
export function isPortfolioPublic(item: Pick<PortfolioItem, 'is_hidden'> | null | undefined): boolean {
  return Boolean(item) && item?.is_hidden !== true;
}

export function filterPublicPortfolio<T extends Pick<PortfolioItem, 'is_hidden'>>(items: T[]): T[] {
  return items.filter(isPortfolioPublic);
}
