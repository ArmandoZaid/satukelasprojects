import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Metadata } from 'next';
import { INITIAL_PAGE_SEO, PRODUCTION_CANONICAL_ORIGIN, STATIC_SEO_PAGES_BY_KEY } from '@/lib/page-seo';
import type { SeoFields, StaticSeoPageKey } from '@/types';

const PUBLISHED = { id: 'a', slug: 'terbit', title: 'T', excerpt: '', content: '', cover_image: '', status: 'published', created_at: '2026-01-01T00:00:00Z', updated_at: '' };

// Halaman membaca URL situs saat modul dimuat; CI menyetelnya ke localhost.
vi.hoisted(() => { process.env.NEXT_PUBLIC_SITE_URL = 'https://yearbooksurabaya.com'; });

const mocks = vi.hoisted(() => ({
  getServerPageSeoByKey: vi.fn<(key: StaticSeoPageKey) => Promise<SeoFields>>(),
  getHomepage: vi.fn(),
  getArticles: vi.fn(),
}));

vi.mock('@/lib/server-content', () => ({
  getServerPageSeoByKey: mocks.getServerPageSeoByKey,
  getServerHomepageContent: mocks.getHomepage,
  getServerArticles: mocks.getArticles,
}));
vi.mock('@/components/home/HomePageClient', () => ({ default: () => null }));

type PageModule = {
  metadata?: Metadata;
  generateMetadata?: () => Promise<Metadata>;
};

const pages: Record<string, () => Promise<PageModule>> = {
  '/': () => import('./page'),
  '/services': () => import('./services/page'),
  '/portfolio': () => import('./portfolio/page'),
  '/about': () => import('./about/page'),
  '/contact': () => import('./contact/page'),
  '/articles': async () => ({ metadata: await (await import('./articles/page')).generateMetadata() }),
  '/ar-demo': () => import('./ar-demo/page'),
};

const managedStaticPages: Array<{ path: `/${StaticSeoPageKey}`; key: StaticSeoPageKey }> = [
  { path: '/about', key: 'about' },
  { path: '/contact', key: 'contact' },
  { path: '/services', key: 'services' },
  { path: '/portfolio', key: 'portfolio' },
  { path: '/articles', key: 'articles' },
  { path: '/ar-demo', key: 'ar-demo' },
];

async function resolvePageMetadata(path: string): Promise<Metadata> {
  const mod = await pages[path]();
  if (mod.generateMetadata) return mod.generateMetadata();
  if (mod.metadata) return mod.metadata;
  throw new Error(`No metadata or generateMetadata exported for ${path}`);
}

beforeEach(() => {
  mocks.getServerPageSeoByKey.mockReset();
  mocks.getServerPageSeoByKey.mockImplementation(async (key) => INITIAL_PAGE_SEO[key]);
  mocks.getHomepage.mockReset().mockResolvedValue({});
  mocks.getArticles.mockReset().mockResolvedValue([PUBLISHED]);
});

describe('public page metadata', () => {
  it('renders homepage SEO from the CMS', async () => {
    mocks.getHomepage.mockResolvedValueOnce({
      seo_title: 'Buku Tahunan dari CMS',
      seo_description: 'Deskripsi dari CMS.',
      seo_canonical_url: '/beranda-utama',
      seo_image: '/sampul.jpg',
      seo_no_index: true,
    });
    const metadata = await resolvePageMetadata('/');
    expect(metadata).toMatchObject({
      title: 'Buku Tahunan dari CMS',
      description: 'Deskripsi dari CMS.',
      alternates: { canonical: expect.stringMatching(/\/beranda-utama$/) },
      openGraph: { images: [{ url: expect.stringMatching(/\/sampul.jpg$/) }] },
      robots: { index: false, follow: false },
    });
  });

  it.each(Object.keys(pages))('%s has title <= 60 and description between 120 and 160 chars', async (path) => {
    const metadata = await resolvePageMetadata(path);
    const title = String(metadata.title);
    const description = String(metadata.description);
    expect(title.length, title).toBeLessThanOrEqual(60);
    expect(title.endsWith('…'), title).toBe(false);
    expect(description.length, description).toBeLessThanOrEqual(160);
    expect(description.length, description).toBeGreaterThanOrEqual(120);
    expect(description.endsWith('…'), description).toBe(false);
    expect(metadata.alternates?.canonical).toMatch(new RegExp(`${path === '/' ? '/' : path}$`));
    expect(JSON.stringify(metadata.openGraph?.images)).not.toContain('satukelas-logo.png');
  });

  it('marks /articles noindex while nothing is published and indexable once an article is published', async () => {
    mocks.getArticles.mockResolvedValueOnce([]);
    expect((await resolvePageMetadata('/articles')).robots).toEqual({ index: false, follow: true });
    expect((await resolvePageMetadata('/articles')).robots).toEqual({ index: true, follow: true });
  });

  it('keeps the CMS noindex on /articles even while nothing is published', async () => {
    mocks.getArticles.mockResolvedValueOnce([]);
    mocks.getServerPageSeoByKey.mockResolvedValueOnce({ seo_title: 'Artikel CMS', seo_no_index: true });
    const metadata = await resolvePageMetadata('/articles');
    expect(metadata.title).toBe('Artikel CMS');
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it.each(managedStaticPages)('$path applies CMS SEO overrides including noindex, canonical, and OG image', async ({ path, key }) => {
    mocks.getServerPageSeoByKey.mockResolvedValueOnce({
      seo_title: `Judul Kustom ${key} | Satukelas`,
      seo_description: `Deskripsi kustom CMS untuk halaman ${path} yang lebih informatif bagi calon sekolah mitra di Surabaya dan sekitarnya.`,
      seo_keywords: `kustom ${key}, yearbook surabaya`,
      seo_canonical_url: `${PRODUCTION_CANONICAL_ORIGIN}${path}`,
      seo_image: `/uploads/og-${key}.jpg`,
      seo_no_index: true,
    });

    const metadata = await resolvePageMetadata(path);
    expect(mocks.getServerPageSeoByKey).toHaveBeenCalledWith(key);
    expect(metadata.title).toBe(`Judul Kustom ${key} | Satukelas`);
    expect(metadata.description).toContain(`Deskripsi kustom CMS untuk halaman ${path}`);
    expect(metadata.keywords).toEqual([`kustom ${key}`, 'yearbook surabaya']);
    expect(metadata.alternates?.canonical).toBe(`${PRODUCTION_CANONICAL_ORIGIN}${path}`);
    expect(metadata.openGraph?.images).toEqual([
      { url: `${PRODUCTION_CANONICAL_ORIGIN}/uploads/og-${key}.jpg` },
    ]);
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it.each(managedStaticPages)('$path falls back to code literals for empty CMS fields', async ({ path, key }) => {
    mocks.getServerPageSeoByKey.mockResolvedValueOnce({
      seo_title: '   ',
      seo_description: '',
      seo_keywords: '',
      seo_canonical_url: '',
      seo_image: '',
      seo_no_index: false,
    });

    const metadata = await resolvePageMetadata(path);
    const fallback = STATIC_SEO_PAGES_BY_KEY[key].fallback;
    expect(metadata.title).toBe(fallback.seo_title);
    expect(metadata.description).toBe(fallback.seo_description);
    expect(metadata.alternates?.canonical).toBe(`${PRODUCTION_CANONICAL_ORIGIN}${path}`);
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });
});
