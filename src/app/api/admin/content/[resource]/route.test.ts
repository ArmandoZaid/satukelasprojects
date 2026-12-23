import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, PUT } from './route';
import * as route from './route';
import * as catalog from '../../catalog/[resource]/route';
import { CONCEPT_ITEMS } from '@/components/home/impact-concept-data';
import { INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO } from '@/lib/data/mock-data';
import { patchAdminPortfolio, setAdminPortfolioVisibility } from '@/lib/portfolio-admin';
import type { PortfolioItem } from '@/types';
import { INITIAL_PAGE_SEO, PRODUCTION_CANONICAL_ORIGIN } from '@/lib/page-seo';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(), configured: vi.fn(), client: vi.fn(),
  readLocal: vi.fn(), writeLocal: vi.fn(), from: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.client,
}));
vi.mock('@/lib/local-content-store', () => ({
  readLocalContent: mocks.readLocal, writeLocalContent: mocks.writeLocal,
}));

const categories = [{ id: 'custom', label: 'Custom', is_default: false }];
const items = [INITIAL_PORTFOLIO[0]];
const context = (resource: string) => ({ params: Promise.resolve({ resource }) });
const request = (resource: string, method = 'GET', data?: unknown) => new NextRequest(
  `http://localhost/api/admin/content/${resource}`,
  { method, ...(data === undefined ? {} : { body: JSON.stringify(data) }) },
);

