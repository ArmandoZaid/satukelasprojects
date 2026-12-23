import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS } from './data/mock-data';
import { parseHomepageContent } from './homepage-content';
import { writeLocalContent } from './local-content-store';
import { INITIAL_PAGE_SEO, PRODUCTION_CANONICAL_ORIGIN } from './page-seo';

type Result = { data: unknown; error: unknown };

const mocks = vi.hoisted(() => ({
  configured: vi.fn(() => true),
  client: vi.fn(),
  results: new Map<string, Result | Error>(),
}));

vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createPublicSupabaseClient: mocks.client,
}));

/** Klien Supabase palsu: hasil ditentukan per tabel lewat `mocks.results`. */
const selectCalls: Array<{ table: string; columns: string }> = [];
const eqCalls: Array<{ table: string; column: string; value: unknown }> = [];

function fakeClient() {
  return {
    from(table: string) {
      const settle = () => {
        const result = mocks.results.get(table) ?? { data: null, error: null };
        return result instanceof Error ? Promise.reject(result) : Promise.resolve(result);
      };
      const builder: Record<string, unknown> = {};
      builder.select = (columns = '*') => {
        selectCalls.push({ table, columns });
        return builder;
      };
      builder.eq = (column: string, value: unknown) => {
        eqCalls.push({ table, column, value });
        return builder;
      };
      builder.order = () => builder;
      builder.maybeSingle = settle;
      builder.then = (resolve: (value: Result) => unknown, reject: (error: unknown) => unknown) => settle().then(resolve, reject);
      return builder;
    },
  };
}

// `cache()` React tidak aktif di luar render, tetapi impor ulang per test
// menjamin tidak ada state modul yang terbawa.
async function load() {
  vi.resetModules();
  return import('./server-content');
}

let dataDir: string;

