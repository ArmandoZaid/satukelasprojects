import { describe, expect, it } from 'vitest';
import { INITIAL_PORTFOLIO_CATEGORIES } from './data/mock-data';
import { publicPortfolioCategories } from './portfolio-category-merge';

describe('publicPortfolioCategories', () => {
  const stored = [{ id: 'pentas-seni', label: 'Pentas Seni', is_default: false }, { id: 'studio', label: 'Studio', is_default: false }];

  it('drops custom categories that have no public item (e.g. used only by hidden entries)', () => {
    const ids = publicPortfolioCategories(stored, [{ category: 'studio' }]).map((cat) => cat.id);
    expect(ids).toContain('studio');
    expect(ids).not.toContain('pentas-seni');
  });

  it('keeps built-in categories and auto-discovers unregistered categories of public items', () => {
    const ids = publicPortfolioCategories([], [{ category: 'kategori-baru' }]).map((cat) => cat.id);
    for (const cat of INITIAL_PORTFOLIO_CATEGORIES) expect(ids).toContain(cat.id);
    expect(ids).toContain('kategori-baru');
  });
});