describe('admin portfolio content API', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.writeLocal.mockResolvedValue(undefined);
    mocks.readLocal.mockResolvedValue(items);
  });

  it.each(['portfolio', 'portfolio_categories'])('returns 502 when %s cloud writes throw', async (resource) => {
    mocks.from.mockImplementation(() => { throw new Error('network failed'); });
    const response = await PUT(request(resource, 'PUT', resource === 'portfolio' ? items : categories), context(resource));
    expect(response.status).toBe(502);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each(['portfolio', 'portfolio_categories'])('rejects malformed %s JSON before constructing a storage client', async (resource) => {
    const malformed = new NextRequest(`http://localhost/api/admin/content/${resource}`, { method: 'PUT', body: '{' });
    const response = await PUT(malformed, context(resource));
    expect(response.status).toBe(400);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each(['portfolio', 'portfolio_categories'])('uses local JSON for valid %s writes in local mode', async (resource) => {
    mocks.configured.mockReturnValue(false);
    const data = resource === 'portfolio' ? items : categories;
    const response = await PUT(request(resource, 'PUT', data), context(resource));
    expect(response.status).toBe(200);
    expect(mocks.writeLocal).toHaveBeenCalledExactlyOnceWith(resource, data);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('initializes missing cloud homepage content with application defaults', async () => {
    const upsert = vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null }) });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }) }) }),
      upsert,
    });
    const response = await PUT(request('portfolio_categories', 'PUT', categories), context('portfolio_categories'));
    expect(response.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ content: { ...INITIAL_HOMEPAGE_CONTENT, portfolio_categories: categories } }));
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each(['portfolio', 'portfolio_categories'])('fails closed when the %s service client is unavailable', async (resource) => {
    mocks.client.mockReturnValue(null);
    const response = await PUT(request(resource, 'PUT', resource === 'portfolio' ? items : categories), context(resource));
    expect(response.status).toBe(503);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each([
    { data: null, error: { message: 'permission denied' } },
    { data: [], error: null },
    { data: [{ id: 'unexpected' }], error: null },
  ])('rejects unverified cloud portfolio saves (%j)', async (result) => {
    mocks.from.mockReturnValue({ upsert: vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue(result) }) });
    const response = await PUT(request('portfolio', 'PUT', items), context('portfolio'));
    expect(response.status).toBe(502);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('rejects failed category cloud writes without local fallback', async () => {
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: { content: { hero_title: 'Keep' } }, error: null }) }) }),
      upsert: vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [], error: { message: 'write failed' } }) }),
    });
    const response = await PUT(request('portfolio_categories', 'PUT', categories), context('portfolio_categories'));
    expect(response.status).toBe(502);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each([
    { data: [], error: null },
    { data: null, error: { message: 'delete failed' } },
  ])('rejects unverified cloud deletion (%j)', async (result) => {
    mocks.from.mockReturnValue({ delete: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue(result) }) }) });
    const response = await route.DELETE(request('portfolio', 'DELETE', { id: items[0].id }), context('portfolio'));
    expect(response.status).toBe(502);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('authenticates deletion before parsing JSON or accessing storage', async () => {
    mocks.identity.mockResolvedValue(null);
    const response = await route.DELETE(new NextRequest('http://localhost/api/admin/content/portfolio', { method: 'DELETE', body: '{' }), context('portfolio'));
    expect(response.status).toBe(401);
    expect(mocks.configured).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('merges homepage edits while preserving the independent category catalog and unknown keys', async () => {
    const existing = { hero_title: 'Old', partners: [{ id: 'old', name: 'Old partner' }], portfolio_categories: categories, extension: 'Keep' };
    const upsert = vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null }) });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: { content: existing }, error: null }) }) }), upsert,
    });
    const response = await PUT(request('homepage', 'PUT', { hero_title: 'New', partners: [], portfolio_categories: [] }), context('homepage'));
    expect(response.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ content: { ...existing, hero_title: 'New', partners: [] } }));
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each([false, true])('preserves category CRUD and rewritten concept labels after a stale homepage save (cloud=%s)', async (cloud) => {
    mocks.configured.mockReturnValue(cloud);
    let stored: Record<string, unknown> = {
      hero_title: 'Old', portfolio_categories: categories,
      concept_categories: [{ id: 'custom', label: 'Before', is_default: false }],
      concepts: [{ ...CONCEPT_ITEMS[0], category: 'custom', categoryLabel: 'Before' }],
      extension: { enabled: true },
    };
    const stale = structuredClone(stored);
    mocks.readLocal.mockImplementation(async () => structuredClone(stored));
    mocks.writeLocal.mockImplementation(async (_resource, value) => { stored = structuredClone(value); });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockImplementation(async () => ({ data: { content: structuredClone(stored) }, error: null })),
      }) }),
      upsert: vi.fn().mockImplementation(({ content }) => {
        stored = structuredClone(content);
        return { select: vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null }) };
      }),
    });
    const mutate = async (method: 'POST' | 'PUT' | 'DELETE', data: unknown) => {
      const response = await catalog[method](request('concept_categories', method, data), context('concept_categories'));
      expect(response.status).toBe(method === 'POST' ? 201 : 200);
    };
    await mutate('PUT', { id: 'custom', label: 'After' });
    await mutate('POST', { id: 'new-category', label: 'New category' });
    await mutate('POST', { id: 'removed', label: 'Remove me' });
    await mutate('DELETE', { id: 'removed' });
    const authoritative = structuredClone(stored);
    const response = await PUT(request('homepage', 'PUT', { ...stale, hero_title: 'New', portfolio_categories: [] }), context('homepage'));
    expect(response.status).toBe(200);
    expect(stored).toEqual({ ...authoritative, hero_title: 'New' });
    expect(stored.concept_categories).toEqual([
      { id: 'custom', label: 'After', is_default: false },
      { id: 'new-category', label: 'New category', is_default: false },
    ]);
    expect(stored.concepts).toEqual([{ ...CONCEPT_ITEMS[0], category: 'custom', categoryLabel: 'After' }]);
    if (cloud) expect(mocks.writeLocal).not.toHaveBeenCalled();
    else expect(mocks.client).not.toHaveBeenCalled();
  });

  it.each([null, 'invalid', [{ id: 'a', name: '' }], [{ id: 'a', name: 'Mitra', website_url: 'javascript:alert(1)' }]])('rejects invalid partner lists without partial writes: %j', async (partners) => {
    mocks.configured.mockReturnValue(false);
    const response = await PUT(request('homepage', 'PUT', { partners }), context('homepage'));
    expect(response.status).toBe(400);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('authenticates homepage mutations before reading any storage', async () => {
    mocks.identity.mockResolvedValue(null);
    expect((await PUT(request('homepage', 'PUT', { partners: [] }), context('homepage'))).status).toBe(401);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('retains the cloud conflict for unrelated CMS resources', async () => {
    const response = await PUT(request('logos', 'PUT', []), context('logos'));
    expect(response.status).toBe(409);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('merges categories into existing cloud homepage content without replacing other keys', async () => {
    const existing = { hero_title: 'Live title', custom_extension: { enabled: true }, portfolio_categories: [] };
    const maybeSingle = vi.fn().mockResolvedValue({ data: { content: existing }, error: null });
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null });
    const upsert = vi.fn().mockReturnValue({ select });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle }) }), upsert,
    });
    const response = await PUT(request('portfolio_categories', 'PUT', categories), context('portfolio_categories'));
    expect(response.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({
      id: 'default', content: { ...existing, portfolio_categories: categories },
    }));
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('does not overwrite homepage content when its cloud read fails', async () => {
    const upsert = vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null }) });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: { message: 'read failed' } }),
      }) }), upsert,
    });
    const response = await PUT(request('portfolio_categories', 'PUT', categories), context('portfolio_categories'));
    expect(response.status).toBe(502);
    expect(upsert).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each(['portfolio', 'portfolio_categories'])('returns 502 rather than local data when %s cloud reads throw', async (resource) => {
    mocks.from.mockImplementation(() => { throw new Error('network failed'); });
    const response = await GET(request(resource), context(resource));
    expect(response.status).toBe(502);
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it('reads cloud categories without consulting local JSON', async () => {
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({
      maybeSingle: vi.fn().mockResolvedValue({ data: { content: { portfolio_categories: categories } }, error: null }),
    }) }) });
    const response = await GET(request('portfolio_categories'), context('portfolio_categories'));
    expect(await response.json()).toEqual(categories);
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it('upserts portfolio rows with the server service client without ever writing is_hidden', async () => {
    const upsert = vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: items.map(({ id }) => ({ id })), error: null }) });
    mocks.from.mockReturnValue({ upsert });
    const response = await PUT(request('portfolio', 'PUT', items), context('portfolio'));
    expect(response.status).toBe(200);
    expect(mocks.from).toHaveBeenCalledWith('portfolio');
    expect(upsert).toHaveBeenCalledWith(items.map((item) => {
      const { is_hidden: _hidden, ...rest } = item;
      void _hidden;
      return rest;
    }));
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('legacy cloud snapshot never sends is_hidden, so stale tabs cannot unhide (or hide) rows', async () => {
    const rows = [INITIAL_PORTFOLIO[0], { ...INITIAL_PORTFOLIO[1], is_hidden: true }, { ...INITIAL_PORTFOLIO[2], is_hidden: false }];
    const upsert = vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: rows.map(({ id }) => ({ id })), error: null }) });
    mocks.from.mockReturnValue({ upsert });
    const response = await PUT(request('portfolio', 'PUT', rows), context('portfolio'));
    expect(response.status).toBe(200);
    for (const row of upsert.mock.calls[0][0]) expect(row).not.toHaveProperty('is_hidden');
  });

  it('legacy local snapshot keeps stored is_hidden and rows missing from a stale snapshot', async () => {
    mocks.configured.mockReturnValue(false);
    const [a, b, c] = INITIAL_PORTFOLIO;
    mocks.readLocal.mockResolvedValue([{ ...a, is_hidden: true }, b, { ...c, is_hidden: true }]);
    // Tab lama mengirim snapshot tanpa `is_hidden` (dan tanpa baris c yang dibuat tab lain).
    const stale = [{ ...a, title: 'Edit dari tab lama' }, { ...b, is_hidden: true }];
    expect((await PUT(request('portfolio', 'PUT', stale), context('portfolio'))).status).toBe(200);
    expect(mocks.writeLocal).toHaveBeenCalledExactlyOnceWith('portfolio', [
      { ...a, title: 'Edit dari tab lama', is_hidden: true },
      b,
      { ...c, is_hidden: true },
    ]);
  });

  it.each([
    ['GET', () => GET(request('portfolio'), context('portfolio'))],
    ['PUT', () => PUT(request('portfolio', 'PUT', items), context('portfolio'))],
    ['DELETE', () => route.DELETE(request('portfolio', 'DELETE', { id: items[0].id }), context('portfolio'))],
  ])('marks legacy %s portfolio responses private/no-store on success and error', async (_method, call) => {
    mocks.configured.mockReturnValue(false);
    expect((await call()).headers.get('Cache-Control')).toBe('private, no-store');
    mocks.identity.mockResolvedValue(null);
    const denied = await call();
    expect(denied.status).toBe(401);
    expect(denied.headers.get('Cache-Control')).toBe('private, no-store');
  });

  it('reports revalidation honestly on legacy portfolio saves', async () => {
    mocks.revalidatePath.mockImplementation(() => { throw new Error('no store'); });
    mocks.configured.mockReturnValue(false);
    const body = await (await PUT(request('portfolio', 'PUT', items), context('portfolio'))).json();
    // Di luar runtime Next revalidatePath gagal: respons wajib mengakuinya.
    expect(body).toMatchObject({ ok: true, revalidated: false, revalidationFailed: true });
    expect(typeof body.warning).toBe('string');
  });

  it('returns hidden rows to admins so they can still be edited', async () => {
    const rows = [INITIAL_PORTFOLIO[0], { ...INITIAL_PORTFOLIO[1], is_hidden: true }];
    const order = vi.fn().mockResolvedValue({ data: rows, error: null });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });
    const response = await GET(request('portfolio'), context('portfolio'));
    expect(await response.json()).toEqual(rows);
    expect(select).toHaveBeenCalledWith('*');
  });

  it('refuses hide/restore writes without an admin session', async () => {
    mocks.identity.mockResolvedValue(null);
    const response = await PUT(request('portfolio', 'PUT', [{ ...INITIAL_PORTFOLIO[0], is_hidden: true }]), context('portfolio'));
    expect(response.status).toBe(401);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each([
    ['portfolio', [null]], ['portfolio', [{ id: 'only-id' }]],
    ['portfolio', [{ ...items[0], year: '2026' }]],
    ['portfolio', [{ ...items[0], gallery_images: [1] }]],
    ['portfolio', [items[0], items[0]]],
    ['portfolio', [{ ...items[0], is_hidden: 'yes' }]],
    ['portfolio', [{ ...items[0], is_hidden: null }]],
    ['portfolio_categories', [null]], ['portfolio_categories', [{ id: '', label: 'Empty' }]],
    ['portfolio_categories', [{ id: 'x', label: ' ' }]],
    ['portfolio_categories', [{ id: 'x', label: 'Valid', is_default: 'yes' }]],
    ['portfolio_categories', [categories[0], categories[0]]],
  ])('rejects malformed %s rows before storage access (%j)', async (resource, data) => {
    mocks.configured.mockReturnValue(false);
    const response = await PUT(request(resource as string, 'PUT', data), context(resource as string));
    expect(response.status).toBe(400);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('returns 502 without local deletion when the cloud delete throws', async () => {
    mocks.from.mockImplementation(() => { throw new Error('network failed'); });
    const response = await route.DELETE(request('portfolio', 'DELETE', { id: items[0].id }), context('portfolio'));
    expect(response.status).toBe(502);
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('deletes only the requested portfolio row using the server service client', async () => {
    expect(route).toHaveProperty('DELETE');
    const select = vi.fn().mockResolvedValue({ data: [{ id: items[0].id }], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    const remove = vi.fn().mockReturnValue({ eq });
    mocks.from.mockReturnValue({ delete: remove });
    const response = await route.DELETE(request('portfolio', 'DELETE', { id: items[0].id }), context('portfolio'));
    expect(response.status).toBe(200);
    expect(eq).toHaveBeenCalledWith('id', items[0].id);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each([undefined, null, [], {}, { id: '' }, { id: 1 }])('rejects malformed delete payload %j', async (data) => {
    const response = await route.DELETE(request('portfolio', 'DELETE', data), context('portfolio'));
    expect(response.status).toBe(400);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('does not offer category deletion through the portfolio delete handler', async () => {
    const response = await route.DELETE(request('portfolio_categories', 'DELETE', { id: 'custom' }), context('portfolio_categories'));
    expect(response.status).toBe(405);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('deletes local portfolio from JSON without constructing a cloud client', async () => {
    mocks.configured.mockReturnValue(false);
    mocks.readLocal.mockResolvedValue(items);
    const response = await route.DELETE(request('portfolio', 'DELETE', { id: items[0].id }), context('portfolio'));
    expect(response.status).toBe(200);
    expect(mocks.writeLocal).toHaveBeenCalledWith('portfolio', []);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('reads cloud portfolio rows instead of homepage categories', async () => {
    const order = vi.fn().mockResolvedValue({ data: items, error: null });
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ order }) });
    const response = await GET(request('portfolio'), context('portfolio'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(items);
    expect(mocks.from).toHaveBeenCalledWith('portfolio');
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it.each(['portfolio', 'portfolio_categories'])('authenticates %s before inspecting cloud storage', async (resource) => {
    mocks.identity.mockResolvedValue(null);
    const get = await GET(request(resource), context(resource));
    const put = await PUT(request(resource, 'PUT', []), context(resource));
    expect([get.status, put.status]).toEqual([401, 401]);
    expect(mocks.configured).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each(['services', 'settings', 'articles'])('rejects %s resource with 404 in both cloud and local mode', async (resource) => {
    for (const cloud of [true, false]) {
      mocks.configured.mockReturnValue(cloud);
      const get = await GET(request(resource), context(resource));
      const put = await PUT(
        request(resource, 'PUT', resource === 'settings' ? { tagline: 'X' } : []),
        context(resource),
      );
      const del = await route.DELETE(request(resource, 'DELETE', { id: 'item-1' }), context(resource));
      expect([get.status, put.status, del.status]).toEqual([404, 404, 404]);
    }
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });
  describe('legacy local PUT/DELETE share the per-ID portfolio mutation queue', () => {
    let stored: PortfolioItem[];
    const [a, b] = INITIAL_PORTFOLIO;
    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    beforeEach(() => {
      mocks.configured.mockReturnValue(false);
      stored = [{ ...a }, { ...b }];
      // Baca lambat + snapshot saat baca: tanpa antrean bersama, dua mutasi saling menimpa.
      mocks.readLocal.mockImplementation(async () => {
        const snapshot = structuredClone(stored);
        await delay(15);
        return snapshot;
      });
      mocks.writeLocal.mockImplementation(async (_resource, value) => { stored = structuredClone(value); });
    });

    const legacyPut = (rows: unknown) => PUT(request('portfolio', 'PUT', rows), context('portfolio'));
    const legacyDelete = (id: string) => route.DELETE(request('portfolio', 'DELETE', { id }), context('portfolio'));

    it.each(['hide-first', 'put-first'])('legacy PUT concurrent with per-ID hide keeps both changes (%s)', async (order) => {
      const staleSnapshot = [{ ...a, title: 'Edit tab lama', is_hidden: false }, { ...b }];
      const [first, second] = order === 'hide-first'
        ? [() => setAdminPortfolioVisibility(a.id, { hidden: true }), () => legacyPut(staleSnapshot)]
        : [() => legacyPut(staleSnapshot), () => setAdminPortfolioVisibility(a.id, { hidden: true })];
      const p1 = first();
      await delay(1);
      await Promise.all([p1, second()]);
      expect(stored.find((row) => row.id === a.id)).toMatchObject({ title: 'Edit tab lama', is_hidden: true });
      expect(stored).toHaveLength(2);
    });

    it.each(['delete-first', 'hide-first'])('legacy DELETE concurrent with per-ID hide never resurrects the row (%s)', async (order) => {
      const [first, second] = order === 'delete-first'
        ? [() => legacyDelete(a.id), () => setAdminPortfolioVisibility(b.id, { hidden: true })]
        : [() => setAdminPortfolioVisibility(b.id, { hidden: true }), () => legacyDelete(a.id)];
      const p1 = first();
      await delay(1);
      await Promise.all([p1, second()]);
      expect(stored.map((row) => row.id)).toEqual([b.id]);
      expect(stored[0].is_hidden).toBe(true);
    });

    it.each(['delete-first', 'edit-first'])('legacy DELETE concurrent with per-ID edit keeps the edit and the deletion (%s)', async (order) => {
      const [first, second] = order === 'delete-first'
        ? [() => legacyDelete(a.id), () => patchAdminPortfolio(b.id, { title: 'Edit per-ID' })]
        : [() => patchAdminPortfolio(b.id, { title: 'Edit per-ID' }), () => legacyDelete(a.id)];
      const p1 = first();
      await delay(1);
      await Promise.all([p1, second()]);
      expect(stored).toEqual([{ ...b, title: 'Edit per-ID' }]);
    });

    it('normal legacy PUT merges the snapshot and keeps the stored hidden flag', async () => {
      stored = [{ ...a, is_hidden: true }, { ...b }];
      const response = await legacyPut([{ ...a, title: 'Baru', is_hidden: false }, { ...b }]);
      expect(response.status).toBe(200);
      expect(stored).toEqual([{ ...a, title: 'Baru', is_hidden: true }, { ...b }]);
    });

    it('normal legacy DELETE removes only the requested row', async () => {
      const response = await legacyDelete(a.id);
      expect(response.status).toBe(200);
      expect(stored).toEqual([{ ...b }]);
      expect(mocks.client).not.toHaveBeenCalled();
    });

    it('legacy DELETE of an unknown id returns 404 without writing', async () => {
      const response = await legacyDelete('missing-id');
      expect(response.status).toBe(404);
      expect(mocks.writeLocal).not.toHaveBeenCalled();
    });
  });
});

describe('admin page_seo content API', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
    mocks.configured.mockReturnValue(false);
    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.readLocal.mockResolvedValue(INITIAL_PAGE_SEO);
    mocks.writeLocal.mockResolvedValue(undefined);
  });

  it('rejects unauthenticated GET and PUT with 401 and private no-store headers before touching storage', async () => {
    mocks.identity.mockResolvedValue(null);
    const get = await GET(request('page_seo'), context('page_seo'));
    const put = await PUT(request('page_seo', 'PUT', { about: { seo_title: 'Test' } }), context('page_seo'));
    expect([get.status, put.status]).toEqual([401, 401]);
    expect(get.headers.get('cache-control')).toBe('private, no-store');
    expect(put.headers.get('cache-control')).toBe('private, no-store');
    expect(mocks.configured).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('reads and writes page_seo locally with private no-store headers and triggers revalidation on save', async () => {
    const payload = {
      ...INITIAL_PAGE_SEO,
      about: {
        seo_title: 'Tentang Satukelas Custom',
        seo_description: 'Deskripsi custom halaman tentang.',
        seo_keywords: 'satukelas, surabaya',
        seo_canonical_url: '/about',
        seo_image: '/uploads/about.jpg',
        seo_no_index: true,
      },
    };
    const put = await PUT(request('page_seo', 'PUT', payload), context('page_seo'));
    expect(put.status).toBe(200);
    expect(put.headers.get('cache-control')).toBe('private, no-store');
    expect(mocks.writeLocal).toHaveBeenCalledWith(
      'page_seo',
      expect.objectContaining({
        about: {
          seo_title: 'Tentang Satukelas Custom',
          seo_description: 'Deskripsi custom halaman tentang.',
          seo_keywords: 'satukelas, surabaya',
          seo_canonical_url: `${PRODUCTION_CANONICAL_ORIGIN}/about`,
          seo_image: '/uploads/about.jpg',
          seo_no_index: true,
        },
        contact: INITIAL_PAGE_SEO.contact,
      }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledExactlyOnceWith('/', 'layout');

    mocks.readLocal.mockResolvedValueOnce({ about: payload.about });
    const get = await GET(request('page_seo'), context('page_seo'));
    expect(get.status).toBe(200);
    expect(get.headers.get('cache-control')).toBe('private, no-store');
    const json = await get.json();
    expect(json.about.seo_canonical_url).toBe(`${PRODUCTION_CANONICAL_ORIGIN}/about`);
    expect(json.about.seo_no_index).toBe(true);
  });

  it('reads and merges page_seo into homepage_content in cloud mode and preserves it on stale homepage saves', async () => {
    mocks.configured.mockReturnValue(true);
    const original = {
      ...structuredClone(INITIAL_HOMEPAGE_CONTENT),
      hero_title: 'Live',
      custom_flag: true,
      partners: [{ id: 'p', name: 'Mitra' }],
      concepts: [{ id: 'c' }],
      concept_categories: [{ id: 'k', label: 'K' }],
      portfolio_categories: categories,
      about_image_url: '/uploads/a.jpg',
      about_image_alt: 'Kru',
    };
    let stored: Record<string, unknown> = structuredClone(original);
    const upsert = vi.fn().mockImplementation(({ content }) => {
      stored = structuredClone(content);
      return { select: vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null }) };
    });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockImplementation(async () => ({ data: { content: structuredClone(stored) }, error: null })),
        }),
      }),
      upsert,
    });

    const putSeo = await PUT(
      request('page_seo', 'PUT', { ...INITIAL_PAGE_SEO, contact: { seo_title: 'Kontak Baru', seo_no_index: true } }),
      context('page_seo'),
    );
    expect(putSeo.status).toBe(200);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledExactlyOnceWith('/', 'layout');
    const { page_seo: savedSeo, ...otherFields } = stored;
    expect(savedSeo).toBeDefined();
    expect(otherFields).toEqual(original);
    expect((stored.page_seo as Record<string, unknown>).contact).toMatchObject({
      seo_title: 'Kontak Baru',
      seo_no_index: true,
    });

    // Stale homepage edit containing empty page_seo must NOT clobber saved page_seo
    const putHome = await PUT(
      request('homepage', 'PUT', { hero_title: 'Updated Hero', page_seo: {} }),
      context('homepage'),
    );
    expect(putHome.status).toBe(200);
    expect(stored.hero_title).toBe('Updated Hero');
    expect((stored.page_seo as Record<string, unknown>).contact).toMatchObject({
      seo_title: 'Kontak Baru',
      seo_no_index: true,
    });

    const getSeo = await GET(request('page_seo'), context('page_seo'));
    expect(getSeo.status).toBe(200);
    const readData = await getSeo.json();
    expect(readData.contact.seo_title).toBe('Kontak Baru');
    expect(readData.contact.seo_no_index).toBe(true);
  });

  it.each([
    ['foreign canonical host', { about: { seo_canonical_url: 'https://evil.example/about' } }],
    ['non-https canonical', { about: { seo_canonical_url: 'http://yearbooksurabaya.com/about' } }],
    ['private path canonical', { about: { seo_canonical_url: '/admin/seo' } }],
    ['arbitrary OG image host', { about: { seo_image: 'https://evil.example/og.png' } }],
    ['over-limit title', { about: { seo_title: 'x'.repeat(71) } }],
    ['over-limit description', { about: { seo_description: 'y'.repeat(171) } }],
    ['non-boolean noindex', { about: { seo_no_index: 'true' } }],
    ['unknown page key', { robots: { seo_title: 'Nope' } }],
    ['unknown field key', { about: { robots_txt: 'Disallow: /' } }],
    ['array payload', []],
  ])('rejects invalid page_seo (%s) with 400 without writing or revalidating', async (_label, payload) => {
    const body = Array.isArray(payload) ? payload : { ...INITIAL_PAGE_SEO, ...payload };
    const res = await PUT(request('page_seo', 'PUT', body), context('page_seo'));
    expect(res.status).toBe(400);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it.each([false, true])('rejects a partial page_seo payload with 400 without writing (cloud=%s)', async (cloud) => {
    mocks.configured.mockReturnValue(cloud);
    for (const body of [{}, { about: { seo_title: 'Hanya satu' } }]) {
      const res = await PUT(request('page_seo', 'PUT', body), context('page_seo'));
      expect(res.status).toBe(400);
    }
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('fails closed in cloud mode without revalidating when write fails', async () => {
    mocks.configured.mockReturnValue(true);
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({ data: { content: {} }, error: null }),
        }),
      }),
      upsert: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: [], error: { message: 'db down' } }),
      }),
    });
    const res = await PUT(request('page_seo', 'PUT', { ...INITIAL_PAGE_SEO, about: { seo_title: 'OK' } }), context('page_seo'));
    expect(res.status).toBe(502);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
