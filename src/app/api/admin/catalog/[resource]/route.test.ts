import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from './route';
import * as route from './route';
const mocks = vi.hoisted(() => ({ identity: vi.fn(), configured: vi.fn(), read: vi.fn(), write: vi.fn(), client: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/local-content-store', () => ({ readLocalContent: mocks.read, writeLocalContent: mocks.write }));
vi.mock('@/lib/supabase/server', () => ({ isServerSupabaseConfigured: mocks.configured, createAdminServiceClient: mocks.client }));
const context = (resource: string) => ({ params: Promise.resolve({ resource }) });
const request = (resource = 'partners', method = 'GET', body?: unknown) => new NextRequest(`http://localhost/api/admin/catalog/${resource}`, {
  method, ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
function cloud(content: unknown) {
  const readResult = vi.fn().mockResolvedValue({ data: { content }, error: null });
  const writeResult = vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null });
  const eq = vi.fn().mockReturnValue({ maybeSingle: readResult });
  const select = vi.fn().mockReturnValue({ eq });
  const upsert = vi.fn().mockReturnValue({ select: writeResult });
  const from = vi.fn().mockReturnValue({ select, upsert });
  mocks.configured.mockReturnValue(true);
  mocks.client.mockReturnValue({ from });
  return { from, select, eq, readResult, upsert, writeResult };
}
const partner = { id: 'one', name: 'Dummy Mitra', description: '', logo_url: '', website_url: '' };
const concept = {
  id: 'c-one', title: 'Dummy Editorial', category: 'editorial', categoryLabel: 'Editorial Studio',
  tagline: 'Tagline', description: 'Deskripsi dummy', photos: [{ url: '/images/dummy.svg', caption: 'Mood' }],
  colorPalette: [{ hex: '#FD5392', name: 'Pink' }], wardrobeGuide: 'Blazer', location: 'Studio', badgeText: 'Dummy'
};
beforeEach(() => {
  vi.resetAllMocks();
  mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
  mocks.configured.mockReturnValue(false);
  mocks.read.mockResolvedValue({ partners: [partner], extension: 'Keep' });
});
describe('authenticated catalog API', () => {
  it.each(['GET', 'POST', 'PUT', 'DELETE'] as const)('fails closed for unauthenticated %s before storage', async (method) => {
    mocks.identity.mockResolvedValue(null);
    mocks.configured.mockReturnValue(true);
    expect((await route[method](request('concept_categories', method, method === 'GET' ? undefined : { id: 'custom', label: 'Custom' }), context('concept_categories'))).status).toBe(401);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('fails closed when the identity provider throws', async () => {
    mocks.identity.mockRejectedValue(new Error('auth unavailable'));
    expect((await route.POST(request('concept_categories', 'POST', { id: 'custom', label: 'Custom' }), context('concept_categories'))).status).toBe(503);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each(['GET', 'POST', 'PUT', 'DELETE'] as const)('rejects unknown resources for %s', async (method) => {
    expect((await route[method](request('unknown', method), context('unknown'))).status).toBe(404);
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each(['POST', 'PUT', 'DELETE'] as const)('rejects malformed JSON in %s before storage', async (method) => {
    const req = new NextRequest('http://localhost/api/admin/catalog/concept_categories', { method, body: '{bad' });
    expect((await route[method](req, context('concept_categories'))).status).toBe(400);
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each([
    null, [], {}, { id: 'all', label: 'Reserved' }, { id: 'BadSlug', label: 'Invalid' },
    { id: 'a'.repeat(81), label: 'Long ID' }, { id: 'custom', label: 'a'.repeat(81) },
    { id: 'custom', label: '' }, { id: 'custom', label: 'Custom', description: 'a'.repeat(501) },
    { id: 'custom', label: 'Custom', description: null }, { id: 'custom', label: 'Custom', is_default: 'true' },
  ])('rejects invalid category payloads without partial writes: %j', async (input) => {
    for (const method of ['POST', 'PUT'] as const) {
      expect((await route[method](request('concept_categories', method, input), context('concept_categories'))).status).toBe(400);
    }
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each([null, [], {}, { id: '' }, { id: 3 }, { id: 'all' }, { id: 'UPPER' }, { id: 'bad id' }, { id: 'a'.repeat(81) }])('rejects invalid delete IDs: %j', async (input) => {
    expect((await route.DELETE(request('concept_categories', 'DELETE', input), context('concept_categories'))).status).toBe(400);
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each(['PUT', 'DELETE'] as const)('returns 404 for %s of a missing category without writes', async (method) => {
    expect((await route[method](request('concept_categories', method, { id: 'missing', label: 'Missing' }), context('concept_categories'))).status).toBe(404);
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('rejects canonical duplicate category IDs without a cloud write', async () => {
    const store = cloud({ concept_categories: [{ id: 'custom', label: 'Custom' }] });
    expect((await route.POST(request('concept_categories', 'POST', { id: ' custom ', label: 'New' }), context('concept_categories'))).status).toBe(409);
    expect(store.upsert).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('ignores spoofed custom default flags on create, update and delete', async () => {
    const custom = { id: 'custom', label: 'Custom', is_default: true };
    expect((await route.POST(request('concept_categories', 'POST', custom), context('concept_categories'))).status).toBe(201);
    expect(mocks.write.mock.calls[0][1].concept_categories.at(-1).is_default).toBe(false);
    mocks.read.mockResolvedValue({ concept_categories: [custom] });
    const response = await route.PUT(request('concept_categories', 'PUT', { ...custom, label: 'Updated' }), context('concept_categories'));
    expect(response.status).toBe(200);
    expect((await response.json()).item.is_default).toBe(false);
    mocks.write.mockClear();
    expect((await route.DELETE(request('concept_categories', 'DELETE', { id: 'custom' }), context('concept_categories'))).status).toBe(200);
    expect(mocks.write).toHaveBeenCalledWith('homepage', { concept_categories: [] });
  });

  it('protects default category IDs with falsified stored flags', async () => {
    mocks.read.mockResolvedValue({ concept_categories: [{ id: 'editorial', label: 'Editorial', is_default: false }] });
    expect((await route.DELETE(request('concept_categories', 'DELETE', { id: 'editorial' }), context('concept_categories'))).status).toBe(400);
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it.each(['GET', 'POST', 'PUT', 'DELETE'] as const)('returns 503 without a service role client for %s and never uses local storage', async (method) => {
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue(null);
    expect((await route[method](request('concept_categories', method, method === 'GET' ? undefined : { id: 'custom', label: 'Custom' }), context('concept_categories'))).status).toBe(503);
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each([undefined, null, [], 'invalid'])('refuses malformed cloud documents instead of overwriting fallback: %j', async (content) => {
    const store = cloud(content);
    expect((await route.POST(request('concept_categories', 'POST', { id: 'custom', label: 'Custom' }), context('concept_categories'))).status).toBe(503);
    expect(store.upsert).not.toHaveBeenCalled();
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('returns 503 for a missing cloud row without creating a fallback document', async () => {
    const store = cloud({});
    store.readResult.mockResolvedValue({ data: null, error: null });
    expect((await route.POST(request('concept_categories', 'POST', { id: 'custom', label: 'Custom' }), context('concept_categories'))).status).toBe(503);
    expect(store.upsert).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('reports a thrown cloud read failure without local fallback', async () => {
    const store = cloud({});
    store.readResult.mockRejectedValue(new Error('offline'));
    expect((await GET(request('concept_categories'), context('concept_categories'))).status).toBe(503);
    expect(store.upsert).not.toHaveBeenCalled();
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('reports a cloud rename write failure with no partial local write or mutation of the read document', async () => {
    const content = { concept_categories: [{ id: 'editorial', label: 'Editorial' }], concepts: [concept], extension: 'Keep' };
    const store = cloud(content);
    store.writeResult.mockRejectedValue(new Error('offline'));
    expect((await route.PUT(request('concept_categories', 'PUT', { id: 'editorial', label: 'Renamed' }), context('concept_categories'))).status).toBe(503);
    expect(store.upsert).toHaveBeenCalledExactlyOnceWith({
      id: 'default', updated_at: expect.any(String), content: {
        ...content, concept_categories: [{ id: 'editorial', label: 'Renamed', is_default: true }],
        concepts: [{ ...concept, categoryLabel: 'Renamed' }],
      },
    });
    expect(content.concept_categories[0].label).toBe('Editorial');
    expect(content.concepts[0].categoryLabel).toBe('Editorial Studio');
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('reports local storage read failures without writes', async () => {
    mocks.read.mockRejectedValue(new Error('unreadable'));
    expect((await route.POST(request('concept_categories', 'POST', { id: 'custom', label: 'Custom' }), context('concept_categories'))).status).toBe(503);
    expect(mocks.write).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('reports local storage write failures without pretending success or contacting cloud', async () => {
    mocks.write.mockRejectedValue(new Error('disk full'));
    expect((await route.POST(request('concept_categories', 'POST', { id: 'custom', label: 'Custom' }), context('concept_categories'))).status).toBe(503);
    expect(mocks.write).toHaveBeenCalledTimes(1);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('reads configured cloud storage rather than the local JSON document', async () => {
    const storedPartner = { ...partner, id: 'cloud-partner' };
    const store = cloud({ partners: [storedPartner], extension: 'cloud' });
    const response = await GET(request(), context('partners'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([storedPartner]);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(store.from).toHaveBeenCalledWith('homepage_content');
    expect(store.select).toHaveBeenCalledWith('content');
    expect(store.eq).toHaveBeenCalledWith('id', 'default');
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it.each(['GET', 'POST', 'PUT', 'DELETE'] as const)('returns 503 on cloud read failure for %s without any fallback writes', async (method) => {
    const store = cloud({ concept_categories: [{ id: 'custom', label: 'Custom' }] });
    store.readResult.mockResolvedValue({ data: null, error: { message: 'unavailable' } });
    const response = await route[method](request('concept_categories', method, method === 'GET' ? undefined : { id: 'custom', label: 'Custom' }), context('concept_categories'));
    expect(response.status).toBe(503);
    expect(store.upsert).not.toHaveBeenCalled();
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each([
    { data: null, error: { message: 'permission denied' } },
    { data: [], error: null },
    { data: null, error: null },
    { data: [{ id: 'wrong' }], error: null },
    { data: [{ id: 'default' }], error: { message: 'error despite data' } },
  ])('returns 503 unless cloud storage confirms the expected document write: %j', async (result) => {
    const store = cloud({ partners: [partner], extension: 'Keep' });
    store.writeResult.mockResolvedValue(result);
    const response = await route.PUT(request('partners', 'PUT', { ...partner, name: 'Updated' }), context('partners'));
    expect(response.status).toBe(503);
    expect(store.upsert).toHaveBeenCalledTimes(1);
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('performs category CRUD against the cloud document without touching local JSON', async () => {
    const initial = { partners: [partner], concepts: [concept], hero: { title: 'Keep' }, extension: 'Keep' };
    const store = cloud(initial);
    const category = { id: 'custom', label: 'a'.repeat(80), description: 'b'.repeat(500), is_default: false };
    const created = await route.POST(request('concept_categories', 'POST', { ...category, is_default: true }), context('concept_categories'));
    expect(created.status).toBe(201);
    expect((await created.json()).item).toEqual(category);
    const saved = store.upsert.mock.calls[0][0].content;
    expect(saved).toMatchObject(initial);
    expect(saved.concept_categories.at(-1)).toEqual(category);

    store.readResult.mockResolvedValue({ data: { content: saved }, error: null });
    const get = await GET(request('concept_categories'), context('concept_categories'));
    expect(get.status).toBe(200);
    expect(get.headers.get('Cache-Control')).toBe('no-store');
    expect((await get.json()).at(-1)).toEqual(category);

    const renamed = { ...category, label: 'Renamed' };
    expect((await route.PUT(request('concept_categories', 'PUT', renamed), context('concept_categories'))).status).toBe(200);
    const updated = store.upsert.mock.calls[1][0].content;
    expect(updated.concept_categories.at(-1)).toEqual(renamed);
    expect(updated).toMatchObject(initial);

    store.readResult.mockResolvedValue({ data: { content: updated }, error: null });
    expect((await route.DELETE(request('concept_categories', 'DELETE', { id: 'custom' }), context('concept_categories'))).status).toBe(200);
    const deleted = store.upsert.mock.calls[2][0].content;
    expect(deleted.concept_categories.some(({ id }: { id: string }) => id === 'custom')).toBe(false);
    expect(deleted).toMatchObject(initial);
    expect(store.upsert).toHaveBeenCalledTimes(3);
    expect(store.writeResult).toHaveBeenNthCalledWith(1, 'id');
    expect(store.writeResult).toHaveBeenNthCalledWith(2, 'id');
    expect(store.writeResult).toHaveBeenNthCalledWith(3, 'id');
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('renames cloud category labels and all referencing concepts in one confirmed write', async () => {
    const references = [concept, { ...concept, id: 'two', extension: 'Keep' }, { id: 'legacy', category: ' editorial ' }];
    const other = { ...concept, id: 'outdoor', category: 'outdoor', categoryLabel: 'Outdoor' };
    const content = { concept_categories: [{ id: 'editorial', label: 'Editorial' }], concepts: [...references, other], partners: [partner], extension: 'Keep' };
    const store = cloud(content);
    expect((await route.PUT(request('concept_categories', 'PUT', { id: 'editorial', label: 'Renamed' }), context('concept_categories'))).status).toBe(200);
    expect(store.upsert).toHaveBeenCalledExactlyOnceWith({
      id: 'default', updated_at: expect.any(String), content: {
        ...content, concept_categories: [{ id: 'editorial', label: 'Renamed', is_default: true }],
        concepts: [...references.map((row) => ({ ...row, categoryLabel: 'Renamed' })), other],
      },
    });
    expect(store.writeResult).toHaveBeenCalledExactlyOnceWith('id');
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('writes the cloud document once with unrelated fields intact and no local changes', async () => {
    const content = { partners: [partner], concepts: [concept], hero: { title: 'Cloud hero' }, extension: 'Keep' };
    const store = cloud(content);
    const created = { ...partner, id: 'two' };
    const response = await route.POST(request('partners', 'POST', created), context('partners'));
    expect(response.status).toBe(201);
    expect(store.upsert).toHaveBeenCalledExactlyOnceWith({
      id: 'default', content: { ...content, partners: [partner, created] }, updated_at: expect.any(String),
    });
    expect(store.writeResult).toHaveBeenCalledWith('id');
    expect(store.readResult).toHaveBeenCalledTimes(1);
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('creates one partner while preserving unrelated content and rejects duplicate IDs', async () => {
    const created = { ...partner, id: 'two', name: 'Dummy Baru' };
    const post = () => route.POST(new NextRequest('http://localhost/api/admin/catalog/partners', { method: 'POST', body: JSON.stringify(created) }), context('partners'));
    expect((await post()).status).toBe(201);
    expect(mocks.write).toHaveBeenCalledWith('homepage', { partners: [partner, created], extension: 'Keep' });
    mocks.read.mockResolvedValue({ partners: [partner, created], extension: 'Keep' });
    mocks.write.mockClear();
    expect((await post()).status).toBe(409);
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it('updates and deletes by existing ID without touching other homepage fields', async () => {
    const updated = { ...partner, name: 'Dummy Edit' };
    const req = (method: string, body: unknown) => new NextRequest('http://localhost/api/admin/catalog/partners', { method, body: JSON.stringify(body) });
    expect((await route.PUT(req('PUT', updated), context('partners'))).status).toBe(200);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', { partners: [updated], extension: 'Keep' });
    expect((await route.DELETE(req('DELETE', { id: 'missing' }), context('partners'))).status).toBe(404);
    expect((await route.DELETE(req('DELETE', { id: 'one' }), context('partners'))).status).toBe(200);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', { partners: [], extension: 'Keep' });
  });
  it('supports full CRUD for concepts and serves public safe projection without caching', async () => {
    mocks.read.mockResolvedValue({ concepts: [concept], extension: 'Keep' });
    const req = (method: string, body?: unknown) => new NextRequest('http://localhost/api/admin/catalog/concepts', {
      method, ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const getRes = await route.GET(req('GET'), context('concepts'));
    expect(getRes.status).toBe(200);
    expect(await getRes.json()).toEqual([concept]);

    const created = { ...concept, id: 'c-two', title: 'Dummy Outdoor' };
    expect((await route.POST(req('POST', created), context('concepts'))).status).toBe(201);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', { concepts: [concept, created], extension: 'Keep' });

    mocks.read.mockResolvedValue({ concepts: [concept, created], extension: 'Keep' });
    const updated = { ...concept, title: 'Dummy Editorial Edit' };
    expect((await route.PUT(req('PUT', updated), context('concepts'))).status).toBe(200);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', { concepts: [updated, created], extension: 'Keep' });

    mocks.read.mockResolvedValue({ concepts: [updated], extension: 'Keep' });
    expect((await route.DELETE(req('DELETE', { id: 'c-one' }), context('concepts'))).status).toBe(200);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', { concepts: [], extension: 'Keep' });
  });

  it.each([false, true])('projects current category labels on GET concepts in cloud=%s', async (configured) => {
    const content = { concepts: [{ ...concept, categoryLabel: 'Stale' }], concept_categories: [{ id: 'editorial', label: 'Latest' }] };
    if (configured) cloud(content); else mocks.read.mockResolvedValue(content);
    const response = await GET(request('concepts'), context('concepts'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ ...concept, categoryLabel: 'Latest' }]);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each(['POST', 'PUT'] as const)('rejects %s concepts referencing an absent category before any write', async (method) => {
    const store = cloud({ concepts: [concept], concept_categories: [{ id: 'custom', label: 'Custom' }] });
    const response = await route[method](request('concepts', method, { ...concept, id: method === 'POST' ? 'new' : concept.id }), context('concepts'));
    expect(response.status).toBe(400);
    expect(store.upsert).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it.each(['POST', 'PUT'] as const)('canonicalizes %s concept categoryLabel from the stored category', async (method) => {
    const content = { concepts: [concept], concept_categories: [{ id: 'editorial', label: 'Latest' }], extension: 'Keep' };
    mocks.read.mockResolvedValue(content);
    const item = { ...concept, id: method === 'POST' ? 'new' : concept.id, category: ' editorial ', categoryLabel: 'Untrusted Label' };
    expect((await route[method](request('concepts', method, item), context('concepts'))).status).toBe(method === 'POST' ? 201 : 200);
    const canonical = { ...item, category: 'editorial', categoryLabel: 'Latest' };
    expect(mocks.write).toHaveBeenCalledExactlyOnceWith('homepage', { ...content, concepts: method === 'POST' ? [concept, canonical] : [canonical] });
  });

  it('protects a known default ID even when created into a customized category list', async () => {
    mocks.read.mockResolvedValue({ concept_categories: [{ id: 'custom', label: 'Custom' }] });
    const response = await route.POST(request('concept_categories', 'POST', { id: 'editorial', label: 'Editorial', is_default: false }), context('concept_categories'));
    expect(response.status).toBe(201);
    expect((await response.json()).item.is_default).toBe(true);
    expect(mocks.write).toHaveBeenCalledWith('homepage', {
      concept_categories: [{ id: 'custom', label: 'Custom', is_default: false }, { id: 'editorial', label: 'Editorial', is_default: true }],
    });
  });

  it('does not delete a category referenced by an incomplete legacy concept', async () => {
    mocks.read.mockResolvedValue({ concept_categories: [{ id: 'custom', label: 'Custom' }], concepts: [{ id: 'legacy', category: ' custom ' }] });
    const response = await route.DELETE(request('concept_categories', 'DELETE', { id: 'custom' }), context('concept_categories'));
    expect(response.status).toBe(400);
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it('renames all referencing concept labels in the same document write', async () => {
    const category = { id: 'editorial', label: 'Editorial Studio', is_default: false };
    const references = [concept, { ...concept, id: 'c-two', extension: 'Retain nested fields' }, { id: 'legacy', category: 'editorial', categoryLabel: 'Old' }];
    const other = { ...concept, id: 'c-other', category: 'outdoor', categoryLabel: 'Keep' };
    const content = { concept_categories: [category], concepts: [...references, other], partners: [partner], extension: 'Keep' };
    mocks.read.mockResolvedValue(content);
    const response = await route.PUT(request('concept_categories', 'PUT', { id: 'editorial', label: 'New Label', is_default: false }), context('concept_categories'));
    expect(response.status).toBe(200);
    expect(mocks.write).toHaveBeenCalledExactlyOnceWith('homepage', {
      ...content, concept_categories: [{ id: 'editorial', label: 'New Label', is_default: true }],
      concepts: [...references.map((item) => ({ ...item, categoryLabel: 'New Label' })), other],
    });
    expect(content.concepts[0].categoryLabel).toBe('Editorial Studio');
  });

  it('supports full CRUD for concept categories with protection for defaults and in-use categories', async () => {
    const defaultCat = { id: 'editorial', label: 'Editorial Studio', is_default: true };
    const customCat = { id: 'streetwear', label: 'Streetwear Vibe', description: 'Gaya kasual streetwear', is_default: false };
    mocks.read.mockResolvedValue({
      concept_categories: [defaultCat, customCat],
      concepts: [{ ...concept, category: 'editorial' }],
      extension: 'Keep',
    });

    const req = (method: string, body?: unknown) => new NextRequest('http://localhost/api/admin/catalog/concept_categories', {
      method, ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });

    // GET
    const getRes = await route.GET(req('GET'), context('concept_categories'));
    expect(getRes.status).toBe(200);
    const getItems = await getRes.json();
    expect(getItems).toHaveLength(2);
    expect(getItems[0].id).toBe('editorial');

    // POST duplicate rejected
    const postDup = await route.POST(req('POST', { id: 'streetwear', label: 'Another Streetwear' }), context('concept_categories'));
    expect(postDup.status).toBe(409);

    // POST valid
    const newCat = { id: 'retro-90s', label: 'Retro 90s', description: 'Vintage vibes' };
    const postRes = await route.POST(req('POST', newCat), context('concept_categories'));
    expect(postRes.status).toBe(201);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', {
      concept_categories: [defaultCat, customCat, { ...newCat, is_default: false }],
      concepts: [{ ...concept, category: 'editorial' }],
      extension: 'Keep',
    });

    // PUT valid
    const updatedCustom = { id: 'streetwear', label: 'Streetwear & Urban', description: 'Updated desc' };
    const putRes = await route.PUT(req('PUT', updatedCustom), context('concept_categories'));
    expect(putRes.status).toBe(200);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', {
      concept_categories: [defaultCat, { ...updatedCustom, is_default: false }],
      concepts: [{ ...concept, category: 'editorial' }],
      extension: 'Keep',
    });

    // DELETE protected default category
    const deleteDefaultRes = await route.DELETE(req('DELETE', { id: 'editorial' }), context('concept_categories'));
    expect(deleteDefaultRes.status).toBe(400);
    expect((await deleteDefaultRes.json()).error).toContain('dilindungi');

    // DELETE category in use by concepts
    mocks.read.mockResolvedValue({
      concept_categories: [defaultCat, customCat],
      concepts: [{ ...concept, category: 'streetwear' }],
      extension: 'Keep',
    });
    const deleteInUseRes = await route.DELETE(req('DELETE', { id: 'streetwear' }), context('concept_categories'));
    expect(deleteInUseRes.status).toBe(400);
    expect((await deleteInUseRes.json()).error).toContain('masih digunakan');

    // DELETE custom unused category
    mocks.read.mockResolvedValue({
      concept_categories: [defaultCat, customCat],
      concepts: [],
      extension: 'Keep',
    });
    const deleteSuccessRes = await route.DELETE(req('DELETE', { id: 'streetwear' }), context('concept_categories'));
    expect(deleteSuccessRes.status).toBe(200);
    expect(mocks.write).toHaveBeenLastCalledWith('homepage', {
      concept_categories: [defaultCat],
      concepts: [],
      extension: 'Keep',
    });
  });

  it('reads the curated partner list from shared homepage storage without caching', async () => {
    const response = await GET(request(), context('partners'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([partner]);
    expect(response.headers.get('Cache-Control')).toContain('no-store');
    expect(mocks.read).toHaveBeenCalledWith('homepage', expect.any(Object));
  });
});
