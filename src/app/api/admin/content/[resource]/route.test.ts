import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, PUT } from './route';
import * as route from './route';
import * as catalog from '../../catalog/[resource]/route';
import { CONCEPT_ITEMS } from '@/components/home/impact-concept-data';
import { INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO } from '@/lib/data/mock-data';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(), configured: vi.fn(), client: vi.fn(),
  readLocal: vi.fn(), writeLocal: vi.fn(), from: vi.fn(),
}));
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

  it('upserts portfolio rows with the server service client', async () => {
    const upsert = vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: items.map(({ id }) => ({ id })), error: null }) });
    mocks.from.mockReturnValue({ upsert });
    const response = await PUT(request('portfolio', 'PUT', items), context('portfolio'));
    expect(response.status).toBe(200);
    expect(mocks.from).toHaveBeenCalledWith('portfolio');
    expect(upsert).toHaveBeenCalledWith(items);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each([
    ['portfolio', [null]], ['portfolio', [{ id: 'only-id' }]],
    ['portfolio', [{ ...items[0], year: '2026' }]],
    ['portfolio', [{ ...items[0], gallery_images: [1] }]],
    ['portfolio', [items[0], items[0]]],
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
});
