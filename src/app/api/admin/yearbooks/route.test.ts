import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { rm, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { NextRequest } from 'next/server';
import { getAdminIdentity, signSessionToken, LOCAL_ADMIN_COOKIE } from '@/lib/auth';

vi.mock('@/lib/auth', async (load) => ({
  ...await load<typeof import('@/lib/auth')>(),
  getAdminIdentity: vi.fn(),
}));
import { GET as getYearbooksRoute, POST as createYearbookRoute } from './route';
import {
  GET as getYearbookByIdRoute,
  PUT as updateYearbookRoute,
  DELETE as deleteYearbookRoute,
} from './[id]/route';

const TEST_DATA_DIR = join(process.cwd(), '.satukelas-data-test-yb-route');

describe('Admin Yearbooks API Routes', () => {
  let adminCookie: string;
  const originalEnv = process.env.SATUKELAS_LOCAL_DATA_DIR;

  beforeEach(async () => {
    vi.mocked(getAdminIdentity).mockResolvedValue(null);
    vi.stubEnv('ADMIN_EMAIL', 'admin@satukelas.com');
    vi.stubEnv('ADMIN_SESSION_SECRET', 'test-secret-at-least-32-chars-length!!');
    adminCookie = `${LOCAL_ADMIN_COOKIE}=${signSessionToken({ email: 'admin@satukelas.com' })}`;
    process.env.SATUKELAS_LOCAL_DATA_DIR = TEST_DATA_DIR;
    await rm(TEST_DATA_DIR, { recursive: true, force: true });
    await mkdir(TEST_DATA_DIR, { recursive: true });
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(TEST_DATA_DIR, { recursive: true, force: true });
    if (originalEnv) {
      process.env.SATUKELAS_LOCAL_DATA_DIR = originalEnv;
    } else {
      delete process.env.SATUKELAS_LOCAL_DATA_DIR;
    }
  });

  it('rejects unauthorized requests with 401', async () => {
    const unauthReq = new NextRequest('http://localhost:3000/api/admin/yearbooks', {
      method: 'GET',
    });
    const res = await getYearbooksRoute(unauthReq);
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toBeDefined();

    const postReq = new NextRequest('http://localhost:3000/api/admin/yearbooks', {
      method: 'POST',
      body: JSON.stringify({ title: 'Test Yearbook' }),
    });
    const postRes = await createYearbookRoute(postReq);
    expect(postRes.status).toBe(401);
  });

  it('rejects unauthorized single yearbook routes with 401', async () => {
    const unauthReq = new NextRequest('http://localhost:3000/api/admin/yearbooks/test-id', {
      method: 'GET',
    });
    const res = await getYearbookByIdRoute(unauthReq, { params: Promise.resolve({ id: 'test-id' }) });
    expect(res.status).toBe(401);

    const putReq = new NextRequest('http://localhost:3000/api/admin/yearbooks/test-id', {
      method: 'PUT',
      body: JSON.stringify({ title: 'Updated' }),
    });
    const putRes = await updateYearbookRoute(putReq, { params: Promise.resolve({ id: 'test-id' }) });
    expect(putRes.status).toBe(401);

    const delReq = new NextRequest('http://localhost:3000/api/admin/yearbooks/test-id', {
      method: 'DELETE',
    });
    const delRes = await deleteYearbookRoute(delReq, { params: Promise.resolve({ id: 'test-id' }) });
    expect(delRes.status).toBe(401);
  });

  it('rejects malformed editor payloads with 400 without persisting them', async () => {
    vi.mocked(getAdminIdentity).mockResolvedValue({ email: 'admin@satukelas.com', provider: 'local' });
    const valid = { title: 'Buku validasi', schoolId: 'school-cakrawala', cohort: '2026', year: 2026 };
    const post = (body: unknown) => createYearbookRoute(new NextRequest('http://localhost/api/admin/yearbooks', { method: 'POST', body: JSON.stringify(body) }));
    expect((await post({ ...valid, pages: 'invalid' })).status).toBe(400);
    expect((await post({ ...valid, isPublished: true, pages: [] })).status).toBe(400);
    const created = await (await post(valid)).json();
    const context = { params: Promise.resolve({ id: created.id }) };
    for (const body of [null, [], { pages: {} }, { title: '' }, { year: '2026oops' }, { accent: 'url(https://tracker.test)' }, { tags: [12] }, { isPublished: 'false' }, { pages: [{ number: 0 }] }]) {
      const response = await updateYearbookRoute(new NextRequest('http://localhost/api/admin/yearbooks/book', { method: 'PUT', body: JSON.stringify(body) }), context);
      expect(response.status).toBe(400);
      const stored = await (await getYearbookByIdRoute(new NextRequest('http://localhost/api/admin/yearbooks/book'), context)).json();
      expect(stored).toEqual(created);
    }
    for (const body of [null, [], { ...valid, year: '2026oops' }, { ...valid, coverImage: 13 }]) {
      expect((await post(body)).status).toBe(400);
    }
  });

  it('allows authenticated admin to list yearbooks and perform validation', async () => {
    vi.mocked(getAdminIdentity).mockResolvedValue({ email: 'admin@satukelas.com', provider: 'local' });
    const listReq = new NextRequest('http://localhost:3000/api/admin/yearbooks', {
      method: 'GET',
      headers: { cookie: adminCookie },
    });
    const listRes = await getYearbooksRoute(listReq);
    expect(listRes.status).toBe(200);
    const list = await listRes.json();
    expect(Array.isArray(list)).toBe(true);

    // POST validation errors
    const invalidPost = new NextRequest('http://localhost:3000/api/admin/yearbooks', {
      method: 'POST',
      headers: { cookie: adminCookie },
      body: JSON.stringify({}),
    });
    const invalidRes = await createYearbookRoute(invalidPost);
    expect(invalidRes.status).toBe(400);

    // POST create success
    const createReq = new NextRequest('http://localhost:3000/api/admin/yearbooks', {
      method: 'POST',
      headers: { cookie: adminCookie },
      body: JSON.stringify({
        title: 'Buku Tahunan Angkatan 2026',
        schoolId: 'school-cakrawala',
        cohort: '2026',
        year: 2026,
        description: 'Buku tahunan sekolah uji API',
        isPublished: false,
      }),
    });
    const createRes = await createYearbookRoute(createReq);
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.id).toBeDefined();
    expect(created.slug).toBe('buku-tahunan-angkatan-2026');
    expect(created.schoolName).toBe('Sekolah Demo Cakrawala');

    // GET by id
    const getSingleReq = new NextRequest(`http://localhost:3000/api/admin/yearbooks/${created.id}`, {
      method: 'GET',
      headers: { cookie: adminCookie },
    });
    const getSingleRes = await getYearbookByIdRoute(getSingleReq, {
      params: Promise.resolve({ id: created.id }),
    });
    expect(getSingleRes.status).toBe(200);
    const fetched = await getSingleRes.json();
    expect(fetched.title).toBe('Buku Tahunan Angkatan 2026');

    // PUT update
    const putReq = new NextRequest(`http://localhost:3000/api/admin/yearbooks/${created.id}`, {
      method: 'PUT',
      headers: { cookie: adminCookie },
      body: JSON.stringify({
        title: 'Buku Tahunan Angkatan 2026 Revisi',
      }),
    });
    const putRes = await updateYearbookRoute(putReq, {
      params: Promise.resolve({ id: created.id }),
    });
    expect(putRes.status).toBe(200);
    const updated = await putRes.json();
    expect(updated.title).toBe('Buku Tahunan Angkatan 2026 Revisi');

    // DELETE
    const delReq = new NextRequest(`http://localhost:3000/api/admin/yearbooks/${created.id}`, {
      method: 'DELETE',
      headers: { cookie: adminCookie },
    });
    const delRes = await deleteYearbookRoute(delReq, {
      params: Promise.resolve({ id: created.id }),
    });
    expect(delRes.status).toBe(200);

    // Verify 404 after delete
    const verifyDelReq = new NextRequest(`http://localhost:3000/api/admin/yearbooks/${created.id}`, {
      method: 'GET',
      headers: { cookie: adminCookie },
    });
    const verifyDelRes = await getYearbookByIdRoute(verifyDelReq, {
      params: Promise.resolve({ id: created.id }),
    });
    expect(verifyDelRes.status).toBe(404);
  });
});
