import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST, PUT } from './route';
import { PATCH, DELETE } from './[id]/route';
import { SEED_SERVICES, DEFAULT_SERVICE_STARTING_PRICE } from '@/lib/data/services-seed';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  configured: vi.fn(),
  client: vi.fn(),
  from: vi.fn(),
  readLocal: vi.fn(),
  writeLocal: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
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
    mocks.readLocal.mockResolvedValue(SEED_SERVICES);
    mocks.writeLocal.mockResolvedValue(undefined);
  });

  it('rejects unauthenticated requests before touching storage', async () => {
    mocks.identity.mockResolvedValue(null);

    const getRes = await GET();
    const postRes = await POST(req('http://localhost/api/admin/services', 'POST', SEED_SERVICES[0]));
    const putRes = await PUT(req('http://localhost/api/admin/services', 'PUT', SEED_SERVICES));
    const patchRes = await PATCH(req('http://localhost/api/admin/services/srv-1', 'PATCH', { starting_price: 500000 }), idContext('srv-1'));
    const delRes = await DELETE(req('http://localhost/api/admin/services/srv-1', 'DELETE'), idContext('srv-1'));

    expect([getRes.status, postRes.status, putRes.status, patchRes.status, delRes.status]).toEqual([401, 401, 401, 401, 401]);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('reads all service columns including starting_price via service_role client in cloud mode', async () => {
    const order = vi.fn().mockResolvedValue({ data: SEED_SERVICES, error: null });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(SEED_SERVICES);
    expect(mocks.from).toHaveBeenCalledWith('services');
    expect(select).toHaveBeenCalledWith('*');
    expect(order).toHaveBeenCalledWith('created_at', { ascending: true });
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('returns services with server default starting_price when ?include=defaults is requested', async () => {
    const order = vi.fn().mockResolvedValue({ data: SEED_SERVICES, error: null });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    const res = await GET(req('http://localhost/api/admin/services?include=defaults'));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      services: SEED_SERVICES,
      defaults: { starting_price: DEFAULT_SERVICE_STARTING_PRICE },
    });
  });

  it('creates a service with starting_price via service_role client in cloud mode and revalidates', async () => {
    const select = vi.fn();
    const insert = vi.fn((row: { id: string }) => {
      select.mockResolvedValue({ data: [{ id: row.id }], error: null });
      return { select };
    });
    mocks.from.mockReturnValue({ insert });

    const { id: _id, ...payload } = SEED_SERVICES[0];
    void _id;
    const res = await POST(req('http://localhost/api/admin/services', 'POST', { ...payload, starting_price: 375000 }));
    expect(res.status).toBe(201);
    const created = await res.json();
    expect(created.starting_price).toBe(375000);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ starting_price: 375000, title: payload.title }));
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('replaces services via PUT 200 in cloud mode and revalidates', async () => {
    const catalog = SEED_SERVICES.slice(0, 2).map((item, idx) => ({ ...item, starting_price: (idx + 1) * 100000 }));
    const select = vi.fn().mockResolvedValue({ data: catalog.map(({ id }) => ({ id })), error: null });
    const upsert = vi.fn().mockReturnValue({ select });
    mocks.from.mockReturnValue({ upsert });

    const res = await PUT(req('http://localhost/api/admin/services', 'PUT', catalog));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(upsert).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ id: catalog[0].id, starting_price: 100000 }),
        expect.objectContaining({ id: catalog[1].id, starting_price: 200000 }),
      ]),
    );
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('replaces services via PUT 200 in local mode and revalidates', async () => {
    mocks.configured.mockReturnValue(false);
    const catalog = [{ ...SEED_SERVICES[0], starting_price: 275000 }];

    const res = await PUT(req('http://localhost/api/admin/services', 'PUT', catalog));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).toHaveBeenCalledWith(
      'services',
      [expect.objectContaining({ id: catalog[0].id, starting_price: 275000 })],
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('rejects PUT 400 without partial writes when any item is invalid (cloud and local)', async () => {
    const valid = { ...SEED_SERVICES[0], starting_price: 250000 };
    const invalid = { ...SEED_SERVICES[1], starting_price: -5 };

    const cloudRes = await PUT(req('http://localhost/api/admin/services', 'PUT', [valid, invalid]));
    expect(cloudRes.status).toBe(400);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();

    mocks.configured.mockReturnValue(false);
    const localRes = await PUT(req('http://localhost/api/admin/services', 'PUT', [valid, invalid]));
    expect(localRes.status).toBe(400);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('updates starting_price for a service via PATCH in cloud mode and revalidates', async () => {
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
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('returns 404 for PATCH and DELETE on unknown service ID without revalidating (cloud and local)', async () => {
    const select = vi.fn().mockResolvedValue({ data: [], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    mocks.from.mockReturnValue({
      update: vi.fn().mockReturnValue({ eq }),
      delete: vi.fn().mockReturnValue({ eq }),
    });

    const cloudPatch = await PATCH(
      req('http://localhost/api/admin/services/missing', 'PATCH', { starting_price: 100000 }),
      idContext('missing'),
    );
    const cloudDel = await DELETE(
      req('http://localhost/api/admin/services/missing', 'DELETE'),
      idContext('missing'),
    );
    expect([cloudPatch.status, cloudDel.status]).toEqual([404, 404]);

    mocks.configured.mockReturnValue(false);
    const localPatch = await PATCH(
      req('http://localhost/api/admin/services/missing', 'PATCH', { starting_price: 100000 }),
      idContext('missing'),
    );
    const localDel = await DELETE(
      req('http://localhost/api/admin/services/missing', 'DELETE'),
      idContext('missing'),
    );
    expect([localPatch.status, localDel.status]).toEqual([404, 404]);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('deletes a service via DELETE in cloud mode and revalidates', async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'srv-1' }], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    const del = vi.fn().mockReturnValue({ eq });
    mocks.from.mockReturnValue({ delete: del });

    const res = await DELETE(req('http://localhost/api/admin/services/srv-1', 'DELETE'), idContext('srv-1'));
    expect(res.status).toBe(200);
    expect(eq).toHaveBeenCalledWith('id', 'srv-1');
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('validates starting_price and title', async () => {
    const badPrice = await PATCH(
      req('http://localhost/api/admin/services/srv-1', 'PATCH', { starting_price: -100 }),
      idContext('srv-1'),
    );
    expect(badPrice.status).toBe(400);

    const badTitle = await POST(
      req('http://localhost/api/admin/services', 'POST', { ...SEED_SERVICES[0], title: '   ' }),
    );
    expect(badTitle.status).toBe(400);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it.each([
    'javascript:alert(1)',
    'data:image/svg+xml,<svg onload=alert(1)>',
    'vbscript:msgbox(1)',
    'ftp://files.example.com/a.png',
    '//evil.com/leak.png',
    '/uploads/../secret.png',
    'uploads/no-leading-slash.png',
    'https://user:pass@example.com/img.png',
    '/\\evil.com/img.png',
  ])('rejects invalid image_url, seo_image, or seo_canonical_url (%s) with 400 before touching storage', async (badUrl) => {
    const base = { ...SEED_SERVICES[0], starting_price: 250000 };

    for (const field of ['image_url', 'seo_image', 'seo_canonical_url'] as const) {
      const postRes = await POST(req('http://localhost/api/admin/services', 'POST', { ...base, [field]: badUrl }));
      expect(postRes.status).toBe(400);

      const putRes = await PUT(req('http://localhost/api/admin/services', 'PUT', [{ ...base, [field]: badUrl }]));
      expect(putRes.status).toBe(400);

      const patchRes = await PATCH(
        req('http://localhost/api/admin/services/srv-1', 'PATCH', { [field]: badUrl }),
        idContext('srv-1'),
      );
      expect(patchRes.status).toBe(400);
    }

    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('accepts safe http(s) URLs and safe root-relative paths for image_url (matching remotePatterns), seo_image, and seo_canonical_url', async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'srv-1' }], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    mocks.from.mockReturnValue({ update: vi.fn().mockReturnValue({ eq }) });

    const res = await PATCH(
      req('http://localhost/api/admin/services/srv-1', 'PATCH', {
        image_url: '/uploads/r2/yearbook-cover.webp',
        seo_image: 'https://cdn.example.com/custom-og-banner.png',
        seo_canonical_url: 'https://yearbooksurabaya.com/services/yearbook-berteknologi-ar',
      }),
      idContext('srv-1'),
    );
    expect(res.status).toBe(200);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it.each([
    'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200',
    'https://demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
    'https://nested.demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTest123',
    '/uploads/r2/yearbook-cover.webp',
    '',
  ])('accepts allowed image_url matching remotePatterns or safe root-relative path (%s)', async (goodImageUrl) => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'srv-1' }], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    mocks.from.mockReturnValue({ update: vi.fn().mockReturnValue({ eq }) });

    const res = await PATCH(
      req('http://localhost/api/admin/services/srv-1', 'PATCH', { image_url: goodImageUrl }),
      idContext('srv-1'),
    );
    expect(res.status).toBe(200);
  });

  it.each([
    // Host di luar remotePatterns
    'https://evil.example.com/image.png',
    'https://supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
    'https://evil-supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
    'https://images.unsplash.com.evil.com/photo.jpg',
    // Protokol di luar remotePatterns
    'http://images.unsplash.com/photo-1544717305-2782549b5136',
    'http://demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
    'http://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTest',
    // Path dan port di luar remotePatterns
    'https://encrypted-tbn0.gstatic.com/other/image.png',
    'https://encrypted-tbn0.gstatic.com/images/extra.png',
    'https://encrypted-tbn0.gstatic.com/',
    'https://images.unsplash.com:8443/photo-1544717305-2782549b5136',
  ])('rejects image_url outside remotePatterns (%s) with 400 before touching storage', async (disallowedImageUrl) => {
    const base = { ...SEED_SERVICES[0], starting_price: 250000 };

    const postRes = await POST(
      req('http://localhost/api/admin/services', 'POST', { ...base, image_url: disallowedImageUrl }),
    );
    expect(postRes.status).toBe(400);

    const putRes = await PUT(
      req('http://localhost/api/admin/services', 'PUT', [{ ...base, image_url: disallowedImageUrl }]),
    );
    expect(putRes.status).toBe(400);

    const patchRes = await PATCH(
      req('http://localhost/api/admin/services/srv-1', 'PATCH', { image_url: disallowedImageUrl }),
      idContext('srv-1'),
    );
    expect(patchRes.status).toBe(400);

    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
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
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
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
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });
});
