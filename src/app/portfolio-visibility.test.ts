import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_PORTFOLIO } from '@/lib/data/mock-data';
import type { PortfolioItem } from '@/types';

// Jalur publik end-to-end dalam mode lokal: pembaca server-content asli,
// data dari `.satukelas-data` sementara, komponen klien diganti stub.
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: () => false,
  createPublicSupabaseClient: () => null,
}));
vi.mock('next/navigation', () => ({
  notFound: () => { throw new Error('NEXT_NOT_FOUND'); },
}));
vi.mock('@/components/home/HomePageClient', () => ({ default: () => null }));
vi.mock('./portfolio/PortfolioClient', () => ({ default: () => null }));
vi.mock('./portfolio/[slug]/PortfolioDetailClient', () => ({ default: () => null }));

const legacy = { ...INITIAL_PORTFOLIO[0], featured: true };
const hidden: PortfolioItem = { ...INITIAL_PORTFOLIO[1], featured: true, is_hidden: true, category: 'khusus-tersembunyi' };
const restored: PortfolioItem = { ...INITIAL_PORTFOLIO[2], is_hidden: false };

let dataDir: string;

beforeEach(async () => {
  vi.resetModules();
  dataDir = await mkdtemp(join(tmpdir(), 'portfolio-visibility-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDir);
  const { writeLocalContent } = await import('@/lib/local-content-store');
  await writeLocalContent('portfolio', [legacy, hidden, restored]);
  // Kategori kustom terdaftar di CMS tetapi hanya dipakai entri tersembunyi.
  await writeLocalContent('portfolio_categories', [{ id: 'khusus-tersembunyi', label: 'Khusus Tersembunyi', is_default: false }]);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dataDir, { recursive: true, force: true });
});

const slugsOf = (items: PortfolioItem[]) => items.map((item) => item.slug);

describe('hidden portfolio items on public routes', () => {
  it('are excluded from the homepage (including featured) and the /portfolio listing', async () => {
    const { default: HomePage } = await import('./page');
    const home = (await HomePage()) as ReactElement<{ portfolio: PortfolioItem[] }>;
    expect(slugsOf(home.props.portfolio)).toEqual([legacy.slug, restored.slug]);
    const featured = home.props.portfolio.filter((item) => item.featured).map((item) => item.slug);
    expect(featured).toContain(legacy.slug);
    expect(featured).not.toContain(hidden.slug);

    const { default: PortfolioPage } = await import('./portfolio/page');
    const listing = (await PortfolioPage()) as ReactElement<{ portfolio: PortfolioItem[]; portfolioCategories: { id: string }[] }>;
    expect(slugsOf(listing.props.portfolio)).toEqual([legacy.slug, restored.slug]);
    // Kategori kustom yang hanya dipakai entri tersembunyi tidak menjadi filter kosong.
    expect(listing.props.portfolioCategories.map((cat) => cat.id)).not.toContain(hidden.category);
  });

  it('return 404, noindex metadata and no static params on /portfolio/[slug]', async () => {
    const detail = await import('./portfolio/[slug]/page');
    const params = await detail.generateStaticParams();
    expect(params).not.toContainEqual({ slug: hidden.slug });
    expect(params).toContainEqual({ slug: legacy.slug });

    const metadata = await detail.generateMetadata({ params: Promise.resolve({ slug: hidden.slug }) });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(JSON.stringify(metadata)).not.toContain(hidden.title);

    await expect(detail.default({ params: Promise.resolve({ slug: hidden.slug }) })).rejects.toThrow('NEXT_NOT_FOUND');
    await expect(detail.default({ params: Promise.resolve({ slug: restored.slug }) })).resolves.toBeTruthy();
  });

  it('are left out of the sitemap while legacy and restored items stay', async () => {
    const { default: sitemap } = await import('./sitemap');
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls.some((url) => url.endsWith(`/portfolio/${hidden.slug}`))).toBe(false);
    expect(urls.some((url) => url.endsWith(`/portfolio/${legacy.slug}`))).toBe(true);
    expect(urls.some((url) => url.endsWith(`/portfolio/${restored.slug}`))).toBe(true);
  });
});
