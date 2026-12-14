import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO } from '@/lib/data/mock-data';

type Result = { data: unknown; error: unknown };
const results = new Map<string, Result>();

function fakeClient() {
  return {
    from(table: string) {
      const settle = () => Promise.resolve(results.get(table) ?? { data: null, error: null });
      const builder: Record<string, unknown> = {};
      builder.select = () => builder;
      builder.eq = () => builder;
      builder.order = () => builder;
      builder.maybeSingle = settle;
      builder.then = (resolve: (value: Result) => unknown, reject: (error: unknown) => unknown) => settle().then(resolve, reject);
      return builder;
    },
  };
}

vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: () => true,
  createPublicSupabaseClient: fakeClient,
}));
vi.mock('@/components/home/HomePageClient', () => ({ default: () => null }));

beforeEach(() => {
  vi.resetModules();
  results.clear();
});

describe('HomePage in cloud mode', () => {
  it('does not serialize catalog-owned fields into the homepage prop', async () => {
    results.set('homepage_content', {
      data: {
        content: {
          ...INITIAL_HOMEPAGE_CONTENT,
          portfolio_categories: [{ id: 'pentas-seni', label: 'Pentas Seni' }],
          concept_categories: [{ id: 'retro', label: 'Retro' }],
          concepts: [{ id: 'c1' }],
        },
      },
      error: null,
    });
    results.set('portfolio', { data: [{ ...INITIAL_PORTFOLIO[0], category: 'pentas-seni', is_hidden: false }], error: null });
    results.set('services', { data: [], error: null });
    results.set('testimonials', { data: [], error: null });
    results.set('settings', { data: null, error: null });

    const { default: HomePage } = await import('./page');
    const home = (await HomePage()) as ReactElement<{ homepage: Record<string, unknown>; portfolioCategories: Array<{ id: string }> }>;
    expect(home.props.homepage).not.toHaveProperty('portfolio_categories');
    expect(home.props.homepage).not.toHaveProperty('concept_categories');
    expect(home.props.homepage).not.toHaveProperty('concepts');
    // Kategori portofolio tetap sampai lewat prop khususnya.
    expect(home.props.portfolioCategories.map((cat) => cat.id)).toEqual(['pentas-seni']);
  });
});
