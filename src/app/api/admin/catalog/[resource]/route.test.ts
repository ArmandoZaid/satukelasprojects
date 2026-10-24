import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from './route';
import * as route from './route';
const mocks = vi.hoisted(() => ({ identity: vi.fn(), configured: vi.fn(), read: vi.fn(), write: vi.fn(), client: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/local-content-store', () => ({ readLocalContent: mocks.read, writeLocalContent: mocks.write }));
vi.mock('@/lib/supabase/server', () => ({ isServerSupabaseConfigured: mocks.configured, createAdminServiceClient: mocks.client }));
const context = (resource: string) => ({ params: Promise.resolve({ resource }) });
const request = (resource = 'partners') => new NextRequest(`http://localhost/api/admin/catalog/${resource}`);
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

  it('reads the curated partner list from shared homepage storage without caching', async () => {
    const response = await GET(request(), context('partners'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([partner]);
    expect(response.headers.get('Cache-Control')).toContain('no-store');
    expect(mocks.read).toHaveBeenCalledWith('homepage', expect.any(Object));
  });
});
