import { describe, expect, it } from 'vitest';
import { INITIAL_PORTFOLIO_CATEGORIES } from './data/mock-data';
import { mergePortfolioCategories, publicPortfolioCategories } from './portfolio-category-merge';

describe('publicPortfolioCategories', () => {
  const stored = [{ id: 'pentas-seni', label: 'Pentas Seni', is_default: false }, { id: 'studio', label: 'Studio', is_default: false }];

  it('drops custom categories that have no public item (e.g. used only by hidden entries)', () => {
    const ids = publicPortfolioCategories(stored, [{ category: 'studio' }]).map((cat) => cat.id);
    expect(ids).toContain('studio');
    expect(ids).not.toContain('pentas-seni');
  });

  it('drops built-in categories that have no public item', () => {
    const ids = publicPortfolioCategories(INITIAL_PORTFOLIO_CATEGORIES, [{ category: 'yearbook' }, { category: 'yearbook' }]).map((cat) => cat.id);
    expect(ids).toEqual(['yearbook']);
  });

  it('auto-discovers unregistered categories of public items', () => {
    const ids = publicPortfolioCategories([], [{ category: 'kategori-baru' }]).map((cat) => cat.id);
    expect(ids).toEqual(['kategori-baru']);
  });
});

describe('mergePortfolioCategories (admin)', () => {
  it('keeps every built-in and stored category even without any item', () => {
    const ids = mergePortfolioCategories([{ id: 'pentas-seni', label: 'Pentas Seni', is_default: false }], []).map((cat) => cat.id);
    for (const cat of INITIAL_PORTFOLIO_CATEGORIES) expect(ids).toContain(cat.id);
    expect(ids).toContain('pentas-seni');
  });
});

describe('categoryLabelFromSlug', () => {
  it('capitalizes every word of a multi-word slug', async () => {
    const { categoryLabelFromSlug } = await import('./category-label');
    expect(categoryLabelFromSlug('pentas-seni-tari')).toBe('Pentas Seni Tari');
    expect(categoryLabelFromSlug('studio')).toBe('Studio');
  });
});
