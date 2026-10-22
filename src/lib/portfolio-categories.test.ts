import { describe, it, expect, beforeEach } from 'vitest';
import {
  getPortfolioCategories,
  addPortfolioCategory,
  deletePortfolioCategory,
  savePortfolioCategories,
} from './data-service';
import { INITIAL_PORTFOLIO_CATEGORIES } from './data/mock-data';

describe('Portfolio Categories Data Service', () => {
  beforeEach(async () => {
    // Reset to initial categories before each test
    await savePortfolioCategories(INITIAL_PORTFOLIO_CATEGORIES);
  });

  it('loads default portfolio categories initially', async () => {
    const categories = await getPortfolioCategories();
    expect(categories.length).toBeGreaterThanOrEqual(5);

    const ids = categories.map((c) => c.id);
    expect(ids).toContain('yearbook');
    expect(ids).toContain('video-profile');
    expect(ids).toContain('after-movie');
    expect(ids).toContain('wisuda');
    expect(ids).toContain('branding');
  });

  it('adds a new custom portfolio category dynamically', async () => {
    const created = await addPortfolioCategory({
      label: 'Pentas Seni Musik',
    });

    expect(created.id).toBe('pentas-seni-musik');
    expect(created.label).toBe('Pentas Seni Musik');
    expect(created.is_default).toBe(false);

    const categories = await getPortfolioCategories();
    const found = categories.find((c) => c.id === 'pentas-seni-musik');
    expect(found).toBeDefined();
    expect(found?.label).toBe('Pentas Seni Musik');
  });

  it('updates category label if adding with an existing id', async () => {
    await addPortfolioCategory({
      id: 'katalog-merch',
      label: 'Katalog Merchandise Awal',
    });

    const updated = await addPortfolioCategory({
      id: 'katalog-merch',
      label: 'Katalog Merchandise Revisi',
    });

    expect(updated.id).toBe('katalog-merch');
    expect(updated.label).toBe('Katalog Merchandise Revisi');

    const categories = await getPortfolioCategories();
    const found = categories.filter((c) => c.id === 'katalog-merch');
    expect(found.length).toBe(1);
    expect(found[0].label).toBe('Katalog Merchandise Revisi');
  });

  it('prevents deleting a default category', async () => {
    await expect(deletePortfolioCategory('yearbook')).rejects.toThrow('Kategori bawaan tidak dapat dihapus');
  });

  it('deletes a custom category successfully', async () => {
    const custom = await addPortfolioCategory({
      label: 'Kategori Uji Coba Hapus',
    });

    const beforeDelete = await getPortfolioCategories();
    expect(beforeDelete.some((c) => c.id === custom.id)).toBe(true);

    const deleted = await deletePortfolioCategory(custom.id);
    expect(deleted).toBe(true);

    const afterDelete = await getPortfolioCategories();
    expect(afterDelete.some((c) => c.id === custom.id)).toBe(false);
  });
});