beforeEach(async () => {
  selectCalls.length = 0;
  eqCalls.length = 0;
  mocks.results.clear();
  mocks.client.mockReset();
  mocks.configured.mockReturnValue(true);
  mocks.client.mockImplementation(fakeClient);
  dataDir = await mkdtemp(join(tmpdir(), 'server-content-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDir);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dataDir, { recursive: true, force: true });
});

describe('server-content in cloud mode (fail-closed)', () => {
  it('throws on query errors instead of serving mock data', async () => {
    const content = await load();
    mocks.results.set('services', { data: null, error: { message: 'boom' } });
    mocks.results.set('portfolio', { data: null, error: { message: 'boom' } });
    mocks.results.set('settings', { data: null, error: { message: 'boom' } });
    mocks.results.set('homepage_content', { data: null, error: { message: 'boom' } });
    mocks.results.set('articles', { data: null, error: { message: 'boom' } });
    await expect(content.getServerServices()).rejects.toBeInstanceOf(content.PublicContentError);
    await expect(content.getServerPortfolioBySlug(INITIAL_PORTFOLIO[0].slug)).rejects.toBeInstanceOf(content.PublicContentError);
    await expect(content.getServerSiteSettings()).rejects.toBeInstanceOf(content.PublicContentError);
    await expect(content.getServerHomepageContent()).rejects.toBeInstanceOf(content.PublicContentError);
    await expect(content.getServerArticles()).rejects.toBeInstanceOf(content.PublicContentError);
  });

  it('throws when the client is unavailable or the request rejects', async () => {
    const content = await load();
    mocks.client.mockReturnValueOnce(null);
    await expect(content.getServerPortfolio()).rejects.toThrow('portfolio');
    mocks.results.set('testimonials', new Error('network down'));
    await expect(content.getServerTestimonials()).rejects.toBeInstanceOf(content.PublicContentError);
  });

  it('returns [] for empty tables instead of mock lists', async () => {
    const content = await load();
    mocks.results.set('services', { data: [], error: null });
    mocks.results.set('portfolio', { data: [], error: null });
    mocks.results.set('testimonials', { data: [], error: null });
    mocks.results.set('articles', { data: [], error: null });
    expect(await content.getServerServices()).toEqual([]);
    expect(await content.getServerPortfolio()).toEqual([]);
    expect(await content.getServerTestimonials()).toEqual([]);
    expect(await content.getServerArticles()).toEqual([]);
  });

  it('returns undefined for unknown slugs even when the slug exists in mock data', async () => {
    const content = await load();
    mocks.results.set('services', { data: null, error: null });
    mocks.results.set('portfolio', { data: null, error: null });
    expect(await content.getServerServiceBySlug(INITIAL_SERVICES[0].slug)).toBeUndefined();
    expect(await content.getServerPortfolioBySlug(INITIAL_PORTFOLIO[0].slug)).toBeUndefined();
  });

  it('uses seeded defaults only when the settings or homepage row is missing', async () => {
    const content = await load();
    mocks.results.set('settings', { data: null, error: null });
    mocks.results.set('homepage_content', { data: null, error: null });
    expect(await content.getServerSiteSettings()).toEqual(INITIAL_SETTINGS);
    expect(await content.getServerHomepageContent()).toEqual(parseHomepageContent(INITIAL_HOMEPAGE_CONTENT));
    expect(await content.getServerPageSeo()).toEqual(INITIAL_PAGE_SEO);
  });

  it('reads page_seo from cloud homepage_content and throws on query error', async () => {
    const content = await load();
    mocks.results.set('homepage_content', {
      data: {
        content: {
          page_seo: {
            about: { seo_title: 'Cloud About', seo_canonical_url: '/about', seo_no_index: true },
          },
        },
      },
      error: null,
    });
    const aboutSeo = await content.getServerPageSeoByKey('about');
    expect(aboutSeo).toMatchObject({
      seo_title: 'Cloud About',
      seo_canonical_url: `${PRODUCTION_CANONICAL_ORIGIN}/about`,
      seo_no_index: true,
    });

    const failingContent = await load();
    mocks.results.set('homepage_content', { data: null, error: { message: 'boom' } });
    await expect(failingContent.getServerPageSeo()).rejects.toBeInstanceOf(failingContent.PublicContentError);
  });

  it('strips starting_price from public service data and avoids selecting * or starting_price', async () => {
    const content = await load();
    mocks.results.set('services', { data: [{ ...INITIAL_SERVICES[0], starting_price: 4500000 }], error: null });
    const [service] = await content.getServerServices();
    await content.getServerServiceBySlug(INITIAL_SERVICES[0].slug);

    expect(service).not.toHaveProperty('starting_price');
    expect(service.slug).toBe(INITIAL_SERVICES[0].slug);

    const serviceSelects = selectCalls.filter((call) => call.table === 'services');
    expect(serviceSelects).toHaveLength(2);
    for (const call of serviceSelects) {
      const columns = call.columns.split(',').map((col) => col.trim()).filter(Boolean);
      expect(columns).not.toContain('*');
      expect(columns).not.toContain('starting_price');
      expect(columns).toContain('slug');
    }
  });

  it('never leaks draft articles from public cloud or local readers', async () => {
    const draftArticle = {
      id: 'art-draft',
      slug: 'draft-rahasia',
      title: 'Draft Rahasia',
      excerpt: 'Ringkasan',
      content: 'Konten draft',
      cover_image: '',
      status: 'draft' as const,
      created_at: '2026-04-01T00:00:00.000Z',
      updated_at: '2026-04-01T00:00:00.000Z',
    };
    const publishedArticle = {
      ...draftArticle,
      id: 'art-pub',
      slug: 'artikel-publik',
      title: 'Artikel Publik',
      status: 'published' as const,
      published_at: '2026-04-02T00:00:00.000Z',
    };

    const content = await load();
    mocks.results.set('articles', { data: draftArticle, error: null });
    expect(await content.getServerArticleBySlug('draft-rahasia')).toBeUndefined();

    mocks.configured.mockReturnValue(false);
    const { writeLocalContent } = await import('./local-content-store');
    await writeLocalContent('articles', [draftArticle, publishedArticle]);
    const localContent = await load();
    const publicList = await localContent.getServerArticles();
    expect(publicList.map((a) => a.slug)).toEqual(['artikel-publik']);
    expect(await localContent.getServerArticleBySlug('draft-rahasia')).toBeUndefined();
    expect(await localContent.getServerArticleBySlug('artikel-publik')).toMatchObject({ slug: 'artikel-publik' });
  });
});

describe('portfolio visibility in public readers', () => {
  const legacy = { ...INITIAL_PORTFOLIO[0] };
  const visible = { ...INITIAL_PORTFOLIO[1], is_hidden: false };
  const hidden = { ...INITIAL_PORTFOLIO[2], is_hidden: true };

  it('asks Supabase for visible rows only and drops hidden rows even if RLS returns them', async () => {
    const content = await load();
    mocks.results.set('portfolio', { data: [legacy, visible, hidden], error: null });
    const list = await content.getServerPortfolio();
    expect(list.map((item) => item.slug)).toEqual([legacy.slug, visible.slug]);
    expect(eqCalls).toContainEqual({ table: 'portfolio', column: 'is_hidden', value: false });
  });

  it('returns undefined for a hidden slug in cloud mode and filters on is_hidden', async () => {
    const content = await load();
    mocks.results.set('portfolio', { data: hidden, error: null });
    expect(await content.getServerPortfolioBySlug(hidden.slug)).toBeUndefined();
    expect(eqCalls).toContainEqual({ table: 'portfolio', column: 'slug', value: hidden.slug });
    expect(eqCalls).toContainEqual({ table: 'portfolio', column: 'is_hidden', value: false });

    mocks.results.set('portfolio', { data: legacy, error: null });
    expect(await content.getServerPortfolioBySlug(legacy.slug)).toMatchObject({ slug: legacy.slug });
  });

  it('hides flagged items in local mode while keeping legacy rows visible', async () => {
    mocks.configured.mockReturnValue(false);
    const { writeLocalContent } = await import('./local-content-store');
    await writeLocalContent('portfolio', [legacy, visible, hidden]);
    const content = await load();
    expect((await content.getServerPortfolio()).map((item) => item.slug)).toEqual([legacy.slug, visible.slug]);
    expect(await content.getServerPortfolioBySlug(hidden.slug)).toBeUndefined();
    expect(await content.getServerPortfolioBySlug(legacy.slug)).toMatchObject({ slug: legacy.slug });
  });
});

describe('server-content in local mode', () => {
  it('keeps falling back to bundled data without Supabase', async () => {
    mocks.configured.mockReturnValue(false);
    const content = await load();
    expect((await content.getServerServices()).map((item) => item.slug)).toEqual(INITIAL_SERVICES.map((item) => item.slug));
    expect(await content.getServerPortfolioBySlug(INITIAL_PORTFOLIO[0].slug)).toMatchObject({ slug: INITIAL_PORTFOLIO[0].slug });
    expect(await content.getServerServiceBySlug('tidak-ada')).toBeUndefined();
    expect(await content.getServerPageSeo()).toEqual(INITIAL_PAGE_SEO);

    await writeLocalContent('page_seo', {
      portfolio: { seo_title: 'Local Portfolio SEO', seo_no_index: true },
    });
    const fresh = await load();
    expect(await fresh.getServerPageSeoByKey('portfolio')).toMatchObject({
      seo_title: 'Local Portfolio SEO',
      seo_no_index: true,
    });
    expect(mocks.client).not.toHaveBeenCalled();
  });
});
