import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST, PUT } from './route';
import { PATCH, DELETE } from './[id]/route';
import { INITIAL_SERVICES } from '@/lib/data/mock-data';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  configured: vi.fn(),
  client: vi.fn(),
  from: vi.fn(),
  readLocal: vi.fn(),
  writeLocal: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.client,
}));
vi.mock('@/lib/local-content-store', () => ({
  readLocalContent: mocks.readLocal,
  writeLocalContent: mocks.writeLocal,
}));

const req = (url: string, method = 'GET', body?: unknown) =>
  new NextRequest(url, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

const idContext = (id: string) => ({ params: Promise.resolve({ id }) });

describe('/api/admin/services', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'supabase' });
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.readLocal.mockResolvedValue(INITIAL_SERVICES);
    mocks.writeLocal.mockResolvedValue(undefined);
  });

  it('rejects unauthenticated requests before touching storage', async () => {
    mocks.identity.mockResolvedValue(null);

    const getRes = await GET();
    const postRes = await POST(req('http://localhost/api/admin/services', 'POST', INITIAL_SERVICES[0]));
    const putRes = await PUT(req('http://localhost/api/admin/services', 'PUT', INITIAL_SERVICES));
    const patchRes = await PATCH(req('http://localhost/api/admin/services/srv-1', 'PATCH', { starting_price: 500000 }), idContext('srv-1'));
    const delRes = await DELETE(req('http://localhost/api/admin/services/srv-1', 'DELETE'), idContext('srv-1'));

    expect([getRes.status, postRes.status, putRes.status, patchRes.status, delRes.status]).toEqual([401, 401, 401, 401, 401]);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it('reads all service columns including starting_price via service_role client in cloud mode', async () => {
    const order = vi.fn().mockResolvedValue({ data: INITIAL_SERVICES, error: null });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(INITIAL_SERVICES);
    expect(mocks.from).toHaveBeenCalledWith('services');
    expect(select).toHaveBeenCalledWith('*');
    expect(order).toHaveBeenCalledWith('created_at', { ascending: true });
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it('creates a service with starting_price via service_role client in cloud mode', async () => {
    const select = vi.fn();
    const insert = vi.fn((row: { id: string }) => {
      select.mockResolvedValue({ data: [{ id: row.id }], error: null });
      return { select };
    });
    mocks.from.mockReturnValue({ insert });

    const { id: _id, ...payload } = INITIAL_SERVICES[0];
    void _id;
    const res = await POST(req('http://localhost/api/admin/services', 'POST', { ...payload, starting_price: 375000 }));
    expect(res.status).toBe(201);
    const created = await res.json();
    expect(created.starting_price).toBe(375000);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ starting_price: 375000, title: payload.title }));
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('updates starting_price for a service via PATCH in cloud mode', async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'srv-1' }], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    const update = vi.fn().mockReturnValue({ eq });
    mocks.from.mockReturnValue({ update });

    const res = await PATCH(
      req('http://localhost/api/admin/services/srv-1', 'PATCH', { starting_price: 499000 }),
      idContext('srv-1'),
    );
    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ starting_price: 499000 }));
    expect(eq).toHaveBeenCalledWith('id', 'srv-1');
  });

  it('deletes a service via DELETE in cloud mode', async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'srv-1' }], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    const del = vi.fn().mockReturnValue({ eq });
    mocks.from.mockReturnValue({ delete: del });

    const res = await DELETE(req('http://localhost/api/admin/services/srv-1', 'DELETE'), idContext('srv-1'));
    expect(res.status).toBe(200);
    expect(eq).toHaveBeenCalledWith('id', 'srv-1');
  });

  it('validates starting_price and title', async () => {
    const badPrice = await PATCH(
      req('http://localhost/api/admin/services/srv-1', 'PATCH', { starting_price: -100 }),
      idContext('srv-1'),
    );
    expect(badPrice.status).toBe(400);

    const badTitle = await POST(
      req('http://localhost/api/admin/services', 'POST', { ...INITIAL_SERVICES[0], title: '   ' }),
    );
    expect(badTitle.status).toBe(400);
  });

  it('fails closed without local fallback when cloud client is missing or errors', async () => {
    mocks.client.mockReturnValue(null);
    expect((await GET()).status).toBe(500);
    expect(mocks.readLocal).not.toHaveBeenCalled();

    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: null, error: { message: 'db down' } }) }),
    });
    expect((await GET()).status).toBe(500);
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it('persists starting_price to local JSON when Supabase is not configured', async () => {
    mocks.configured.mockReturnValue(false);
    const res = await PATCH(
      req('http://localhost/api/admin/services/srv-1', 'PATCH', { starting_price: 325000 }),
      idContext('srv-1'),
    );
    expect(res.status).toBe(200);
    expect(mocks.writeLocal).toHaveBeenCalledWith(
      'services',
      expect.arrayContaining([expect.objectContaining({ id: 'srv-1', starting_price: 325000 })]),
    );
  });
});
