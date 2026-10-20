import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { SchoolError } from '@/lib/schools';
import { GET as getSchoolsHandler, POST as postSchoolHandler } from './route';
import {
  GET as getOneSchoolHandler,
  PUT as putSchoolHandler,
  DELETE as deleteSchoolHandler,
} from './[id]/route';

const sampleSchools = [
  {
    id: 'school-cakrawala',
    slug: 'sekolah-demo-cakrawala',
    name: 'Sekolah Demo Cakrawala',
    city: 'Surabaya',
  },
  {
    id: 'school-arunika',
    slug: 'sekolah-demo-arunika',
    name: 'Sekolah Demo Arunika',
    city: 'Surabaya',
  },
];

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  getSchools: vi.fn(),
  getSchoolByIdAsync: vi.fn(),
  createSchool: vi.fn(),
  updateSchool: vi.fn(),
  deleteSchool: vi.fn(),
}));

vi.mock('@/lib/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/auth')>()),
  getAdminIdentity: mocks.identity,
}));

vi.mock('@/lib/schools', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/schools')>()),
  getSchools: mocks.getSchools,
  getSchoolByIdAsync: mocks.getSchoolByIdAsync,
  createSchool: mocks.createSchool,
  updateSchool: mocks.updateSchool,
  deleteSchool: mocks.deleteSchool,
}));

