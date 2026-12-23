import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  INITIAL_HOMEPAGE_CONTENT,
  INITIAL_LOGOS,
  INITIAL_PORTFOLIO,
  INITIAL_SETTINGS,
} from '@/lib/data/mock-data';
import { SEED_SERVICES } from '@/lib/data/services-seed';
import { INITIAL_PAGE_SEO } from '@/lib/page-seo';
import type { Article, PortfolioItem, ServiceItem, SiteSettings, Testimonial } from '@/types';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  configured: vi.fn(),
  client: vi.fn(),
  readLocal: vi.fn(),
  readLocalStrict: vi.fn(),
  writeLocal: vi.fn(),
  revalidatePath: vi.fn(),
  after: vi.fn(),
  createArTracker: vi.fn(),
  updateArTracker: vi.fn(),
  deleteArTracker: vi.fn(),
  createArObject: vi.fn(),
  updateArObject: vi.fn(),
  deleteArObject: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>();
  return {
    ...actual,
    after: mocks.after,
  };
});
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.client,
}));
vi.mock('@/lib/local-content-store', () => ({
  readLocalContent: mocks.readLocal,
  readLocalContentStrict: mocks.readLocalStrict,
  writeLocalContent: mocks.writeLocal,
}));
vi.mock('@/lib/ar-management', () => ({
  getArTrackers: vi.fn().mockResolvedValue([]),
  getArTrackerById: vi.fn().mockResolvedValue(null),
  createArTracker: mocks.createArTracker,
  updateArTracker: mocks.updateArTracker,
  deleteArTracker: mocks.deleteArTracker,
  getArObjects: vi.fn().mockResolvedValue([]),
  getArObjectById: vi.fn().mockResolvedValue(null),
  createArObject: mocks.createArObject,
  updateArObject: mocks.updateArObject,
  deleteArObject: mocks.deleteArObject,
}));

import { INDEXNOW_ENDPOINT, resetIndexNowDedupeCache } from '@/lib/indexnow';
import * as articlesCollection from './articles/route';
import * as articlesSingle from './articles/[id]/route';
import * as portfolioCollection from './portfolio/route';
import * as portfolioSingle from './portfolio/[id]/route';
import * as portfolioVisibility from './portfolio/[id]/visibility/route';
import * as servicesCollection from './services/route';
import * as servicesSingle from './services/[id]/route';
import * as contentRoute from './content/[resource]/route';
import * as catalogRoute from './catalog/[resource]/route';
import * as settingsRoute from './settings/route';
import * as testimonialsCollection from './testimonials/route';
import * as testimonialsSingle from './testimonials/[id]/route';
import * as arTrackersCollection from './ar/trackers/route';
import * as arTrackersSingle from './ar/trackers/[id]/route';
import * as arObjectsCollection from './ar/objects/route';
import * as arObjectsSingle from './ar/objects/[id]/route';

const TEST_KEY = 'deadbeef1234567890abcdef12345678';
const ORIGINAL_KEY = process.env.INDEXNOW_KEY;
const ORIGINAL_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

