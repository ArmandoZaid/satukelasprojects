import { INITIAL_PORTFOLIO_CATEGORIES } from './data/mock-data';
import type { PortfolioCategory, PortfolioItem } from '@/types';

/**
 * Gabungkan kategori bawaan, kategori tersimpan di CMS, dan kategori yang
 * dipakai item portofolio tetapi belum terdaftar. Dipakai browser dan server
 * agar filter portofolio identik di kedua sisi.
 */
export function mergePortfolioCategories(
  stored: PortfolioCategory[],
  items: Pick<PortfolioItem, 'category'>[],
): PortfolioCategory[] {
  const categoryMap = new Map<string, PortfolioCategory>();
  for (const cat of INITIAL_PORTFOLIO_CATEGORIES) {
    categoryMap.set(cat.id, cat);
  }
  for (const cat of stored) {
    if (cat && cat.id) {
      categoryMap.set(cat.id, { ...categoryMap.get(cat.id), ...cat });
    }
  }
  for (const item of items) {
    if (item.category && !categoryMap.has(item.category)) {
      categoryMap.set(item.category, {
        id: item.category,
        label: item.category
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
        is_default: false,
      });
    }
  }
  return Array.from(categoryMap.values());
}

/**
 * Kategori untuk filter publik: kategori bawaan selalu ada, kategori kustom hanya
 * bila punya minimal satu item publik. `items` WAJIB sudah difilter publik, agar
 * kategori yang hanya dipakai entri tersembunyi tidak muncul sebagai filter kosong.
 */
export function publicPortfolioCategories(
  stored: PortfolioCategory[],
  publicItems: Pick<PortfolioItem, 'category'>[],
): PortfolioCategory[] {
  const builtIn = new Set(INITIAL_PORTFOLIO_CATEGORIES.map((cat) => cat.id));
  const used = new Set(publicItems.map((item) => item.category));
  return mergePortfolioCategories(stored, publicItems).filter((cat) => builtIn.has(cat.id) || used.has(cat.id));
}