describe('Admin Schools API Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.identity.mockResolvedValue(null);
    mocks.getSchools.mockResolvedValue([...sampleSchools]);
    mocks.getSchoolByIdAsync.mockImplementation(async (id: string) => {
      return sampleSchools.find((s) => s.id === id);
    });
    mocks.createSchool.mockImplementation(async (input: { name: string; city?: string }) => ({
      id: `school-${input.name.toLowerCase().replace(/\s+/g, '-')}`,
      slug: input.name.toLowerCase().replace(/\s+/g, '-'),
      name: input.name,
      city: input.city || 'Surabaya',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));
    mocks.updateSchool.mockImplementation(async (id: string, input: { name?: string; city?: string }) => {
      const existing = sampleSchools.find((s) => s.id === id);
      if (!existing) throw new SchoolError('Sekolah tidak ditemukan.', 404);
      return {
        ...existing,
        ...input,
        updated_at: new Date().toISOString(),
      };
    });
    mocks.deleteSchool.mockImplementation(async (id: string) => {
      const existing = sampleSchools.find((s) => s.id === id);
      if (!existing) throw new SchoolError('Sekolah tidak ditemukan.', 404);
      return { success: true, message: `Sekolah "${existing.name}" berhasil dihapus.` };
    });
  });

  const setAuthenticated = () => {
    mocks.identity.mockResolvedValue({
      email: 'admin@satukelasprojects.com',
      provider: 'local',
    });
  };

  const createRequest = (
    url: string,
    options?: {
      method?: string;
      body?: unknown;
    }
  ) => {
    const { method = 'GET', body } = options || {};
    return new NextRequest(url, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  describe('strict payload and error contracts', () => {
    const context = () => ({ params: Promise.resolve({ id: sampleSchools[0].id }) });
    it.each([
      null, [], 'string', 7, {}, { name: null }, { name: 'A' }, { name: 'School', city: 5 },
      { name: 'School', city: '' }, { name: 'School', slug: false }, { name: 'School', slug: '!!!' },
      { name: 'School', established_year: '1990' }, { name: 'School', established_year: '' },
      { name: 'School', established_year: true }, { name: 'School', established_year: 1990.5 },
      { name: 'School', established_year: 1799 }, { name: 'School', established_year: 2101 },
      { name: 'School', address: {} }, { name: 'School', id: 'spoof' },
    ])('rejects malformed POST %# before data access', async (body) => {
      setAuthenticated();
      const response = await postSchoolHandler(createRequest('http://localhost/api/admin/schools', { method: 'POST', body }));
      expect(response.status).toBe(400);
      expect(mocks.createSchool).not.toHaveBeenCalled();
    });
    it.each([null, [], {}, { city: null }, { city: '' }, { slug: 2 }, { slug: '' }, { established_year: false }, { established_year: '1990' }, { address: false }, { unknown: true }])('rejects malformed PUT %# before data access', async (body) => {
      setAuthenticated();
      const response = await putSchoolHandler(createRequest('http://localhost/api/admin/schools/id', { method: 'PUT', body }), context());
      expect(response.status).toBe(400);
      expect(mocks.updateSchool).not.toHaveBeenCalled();
    });
    it('preserves explicit nulls and normalizes valid optional fields', async () => {
      setAuthenticated();
      expect((await postSchoolHandler(createRequest('http://localhost/api/admin/schools', { method: 'POST', body: { name: ' School ', established_year: null, address: null } }))).status).toBe(201);
      expect(mocks.createSchool).toHaveBeenCalledWith(expect.objectContaining({ name: 'School', established_year: null, address: null }));
      expect((await putSchoolHandler(createRequest('http://localhost/api/admin/schools/id', { method: 'PUT', body: { slug: ' New Slug ', established_year: null, address: null } }), context())).status).toBe(200);
      expect(mocks.updateSchool).toHaveBeenCalledWith(sampleSchools[0].id, { slug: 'new-slug', established_year: null, address: null });
    });
    it('rejects malformed JSON for both write routes', async () => {
      setAuthenticated();
      for (const method of ['POST', 'PUT']) {
        const request = new NextRequest('http://localhost/api/admin/schools', { method, body: '{', headers: { 'content-type': 'application/json' } });
        expect((await (method === 'POST' ? postSchoolHandler(request) : putSchoolHandler(request, context()))).status).toBe(400);
      }
      expect(mocks.createSchool).not.toHaveBeenCalled(); expect(mocks.updateSchool).not.toHaveBeenCalled();
    });
    it.each(['list', 'get', 'create', 'update', 'delete'])('returns sanitized 500 on %s storage failures', async (operation) => {
      setAuthenticated();
      const req = createRequest('http://localhost/api/admin/schools', { method: 'POST', body: { name: 'School' } });
      const map = { list: mocks.getSchools, get: mocks.getSchoolByIdAsync, create: mocks.createSchool, update: mocks.updateSchool, delete: mocks.deleteSchool };
      map[operation as keyof typeof map].mockRejectedValueOnce(new Error('secret service-role key'));
      const run = { list: () => getSchoolsHandler(), get: () => getOneSchoolHandler(req, context()), create: () => postSchoolHandler(req), update: () => putSchoolHandler(req, context()), delete: () => deleteSchoolHandler(req, context()) };
      const response = await run[operation as keyof typeof run]();
      expect(response.status).toBe(500); expect(await response.text()).not.toContain('secret');
    });
    it.each([400, 404, 409] as const)('preserves typed mutation status %s', async (status) => {
      setAuthenticated();
      mocks.updateSchool.mockRejectedValueOnce(new SchoolError('Known error', status));
      expect((await putSchoolHandler(createRequest('http://localhost/api/admin/schools', { method: 'PUT', body: { name: 'School' } }), context())).status).toBe(status);
    });
    it('guards every handler before storage or JSON parsing', async () => {
      const req = createRequest('http://localhost/api/admin/schools', { method: 'POST', body: { name: 'School' } });
      const parse = vi.spyOn(req, 'json');
      for (const run of [() => getSchoolsHandler(req), () => postSchoolHandler(req), () => getOneSchoolHandler(req, context()), () => putSchoolHandler(req, context()), () => deleteSchoolHandler(req, context())]) expect((await run()).status).toBe(401);
      expect(parse).not.toHaveBeenCalled();
      for (const mock of [mocks.getSchools, mocks.getSchoolByIdAsync, mocks.createSchool, mocks.updateSchool, mocks.deleteSchool]) expect(mock).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/admin/schools', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools');
      const res = await getSchoolsHandler(req);
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.error).toMatch(/tidak valid/i);
    });

    it('returns list of schools for authenticated admin', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools');
      const res = await getSchoolsHandler(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(Array.isArray(json)).toBe(true);
      expect(json.length).toBe(2);
      expect(json[0].name).toBe('Sekolah Demo Cakrawala');
    });
  });

  describe('POST /api/admin/schools', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools', {
        method: 'POST',
        body: { name: 'SMA Katolik St. Louis 1' },
      });
      const res = await postSchoolHandler(req);
      expect(res.status).toBe(401);
    });

    it('rejects payload with missing or empty name', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools', {
        method: 'POST',
        body: { name: '   ', city: 'Surabaya' },
      });
      const res = await postSchoolHandler(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toMatch(/nama sekolah wajib diisi/i);
    });

    it('creates new school successfully for authenticated admin', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools', {
        method: 'POST',
        body: { name: 'SMA Petra 1 Surabaya', city: 'Surabaya' },
      });
      const res = await postSchoolHandler(req);
      expect(res.status).toBe(201);
      const json = await res.json();
      expect(json.name).toBe('SMA Petra 1 Surabaya');
      expect(mocks.createSchool).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'SMA Petra 1 Surabaya', city: 'Surabaya' })
      );
    });
  });

  describe('GET /api/admin/schools/[id]', () => {
    it('returns school details by ID', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools/school-cakrawala');
      const res = await getOneSchoolHandler(req, {
        params: Promise.resolve({ id: 'school-cakrawala' }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.name).toBe('Sekolah Demo Cakrawala');
    });

    it('returns 404 for non-existent school', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools/unknown-id');
      const res = await getOneSchoolHandler(req, {
        params: Promise.resolve({ id: 'unknown-id' }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/admin/schools/[id]', () => {
    it('updates school details successfully', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools/school-cakrawala', {
        method: 'PUT',
        body: { name: 'SMA Cakrawala Reborn', city: 'Sidoarjo' },
      });
      const res = await putSchoolHandler(req, {
        params: Promise.resolve({ id: 'school-cakrawala' }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(mocks.updateSchool).toHaveBeenCalledWith(
        'school-cakrawala',
        expect.objectContaining({ name: 'SMA Cakrawala Reborn', city: 'Sidoarjo' })
      );
    });
  });

  describe('DELETE /api/admin/schools/[id]', () => {
    it('handles foreign key / relational blocking with 409', async () => {
      setAuthenticated();
      mocks.deleteSchool.mockRejectedValueOnce(
        new SchoolError('Tidak dapat menghapus sekolah: masih terdapat 2 buku tahunan digital terkait.', 409)
      );
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools/school-cakrawala', {
        method: 'DELETE',
      });
      const res = await deleteSchoolHandler(req, {
        params: Promise.resolve({ id: 'school-cakrawala' }),
      });
      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.error).toMatch(/terdapat 2 buku tahunan digital/i);
    });

    it('deletes unused school successfully', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/schools/school-cakrawala', {
        method: 'DELETE',
      });
      const res = await deleteSchoolHandler(req, {
        params: Promise.resolve({ id: 'school-cakrawala' }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.message).toMatch(/berhasil dihapus/i);
    });
  });
});