const req = (path: string, method = 'GET', body?: unknown) =>
  new NextRequest(`http://localhost${path}`, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

const idCtx = (id: string) => ({ params: Promise.resolve({ id }) });
const resourceCtx = (resource: string) => ({ params: Promise.resolve({ resource }) });

const PUBLISHED_ARTICLE: Article = {
  id: 'art-pub',
  slug: 'panduan-yearbook',
  title: 'Panduan Yearbook',
  excerpt: 'Ringkasan panduan',
  content: 'Isi lengkap panduan.',
  cover_image: '/uploads/cover.webp',
  status: 'published',
  published_at: '2026-04-01T00:00:00.000Z',
  created_at: '2026-04-01T00:00:00.000Z',
  updated_at: '2026-04-01T00:00:00.000Z',
};

const DRAFT_ARTICLE: Article = {
  id: 'art-draft',
  slug: 'draft-internal',
  title: 'Draft Internal',
  excerpt: 'Draft',
  content: 'Belum terbit.',
  cover_image: '',
  status: 'draft',
  created_at: '2026-04-02T00:00:00.000Z',
  updated_at: '2026-04-02T00:00:00.000Z',
};

const VISIBLE_PORTFOLIO: PortfolioItem = {
  ...INITIAL_PORTFOLIO[0],
  id: 'port-vis',
  slug: 'sma-n-5-surabaya',
  is_hidden: false,
};

const HIDDEN_PORTFOLIO: PortfolioItem = {
  ...INITIAL_PORTFOLIO[1],
  id: 'port-hid',
  slug: 'tes-internal',
  is_hidden: true,
};

type DbRow = Record<string, unknown> & { id: string };
type DbFilter =
  | { op: 'eq'; col: string; val: unknown }
  | { op: 'is'; col: string; val: unknown }
  | { op: 'in'; col: string; val: unknown[] };

/** Minimal in-memory Supabase client emulator for cloud-mode mutation regression tests. */
function createFakeCloudDb(initial: Record<string, DbRow[]>) {
  const tables: Record<string, DbRow[]> = {};
  for (const [name, rows] of Object.entries(initial)) {
    tables[name] = rows.map((row) => structuredClone(row));
  }

  const matches = (row: DbRow, filters: DbFilter[]) =>
    filters.every((filter) => {
      if (filter.op === 'is') return row[filter.col] == null;
      if (filter.op === 'in') return filter.val.includes(row[filter.col]);
      return row[filter.col] === filter.val;
    });

  function from(tableName: string) {
    const getRows = () => (tables[tableName] ??= []);

    const makeSelect = () => {
      const filters: DbFilter[] = [];
      const chain = {
        eq: (col: string, val: unknown) => (filters.push({ op: 'eq', col, val }), chain),
        is: (col: string, val: unknown) => (filters.push({ op: 'is', col, val }), chain),
        in: (col: string, val: unknown[]) => (filters.push({ op: 'in', col, val }), chain),
        order: () => chain,
        maybeSingle: async () => {
          const hit = getRows().find((row) => matches(row, filters));
          return { data: hit ? structuredClone(hit) : null, error: null };
        },
        then: (resolve: (v: unknown) => unknown, reject: (r: unknown) => unknown) =>
          Promise.resolve({
            data: getRows().filter((row) => matches(row, filters)).map((r) => structuredClone(r)),
            error: null,
          }).then(resolve, reject),
      };
      return chain;
    };

    return {
      select: () => makeSelect(),
      insert: (payload: DbRow | DbRow[]) => {
        const list = Array.isArray(payload) ? payload : [payload];
        return {
          select: async () => {
            const rows = getRows();
            const inserted = list.map((item) => structuredClone(item));
            rows.push(...inserted);
            return { data: inserted.map((r) => structuredClone(r)), error: null };
          },
        };
      },
      update: (patch: Record<string, unknown>) => {
        const filters: DbFilter[] = [];
        const chain = {
          eq: (col: string, val: unknown) => (filters.push({ op: 'eq', col, val }), chain),
          is: (col: string, val: unknown) => (filters.push({ op: 'is', col, val }), chain),
          select: async () => {
            const hit = getRows().filter((row) => matches(row, filters));
            for (const row of hit) {
              Object.assign(row, structuredClone(patch));
            }
            return { data: hit.map((r) => structuredClone(r)), error: null };
          },
        };
        return chain;
      },
      upsert: (payload: DbRow | DbRow[], opts?: { ignoreDuplicates?: boolean }) => {
        const list = Array.isArray(payload) ? payload : [payload];
        const apply = () => {
          const rows = getRows();
          const touched: DbRow[] = [];
          for (const incoming of list) {
            const idx = rows.findIndex((r) => r.id === incoming.id);
            if (idx === -1) {
              const created = structuredClone(incoming);
              rows.push(created);
              touched.push(structuredClone(created));
            } else if (!opts?.ignoreDuplicates) {
              rows[idx] = { ...rows[idx], ...structuredClone(incoming) };
              touched.push(structuredClone(rows[idx]));
            }
          }
          return touched;
        };
        return {
          select: async () => ({ data: apply(), error: null }),
          then: (resolve: (v: unknown) => unknown, reject: (r: unknown) => unknown) =>
            Promise.resolve({ data: apply(), error: null }).then(resolve, reject),
        };
      },
      delete: () => {
        const filters: DbFilter[] = [];
        const chain = {
          eq: (col: string, val: unknown) => (filters.push({ op: 'eq', col, val }), chain),
          select: async () => {
            const rows = getRows();
            const removed = rows.filter((row) => matches(row, filters));
            tables[tableName] = rows.filter((row) => !matches(row, filters));
            return { data: removed.map((r) => structuredClone(r)), error: null };
          },
        };
        return chain;
      },
    };
  }

  return { tables, client: { from } };
}

describe('Admin mutation IndexNow triggers (local, cloud, exclusions, mocked network)', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let scheduledTasks: Array<() => Promise<unknown>>;
  let localStore: Record<string, unknown>;
  let testimonialsList: Testimonial[];

  async function flushScheduledIndexNow() {
    while (scheduledTasks.length > 0) {
      const task = scheduledTasks.shift()!;
      await task();
    }
  }

  function submittedPayloads(): Array<{ host: string; key: string; keyLocation: string; urlList: string[] }> {
    return fetchMock.mock.calls.map((call) => JSON.parse(String((call[1] as RequestInit).body)));
  }

  beforeEach(() => {
    vi.clearAllMocks();
    resetIndexNowDedupeCache();
    process.env.INDEXNOW_KEY = TEST_KEY;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://yearbooksurabaya.com';

    scheduledTasks = [];
    mocks.after.mockImplementation((fn: () => Promise<unknown>) => {
      scheduledTasks.push(fn);
    });

    fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
    mocks.configured.mockReturnValue(false);
    mocks.client.mockReturnValue(null);

    testimonialsList = [
      {
        id: 't-1',
        author: 'Nabila',
        role: 'Ketua Panitia',
        school: 'SMAN 5 Surabaya',
        quote: 'Keren parah.',
        rating: 5,
        year: 2025,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      },
    ];

    localStore = {
      articles: structuredClone([PUBLISHED_ARTICLE, DRAFT_ARTICLE]),
      portfolio: structuredClone([VISIBLE_PORTFOLIO, HIDDEN_PORTFOLIO]),
      services: structuredClone(SEED_SERVICES),
      homepage: structuredClone({
        ...INITIAL_HOMEPAGE_CONTENT,
        partners: [{ id: 'p-1', name: 'Mitra 1', description: '', logo_url: '', website_url: '' }],
      }),
      portfolio_categories: [{ id: 'yearbook', label: 'Yearbook', is_default: true }],
      testimonials: structuredClone(testimonialsList),
      logos: structuredClone(INITIAL_LOGOS),
      settings: structuredClone(INITIAL_SETTINGS),
    };

    mocks.readLocal.mockImplementation(async (resource: string, fallback: unknown) => {
      return structuredClone(localStore[resource] ?? fallback);
    });
    mocks.readLocalStrict.mockImplementation(async (resource: string) => structuredClone(localStore[resource]));
    mocks.writeLocal.mockImplementation(async (resource: string, data: unknown) => {
      localStore[resource] = structuredClone(data);
    });

    mocks.createArTracker.mockResolvedValue({ id: 'trk-1', name: 'Tracker 1' });
    mocks.updateArTracker.mockResolvedValue({ id: 'trk-1', name: 'Tracker 1 Updated' });
    mocks.deleteArTracker.mockResolvedValue(true);
    mocks.createArObject.mockResolvedValue({ id: 'obj-1', tracker_id: 'trk-1', name: 'Obj 1' });
    mocks.updateArObject.mockResolvedValue({ id: 'obj-1', tracker_id: 'trk-1', name: 'Obj 1 Updated' });
    mocks.deleteArObject.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    if (ORIGINAL_KEY === undefined) delete process.env.INDEXNOW_KEY;
    else process.env.INDEXNOW_KEY = ORIGINAL_KEY;
    if (ORIGINAL_SITE_URL === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = ORIGINAL_SITE_URL;
  });

  it('local articles: skips drafts, no-ops, reads, and failed writes; submits published create/update/unpublish/delete', async () => {
    expect((await articlesCollection.GET()).status).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect((await articlesCollection.POST(req('/api/admin/articles', 'POST', { title: '' }))).status).toBe(400);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (
        await articlesCollection.POST(
          req('/api/admin/articles', 'POST', {
            title: 'Draft Baru',
            slug: 'draft-baru',
            content: 'Isi draft.',
            status: 'draft',
          }),
        )
      ).status,
    ).toBe(201);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-draft', 'PATCH', { title: 'Draft Diubah' }),
          idCtx('art-draft'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (await articlesSingle.DELETE(req('/api/admin/articles/art-draft', 'DELETE'), idCtx('art-draft'))).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-pub', 'PATCH', { title: PUBLISHED_ARTICLE.title }),
          idCtx('art-pub'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    const pubRes = await articlesCollection.POST(
      req('/api/admin/articles', 'POST', {
        title: 'Tips Foto Angkatan',
        slug: 'tips-foto-angkatan',
        content: 'Isi artikel terbit.',
        status: 'published',
      }),
    );
    expect(pubRes.status).toBe(201);
    await flushScheduledIndexNow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(INDEXNOW_ENDPOINT);
    expect(submittedPayloads()[0]).toEqual({
      host: 'yearbooksurabaya.com',
      key: TEST_KEY,
      keyLocation: `https://yearbooksurabaya.com/${TEST_KEY}.txt`,
      urlList: [
        'https://yearbooksurabaya.com/articles',
        'https://yearbooksurabaya.com/articles/tips-foto-angkatan',
      ],
    });

    // Published article with seo_no_index=true notifies listing only
    resetIndexNowDedupeCache();
    expect(
      (
        await articlesCollection.POST(
          req('/api/admin/articles', 'POST', {
            title: 'Artikel Noindex',
            slug: 'artikel-noindex',
            content: 'Isi noindex.',
            status: 'published',
            seo_no_index: true,
          }),
        )
      ).status,
    ).toBe(201);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/articles']);

    // Unpublish submits listing + old public detail URL
    resetIndexNowDedupeCache();
    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-pub', 'PATCH', { status: 'draft' }),
          idCtx('art-pub'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/articles',
      'https://yearbooksurabaya.com/articles/panduan-yearbook',
    ]);
  });

  it('omits /articles once the last published article is unpublished or deleted (listing becomes noindex)', async () => {
    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-pub', 'PATCH', { status: 'draft' }),
          idCtx('art-pub'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/articles/panduan-yearbook',
    ]);

    resetIndexNowDedupeCache();
    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-pub', 'PATCH', { status: 'published' }),
          idCtx('art-pub'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/articles',
      'https://yearbooksurabaya.com/articles/panduan-yearbook',
    ]);

    resetIndexNowDedupeCache();
    expect(
      (await articlesSingle.DELETE(req('/api/admin/articles/art-pub', 'DELETE'), idCtx('art-pub'))).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/articles/panduan-yearbook',
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('local portfolio, services, content, catalog, settings, testimonials, and logos handle no-ops, transitions, and exclusions', async () => {
    const { id: _id, created_at: _c, ...basePortfolio } = VISIBLE_PORTFOLIO;
    void _id;
    void _c;

    // Portfolio hidden create/edit/no-op visibility/delete -> skipped
    expect(
      (
        await portfolioCollection.POST(
          req('/api/admin/portfolio', 'POST', { ...basePortfolio, slug: 'proyek-rahasia', is_hidden: true }),
        )
      ).status,
    ).toBe(201);
    expect(
      (
        await portfolioSingle.PATCH(
          req('/api/admin/portfolio/port-hid', 'PATCH', { title: 'Edit Tersembunyi' }),
          idCtx('port-hid'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await portfolioVisibility.PUT(
          req('/api/admin/portfolio/port-hid/visibility', 'PUT', { hidden: true }),
          idCtx('port-hid'),
        )
      ).status,
    ).toBe(200);
    expect(
      (await portfolioSingle.DELETE(req('/api/admin/portfolio/port-hid', 'DELETE'), idCtx('port-hid'))).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    // Portfolio visible hide -> submits /, /portfolio, detail URL
    expect(
      (
        await portfolioVisibility.PUT(
          req('/api/admin/portfolio/port-vis/visibility', 'PUT', { hidden: true }),
          idCtx('port-vis'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/portfolio/sma-n-5-surabaya',
    ]);

    // Services private starting_price-only PATCH and no-op PUT -> skipped
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    const targetService = (localStore.services as ServiceItem[])[0];
    expect(
      (
        await servicesSingle.PATCH(
          req(`/api/admin/services/${targetService.id}`, 'PATCH', { starting_price: 999000 }),
          idCtx(targetService.id),
        )
      ).status,
    ).toBe(200);
    expect((await servicesCollection.PUT(req('/api/admin/services', 'PUT', localStore.services))).status).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    // Service slug rename -> submits old + new detail URLs
    expect(
      (
        await servicesSingle.PATCH(
          req(`/api/admin/services/${targetService.id}`, 'PATCH', { slug: 'paket-yearbook-baru' }),
          idCtx(targetService.id),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/services',
      'https://yearbooksurabaya.com/contact',
      `https://yearbooksurabaya.com/services/${targetService.slug}`,
      'https://yearbooksurabaya.com/services/paket-yearbook-baru',
    ]);

    // Content compatibility: no-op homepage, no-op portfolio_categories, no-op testimonials, and logos (excluded!) -> skipped
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/homepage', 'PUT', { hero_title: INITIAL_HOMEPAGE_CONTENT.hero_title }),
          resourceCtx('homepage'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/portfolio_categories', 'PUT', localStore.portfolio_categories),
          resourceCtx('portfolio_categories'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/testimonials', 'PUT', localStore.testimonials),
          resourceCtx('testimonials'),
        )
      ).status,
    ).toBe(200);
    // Logos asset library writes must NOT notify IndexNow even when changed (public pages read settings.logo_url)
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/logos', 'PUT', [{ ...INITIAL_LOGOS[0], name: 'Logo Baru Admin' }]),
          resourceCtx('logos'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    // Homepage indexable -> noindex notifies / once, then noindex -> noindex skips!
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/homepage', 'PUT', { seo_no_index: true }),
          resourceCtx('homepage'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);

    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/homepage', 'PUT', { hero_title: 'Edit Saat Noindex', seo_no_index: true }),
          resourceCtx('homepage'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    // Testimonials POST/PUT/DELETE: no-op PUT -> skipped; POST, real PUT, and DELETE -> submit /
    expect(
      (
        await testimonialsSingle.PUT(
          req('/api/admin/testimonials/t-1', 'PUT', { quote: 'Keren parah.' }),
          idCtx('t-1'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (
        await testimonialsSingle.PUT(
          req('/api/admin/testimonials/t-1', 'PUT', { quote: 'Ulasan baru diperbarui.' }),
          idCtx('t-1'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);

    resetIndexNowDedupeCache();
    expect(
      (
        await testimonialsCollection.POST(
          req('/api/admin/testimonials', 'POST', {
            author: 'Rani',
            role: 'Ketua Panitia',
            school: 'SMAN 2 Surabaya',
            quote: 'Hasil cetak sangat rapi.',
            rating: 5,
            year: 2026,
          }),
        )
      ).status,
    ).toBe(201);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);

    resetIndexNowDedupeCache();
    expect(
      (
        await testimonialsSingle.DELETE(
          req('/api/admin/testimonials/t-1', 'DELETE'),
          idCtx('t-1'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);

    // Settings no-op -> skipped; real edit -> submits static public pages
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    const currentSettings = localStore.settings as SiteSettings;
    expect(
      (await settingsRoute.PATCH(req('/api/admin/settings', 'PATCH', { tagline: currentSettings.tagline }))).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (await settingsRoute.PATCH(req('/api/admin/settings', 'PATCH', { tagline: 'Tagline Baru Produksi' }))).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/services',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/articles',
      'https://yearbooksurabaya.com/about',
      'https://yearbooksurabaya.com/contact',
      'https://yearbooksurabaya.com/ar-demo',
    ]);

    // Catalog no-op PUT -> skipped; real POST -> submits / (when homepage is indexable)
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    (localStore.homepage as Record<string, unknown>).seo_no_index = false;
    expect(
      (
        await catalogRoute.PUT(
          req('/api/admin/catalog/partners', 'PUT', {
            id: 'p-1',
            name: 'Mitra 1',
            description: '',
            logo_url: '',
            website_url: '',
          }),
          resourceCtx('partners'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (
        await catalogRoute.POST(
          req('/api/admin/catalog/partners', 'POST', {
            id: 'p-2',
            name: 'Mitra Baru',
            description: '',
            logo_url: '',
            website_url: '',
          }),
          resourceCtx('partners'),
        )
      ).status,
    ).toBe(201);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);
  });

  it('cloud mode: suppresses no-ops and submits exact old/new URLs on publish/unpublish, slug rename, visibility, and delete', async () => {
    mocks.configured.mockReturnValue(true);
    const db = createFakeCloudDb({
      articles: [
        { ...PUBLISHED_ARTICLE },
        { ...DRAFT_ARTICLE, published_at: null },
      ],
      portfolio: [
        { ...VISIBLE_PORTFOLIO },
        { ...HIDDEN_PORTFOLIO },
      ],
      services: SEED_SERVICES.slice(0, 2).map((s) => ({ ...s })),
      settings: [{ id: 'default', ...INITIAL_SETTINGS }],
      homepage_content: [{ id: 'default', content: structuredClone(INITIAL_HOMEPAGE_CONTENT) }],
      testimonials: structuredClone(testimonialsList).map((t) => ({ ...t })),
    });
    mocks.client.mockReturnValue(db.client);

    // 1. Cloud articles: draft edit, published no-op (with and without status) -> skipped
    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-draft', 'PATCH', { title: 'Draft Cloud Edit' }),
          idCtx('art-draft'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-pub', 'PATCH', { title: PUBLISHED_ARTICLE.title }),
          idCtx('art-pub'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-pub', 'PATCH', {
            status: 'published',
            title: PUBLISHED_ARTICLE.title,
          }),
          idCtx('art-pub'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    // Cloud article slug rename -> submits /articles, old slug, and new slug
    expect(
      (
        await articlesSingle.PATCH(
          req('/api/admin/articles/art-pub', 'PATCH', { slug: 'panduan-yearbook-v2' }),
          idCtx('art-pub'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/articles',
      'https://yearbooksurabaya.com/articles/panduan-yearbook',
      'https://yearbooksurabaya.com/articles/panduan-yearbook-v2',
    ]);

    // Cloud article delete published -> submits deleted slug; delete draft -> skipped
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (await articlesSingle.DELETE(req('/api/admin/articles/art-draft', 'DELETE'), idCtx('art-draft'))).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (await articlesSingle.DELETE(req('/api/admin/articles/art-pub', 'DELETE'), idCtx('art-pub'))).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    // Artikel terbit terakhir dihapus -> `/articles` jadi noindex, hanya slug lama yang dikirim.
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/articles/panduan-yearbook-v2',
    ]);

    // 2. Cloud portfolio: no-op PATCH, no-op visibility (already hidden / already visible), legacy no-op PUT -> skipped
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (
        await portfolioSingle.PATCH(
          req('/api/admin/portfolio/port-vis', 'PATCH', { title: VISIBLE_PORTFOLIO.title }),
          idCtx('port-vis'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await portfolioVisibility.PUT(
          req('/api/admin/portfolio/port-hid/visibility', 'PUT', { hidden: true }),
          idCtx('port-hid'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await portfolioVisibility.PUT(
          req('/api/admin/portfolio/port-vis/visibility', 'PUT', { hidden: false }),
          idCtx('port-vis'),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/portfolio', 'PUT', [VISIBLE_PORTFOLIO, HIDDEN_PORTFOLIO]),
          resourceCtx('portfolio'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    // Cloud portfolio slug rename -> submits /, /portfolio, old slug, and new slug
    expect(
      (
        await portfolioSingle.PATCH(
          req('/api/admin/portfolio/port-vis', 'PATCH', { slug: 'sman-5-surabaya-2026' }),
          idCtx('port-vis'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/portfolio/sma-n-5-surabaya',
      'https://yearbooksurabaya.com/portfolio/sman-5-surabaya-2026',
    ]);

    // Cloud portfolio legacy PUT slug rename -> submits only the new (RETURNING-proven) slug, never the old one
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/portfolio', 'PUT', [
            { ...VISIBLE_PORTFOLIO, slug: 'sman-5-final' },
            HIDDEN_PORTFOLIO,
          ]),
          resourceCtx('portfolio'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/portfolio/sman-5-final',
    ]);

    // Cloud portfolio visibility restore (hidden -> visible) -> submits /, /portfolio, hidden item's now-public slug
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (
        await portfolioVisibility.PUT(
          req('/api/admin/portfolio/port-hid/visibility', 'PUT', { hidden: false }),
          idCtx('port-hid'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/portfolio/tes-internal',
    ]);

    // 3. Cloud services: starting_price-only PATCH, no-op PATCH, no-op PUT -> skipped
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    const srv = SEED_SERVICES[0];
    expect(
      (
        await servicesSingle.PATCH(
          req(`/api/admin/services/${srv.id}`, 'PATCH', { starting_price: 777000 }),
          idCtx(srv.id),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await servicesSingle.PATCH(
          req(`/api/admin/services/${srv.id}`, 'PATCH', { title: srv.title }),
          idCtx(srv.id),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await servicesCollection.PUT(
          req('/api/admin/services', 'PUT', SEED_SERVICES.slice(0, 2)),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    // Cloud service slug rename -> submits /, /services, /contact, old slug, and new slug
    expect(
      (
        await servicesSingle.PATCH(
          req(`/api/admin/services/${srv.id}`, 'PATCH', { slug: 'yearbook-ar-cloud' }),
          idCtx(srv.id),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/services',
      'https://yearbooksurabaya.com/contact',
      `https://yearbooksurabaya.com/services/${srv.slug}`,
      'https://yearbooksurabaya.com/services/yearbook-ar-cloud',
    ]);

    // 4. Cloud settings: no-op PATCH -> skipped; real change -> submits static public pages
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (
        await settingsRoute.PATCH(
          req('/api/admin/settings', 'PATCH', { tagline: INITIAL_SETTINGS.tagline }),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (
        await settingsRoute.PATCH(
          req('/api/admin/settings', 'PATCH', { tagline: 'Tagline Cloud Baru' }),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    // Semua artikel cloud sudah dihapus di atas -> `/articles` noindex, tidak dikirim.
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/services',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/about',
      'https://yearbooksurabaya.com/contact',
      'https://yearbooksurabaya.com/ar-demo',
    ]);

    // 5. Cloud testimonials (via real testimonials-admin service client): no-op PUT -> skipped; POST, real PUT, DELETE -> submit /
    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    expect(
      (
        await testimonialsSingle.PUT(
          req('/api/admin/testimonials/t-1', 'PUT', { quote: 'Keren parah.' }),
          idCtx('t-1'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      (
        await testimonialsSingle.PUT(
          req('/api/admin/testimonials/t-1', 'PUT', { quote: 'Ulasan cloud terbaru.' }),
          idCtx('t-1'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);

    resetIndexNowDedupeCache();
    const cloudCreateTesti = await testimonialsCollection.POST(
      req('/api/admin/testimonials', 'POST', {
        author: 'Dimas',
        role: 'Ketua OSIS',
        school: 'SMAN 3 Surabaya',
        quote: 'Kualitas cetak luar biasa.',
        rating: 5,
        year: 2026,
      }),
    );
    expect(cloudCreateTesti.status).toBe(201);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);

    resetIndexNowDedupeCache();
    expect(
      (
        await testimonialsSingle.DELETE(
          req('/api/admin/testimonials/t-1', 'DELETE'),
          idCtx('t-1'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);
  });

  it('AR tracker/object mutations intentionally do NOT trigger IndexNow (/ar-demo HTML is static; live targets load via disallowed /api/ar-targets)', async () => {
    expect(
      (await arTrackersCollection.POST(req('/api/admin/ar/trackers', 'POST', { name: 'Tracker 1' }))).status,
    ).toBe(201);
    expect(
      (await arTrackersSingle.PUT(req('/api/admin/ar/trackers/trk-1', 'PUT', { name: 'Tracker 1 Updated' }), idCtx('trk-1'))).status,
    ).toBe(200);
    expect(
      (await arTrackersSingle.DELETE(req('/api/admin/ar/trackers/trk-1', 'DELETE'), idCtx('trk-1'))).status,
    ).toBe(200);
    expect(
      (await arObjectsCollection.POST(req('/api/admin/ar/objects', 'POST', { tracker_id: 'trk-1', name: 'Obj 1' }))).status,
    ).toBe(201);
    expect(
      (await arObjectsSingle.PUT(req('/api/admin/ar/objects/obj-1', 'PUT', { name: 'Obj 1 Updated' }), idCtx('obj-1'))).status,
    ).toBe(200);
    expect(
      (await arObjectsSingle.DELETE(req('/api/admin/ar/objects/obj-1', 'DELETE'), idCtx('obj-1'))).status,
    ).toBe(200);

    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never breaks admin mutations or revalidation when IndexNow fails (HTTP 500 or network error)', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    fetchMock.mockRejectedValueOnce(new Error(`IndexNow unreachable ${TEST_KEY}`));

    const res = await articlesCollection.POST(
      req('/api/admin/articles', 'POST', {
        title: 'Artikel Tetap Tersimpan',
        slug: 'artikel-tetap-tersimpan',
        content: 'Konten aman meski IndexNow down.',
        status: 'published',
      }),
    );
    expect(res.status).toBe(201);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');

    await flushScheduledIndexNow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(TEST_KEY);
  });

  it('cloud visibility never synthesizes a public "before": unproven state sends no detail URL (P1)', async () => {
    mocks.configured.mockReturnValue(true);
    const db = createFakeCloudDb({
      portfolio: [{ ...VISIBLE_PORTFOLIO }, { ...HIDDEN_PORTFOLIO }],
    });
    // Semua SELECT biasa ke portfolio gagal (mis. pembacaan status lama error);
    // hanya UPDATE ... RETURNING yang berhasil.
    const failingClient = {
      from: (table: string) => {
        const real = db.client.from(table);
        if (table !== 'portfolio') return real;
        return {
          ...real,
          select: () => {
            const chain = {
              eq: () => chain,
              maybeSingle: async () => ({ data: null, error: { message: 'read failed' } }),
              then: (resolve: (v: unknown) => unknown, reject: (r: unknown) => unknown) =>
                Promise.resolve({ data: null, error: { message: 'read failed' } }).then(resolve, reject),
            };
            return chain;
          },
        };
      },
    };
    mocks.client.mockReturnValue(failingClient);

    // Menyembunyikan entri yang SUDAH tersembunyi: tidak ada transisi, slug tidak pernah dikirim.
    const already = await portfolioVisibility.PUT(
      req('/api/admin/portfolio/port-hid/visibility', 'PUT', { hidden: true }),
      idCtx('port-hid'),
    );
    expect(already.status).toBe(502);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(db.tables.portfolio.find((row) => row.id === 'port-hid')?.is_hidden).toBe(true);

    // Transisi nyata visible -> hidden terbukti oleh UPDATE bersyarat: slug lama dikirim (= penghapusan).
    const hide = await portfolioVisibility.PUT(
      req('/api/admin/portfolio/port-vis/visibility', 'PUT', { hidden: true }),
      idCtx('port-vis'),
    );
    expect(hide.status).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/portfolio/sma-n-5-surabaya',
    ]);
  });

  it('cloud visibility uses a conditional UPDATE so a concurrent no-op hide sends nothing (P1)', async () => {
    mocks.configured.mockReturnValue(true);
    const db = createFakeCloudDb({
      portfolio: [{ ...VISIBLE_PORTFOLIO }, { ...HIDDEN_PORTFOLIO }],
    });
    mocks.client.mockReturnValue(db.client);

    const responses = await Promise.all([
      portfolioVisibility.PUT(req('/api/admin/portfolio/port-vis/visibility', 'PUT', { hidden: true }), idCtx('port-vis')),
      portfolioVisibility.PUT(req('/api/admin/portfolio/port-vis/visibility', 'PUT', { hidden: true }), idCtx('port-vis')),
      portfolioVisibility.PUT(req('/api/admin/portfolio/port-hid/visibility', 'PUT', { hidden: true }), idCtx('port-hid')),
    ]);
    expect(responses.map((r) => r.status)).toEqual([200, 200, 200]);
    await flushScheduledIndexNow();
    // Hanya satu transisi nyata (port-vis); hide kedua dan hide port-hid adalah no-op.
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(submittedPayloads()[0].urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/portfolio/sma-n-5-surabaya',
    ]);
    expect(JSON.stringify(submittedPayloads())).not.toContain('tes-internal');
  });

  it.each([
    ['local', false],
    ['cloud', true],
  ])('%s homepage save adds /about only when the About studio photo or alt changes', async (_mode, cloud) => {
    if (cloud) {
      mocks.configured.mockReturnValue(true);
      const db = createFakeCloudDb({
        homepage_content: [{ id: 'default', content: structuredClone(INITIAL_HOMEPAGE_CONTENT) }],
      });
      mocks.client.mockReturnValue(db.client);
    }
    const put = (body: Record<string, unknown>) =>
      contentRoute.PUT(req('/api/admin/content/homepage', 'PUT', body), resourceCtx('homepage'));

    expect((await put({ hero_title: 'Judul Baru' })).status).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual(['https://yearbooksurabaya.com/']);

    resetIndexNowDedupeCache();
    expect(
      (await put({ about_image_url: '/uploads/studio-baru.webp', about_image_alt: 'Tim studio' })).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/about',
    ]);

    resetIndexNowDedupeCache();
    expect((await put({ about_image_alt: 'Tim studio Satukelas' })).status).toBe(200);
    await flushScheduledIndexNow();
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/about',
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('cloud legacy bulk PUT / DELETE never send a detail URL when RETURNING lacks is_hidden (R3)', async () => {
    mocks.configured.mockReturnValue(true);
    const db = createFakeCloudDb({
      portfolio: [{ ...VISIBLE_PORTFOLIO }, { ...HIDDEN_PORTFOLIO }],
    });
    const strip = (result: { data: unknown; error: unknown }) => ({
      ...result,
      data: Array.isArray(result.data)
        ? result.data.map((row) => {
            const { is_hidden: _hidden, ...rest } = row as Record<string, unknown>;
            void _hidden;
            return rest;
          })
        : result.data,
    });
    // RETURNING dari upsert/delete tidak memuat is_hidden; SELECT biasa tetap memuatnya.
    const client = {
      from: (table: string) => {
        const real = db.client.from(table) as Record<string, (...args: unknown[]) => unknown>;
        if (table !== 'portfolio') return real;
        return {
          ...real,
          upsert: (...args: unknown[]) => {
            const chain = real.upsert(...args) as { select: () => Promise<{ data: unknown; error: unknown }> };
            return { select: async () => strip(await chain.select()) };
          },
          delete: () => {
            const chain = real.delete() as { eq: (c: string, v: unknown) => unknown };
            const wrap = (inner: Record<string, unknown>): Record<string, unknown> => ({
              eq: (c: string, v: unknown) => wrap((inner.eq as (c: string, v: unknown) => Record<string, unknown>)(c, v)),
              select: async () => strip(await (inner.select as () => Promise<{ data: unknown; error: unknown }>)()),
            });
            return wrap(chain as Record<string, unknown>);
          },
        };
      },
    };
    mocks.client.mockReturnValue(client);

    // Bulk PUT: tab lama mengganti slug entri tersembunyi; status sebelum mutasi tidak boleh dipakai.
    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/portfolio', 'PUT', [
            VISIBLE_PORTFOLIO,
            { ...HIDDEN_PORTFOLIO, slug: 'tes-internal-baru' },
          ]),
          resourceCtx('portfolio'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(JSON.stringify(submittedPayloads())).not.toContain('/portfolio/');

    // DELETE legacy dengan RETURNING tanpa is_hidden: tanpa URL detail.
    resetIndexNowDedupeCache();
    expect(
      (
        await contentRoute.DELETE(
          req('/api/admin/content/portfolio', 'DELETE', { id: 'port-vis' }),
          resourceCtx('portfolio'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    expect(JSON.stringify(submittedPayloads())).not.toContain('/portfolio/');
  });

  it('cloud bulk PUT never sends the old slug: SELECT sees hidden, RETURNING public after concurrent unhide (R4)', async () => {
    mocks.configured.mockReturnValue(true);
    const db = createFakeCloudDb({
      portfolio: [{ ...VISIBLE_PORTFOLIO }, { ...HIDDEN_PORTFOLIO }],
    });
    // SELECT sebelum mutasi melihat port-vis masih tersembunyi (slug lama tidak pernah publik);
    // unhide konkuren terjadi sebelum upsert, sehingga RETURNING melaporkan is_hidden=false.
    const client = {
      from: (table: string) => {
        const real = db.client.from(table) as Record<string, (...args: unknown[]) => unknown>;
        if (table !== 'portfolio') return real;
        return {
          ...real,
          select: (...args: unknown[]) => {
            const chain = real.select(...args) as Record<string, (...a: unknown[]) => unknown>;
            return {
              ...chain,
              in: (...inArgs: unknown[]) => {
                const inner = chain.in(...inArgs) as PromiseLike<{ data: Record<string, unknown>[]; error: unknown }>;
                return {
                  then: (resolve: (v: unknown) => unknown, reject: (r: unknown) => unknown) =>
                    Promise.resolve(inner)
                      .then((res) => ({
                        ...res,
                        data: res.data.map((row) => (row.id === 'port-vis' ? { ...row, is_hidden: true } : row)),
                      }))
                      .then(resolve, reject),
                };
              },
            };
          },
        };
      },
    };
    mocks.client.mockReturnValue(client);

    expect(
      (
        await contentRoute.PUT(
          req('/api/admin/content/portfolio', 'PUT', [
            { ...VISIBLE_PORTFOLIO, slug: 'slug-baru-r4' },
            HIDDEN_PORTFOLIO,
          ]),
          resourceCtx('portfolio'),
        )
      ).status,
    ).toBe(200);
    await flushScheduledIndexNow();
    const sent = JSON.stringify(submittedPayloads());
    expect(sent).not.toContain('/portfolio/sma-n-5-surabaya');
    expect(sent).not.toContain('tes-internal');
    expect(submittedPayloads().at(-1)?.urlList).toEqual([
      'https://yearbooksurabaya.com/',
      'https://yearbooksurabaya.com/portfolio',
      'https://yearbooksurabaya.com/portfolio/slug-baru-r4',
    ]);
  });

  it.each(['local', 'cloud'])('page_seo save notifies only the changed public pages (%s)', async (mode) => {
    const db = createFakeCloudDb({
      articles: [],
      homepage_content: [{ id: 'default', content: structuredClone(INITIAL_HOMEPAGE_CONTENT) }],
    });
    localStore.articles = [];
    mocks.configured.mockReturnValue(mode === 'cloud');
    mocks.client.mockReturnValue(db.client);
    const save = async (body: Record<string, unknown>) => {
      const response = await contentRoute.PUT(
        req('/api/admin/content/page_seo', 'PUT', { ...INITIAL_PAGE_SEO, ...body }), resourceCtx('page_seo'));
      await flushScheduledIndexNow();
      return response.status;
    };

    expect(await save({ about: { seo_title: 'Tentang Baru' }, articles: { seo_title: 'Artikel Baru' } })).toBe(200);
    expect(submittedPayloads().map((p) => p.urlList)).toEqual([['https://yearbooksurabaya.com/about']]);

    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    // Simpan ulang tanpa perubahan, payload tidak valid, dan tanpa sesi: tidak ada notifikasi.
    expect(await save({ about: { seo_title: 'Tentang Baru' }, articles: { seo_title: 'Artikel Baru' } })).toBe(200);
    expect(await save({ about: { seo_canonical_url: 'https://evil.example/' } })).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    // Halaman yang baru di-noindex tetap diberitahukan agar mesin pencari merayapinya ulang.
    expect(await save({ about: { seo_no_index: true }, articles: { seo_title: 'Artikel Baru' } })).toBe(200);
    expect(submittedPayloads().map((p) => p.urlList)).toEqual([['https://yearbooksurabaya.com/about']]);

    fetchMock.mockClear();
    resetIndexNowDedupeCache();
    mocks.identity.mockResolvedValue(null);
    expect(await save({ about: { seo_title: 'Penyusup' } })).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('page_seo: a failed cloud write sends nothing', async () => {
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue({ from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { content: {} }, error: null }) }) }),
      upsert: () => ({ select: async () => ({ data: [], error: { message: 'db down' } }) }),
    }) });
    const body = { ...INITIAL_PAGE_SEO, about: { seo_title: 'B' } };
    expect((await contentRoute.PUT(req('/api/admin/content/page_seo', 'PUT', body), resourceCtx('page_seo'))).status).toBe(502);
    await flushScheduledIndexNow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  describe('other triggers respect page_seo on static pages', () => {
    const ORIGIN = 'https://yearbooksurabaya.com';
    const NOINDEX = { seo_no_index: true };
    const ALL_NOINDEX = Object.fromEntries(Object.keys(INITIAL_PAGE_SEO).map((key) => [key, NOINDEX]));
    const triggers: Array<[string, string[], () => Promise<Response>]> = [
      ['portfolio visibility', ['/', `/portfolio/${HIDDEN_PORTFOLIO.slug}`], () =>
        portfolioVisibility.PUT(req('/x', 'PUT', { hidden: false }), idCtx(HIDDEN_PORTFOLIO.id))],
      ['service edit', ['/', `/services/${SEED_SERVICES[0].slug}`], () =>
        servicesSingle.PATCH(req('/x', 'PATCH', { title: 'Judul Layanan Baru' }), idCtx(SEED_SERVICES[0].id))],
      ['homepage about image', ['/'], () =>
        contentRoute.PUT(req('/x', 'PUT', { about_image_url: '/uploads/a.jpg', about_image_alt: 'Kru' }), resourceCtx('homepage'))],
      ['portfolio_categories', [], () =>
        contentRoute.PUT(req('/x', 'PUT', [{ id: 'baru', label: 'Baru' }]), resourceCtx('portfolio_categories'))],
      ['settings', ['/'], () => settingsRoute.PUT(req('/x', 'PUT', { ...INITIAL_SETTINGS, site_name: 'Nama Baru' }))],
      ['article delete', [`/articles/${PUBLISHED_ARTICLE.slug}`], () =>
        articlesSingle.DELETE(req('/x', 'DELETE'), idCtx(PUBLISHED_ARTICLE.id))],
    ];
    const sentPaths = () => submittedPayloads().flatMap((p) => p.urlList).map((url) => url.slice(ORIGIN.length)).sort();

    function useStore(cloud: boolean, pageSeo: unknown) {
      const keep = { ...PUBLISHED_ARTICLE, id: 'art-lain', slug: 'artikel-lain' };
      (localStore.articles as unknown[]).push(keep);
      if (pageSeo !== undefined) localStore.page_seo = pageSeo;
      const db = createFakeCloudDb({
        articles: [{ ...PUBLISHED_ARTICLE }, { ...keep }],
        portfolio: [{ ...VISIBLE_PORTFOLIO }, { ...HIDDEN_PORTFOLIO }],
        services: SEED_SERVICES.map((s) => ({ ...s })),
        settings: [{ id: 'default', ...INITIAL_SETTINGS }],
        homepage_content: [{ id: 'default', content: { ...structuredClone(INITIAL_HOMEPAGE_CONTENT), page_seo: pageSeo } }],
      });
      mocks.configured.mockReturnValue(cloud);
      mocks.client.mockReturnValue(db.client);
    }

    for (const cloud of [false, true]) {
      it.each(triggers)(`skips noindex static pages: %s (cloud=${cloud})`, async (_name, expected, run) => {
        useStore(cloud, ALL_NOINDEX);
        expect((await run()).ok).toBe(true);
        await flushScheduledIndexNow();
        expect(sentPaths()).toEqual([...expected].sort());
      });

      it.each(triggers)(`sends no static page and still saves when page_seo is unreadable: %s (cloud=${cloud})`, async (_name, expected, run) => {
        useStore(cloud, 'rusak');
        expect((await run()).ok).toBe(true);
        await flushScheduledIndexNow();
        expect(sentPaths()).toEqual([...expected].sort());
      });
    }

    it('still sends indexable static pages and drops only the noindex one', async () => {
      useStore(false, { ...INITIAL_PAGE_SEO, contact: NOINDEX });
      await triggers[1][2]();
      await flushScheduledIndexNow();
      expect(sentPaths()).toEqual(['/', '/services', `/services/${SEED_SERVICES[0].slug}`].sort());
    });
  });
});
