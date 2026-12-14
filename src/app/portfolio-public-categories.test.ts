import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_PORTFOLIO, INITIAL_PORTFOLIO_CATEGORIES } from '@/lib/data/mock-data';
import type { PortfolioCategory, PortfolioItem } from '@/types';

vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: () => false,
  createPublicSupabaseClient: () => null,
}));
vi.mock('@/components/home/HomePageClient', () => ({ default: () => null }));
vi.mock('./portfolio/PortfolioClient', () => ({ default: () => null }));

// Kondisi produksi: semua proyek tayang berkategori `yearbook`; kategori bawaan
// lain + satu kategori kustom hanya dipakai entri `is_hidden = true`.
const visible: PortfolioItem[] = [
  { ...INITIAL_PORTFOLIO[0], category: 'yearbook', is_hidden: false },
  { ...INITIAL_PORTFOLIO[1], category: 'yearbook' },
];
const hidden: PortfolioItem[] = [
  { ...INITIAL_PORTFOLIO[2], category: 'wisuda', is_hidden: true },
  { ...INITIAL_PORTFOLIO[3], category: 'pentas-seni', is_hidden: true },
];
const storedCategories: PortfolioCategory[] = [
  ...INITIAL_PORTFOLIO_CATEGORIES,
  { id: 'pentas-seni', label: 'Pentas Seni', is_default: false },
];

let dataDir: string;

beforeEach(async () => {
  vi.resetModules();
  dataDir = await mkdtemp(join(tmpdir(), 'portfolio-categories-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDir);
  const { writeLocalContent } = await import('@/lib/local-content-store');
  await writeLocalContent('portfolio', [...visible, ...hidden]);
  await writeLocalContent('portfolio_categories', storedCategories);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dataDir, { recursive: true, force: true });
});

const idsOf = (cats: PortfolioCategory[]) => cats.map((cat) => cat.id);

describe('public portfolio category filters', () => {
  it('/portfolio only offers categories that have a published project', async () => {
    const { default: PortfolioPage } = await import('./portfolio/page');
    const page = (await PortfolioPage()) as ReactElement<{ portfolioCategories: PortfolioCategory[] }>;
    expect(idsOf(page.props.portfolioCategories)).toEqual(['yearbook']);
  });

  it('homepage receives the same filtered categories as /portfolio', async () => {
    const { default: HomePage } = await import('./page');
    const home = (await HomePage()) as ReactElement<{ portfolioCategories?: PortfolioCategory[] }>;
    expect(home.props.portfolioCategories).toBeDefined();
    expect(idsOf(home.props.portfolioCategories ?? [])).toEqual(['yearbook']);
  });

  it('admin category list still contains every category', async () => {
    const { mergePortfolioCategories } = await import('@/lib/portfolio-category-merge');
    const ids = idsOf(mergePortfolioCategories(storedCategories, [...visible, ...hidden]));
    expect(ids).toEqual(expect.arrayContaining(['yearbook', 'video-profile', 'after-movie', 'wisuda', 'branding', 'pentas-seni']));
  });
});
