import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getTestimonialsHandler, POST as postTestimonialHandler } from './route';
import {
  GET as getOneTestimonialHandler,
  PUT as putTestimonialHandler,
  DELETE as deleteTestimonialHandler,
} from './[id]/route';

const sampleTestimonials = [
  {
    id: 'test-1',
    author: 'Nabila Azzahra',
    role: 'Ketua Panitia Buku Tahunan',
    school: 'SMAN 5 Surabaya',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    quote: 'Keren parah.',
    year: 2025,
  },
];

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  listAdminTestimonials: vi.fn(),
  getAdminTestimonialById: vi.fn(),
  createAdminTestimonial: vi.fn(),
  updateAdminTestimonial: vi.fn(),
  deleteAdminTestimonial: vi.fn(),
}));

vi.mock('@/lib/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/auth')>()),
  getAdminIdentity: mocks.identity,
}));

vi.mock('@/lib/testimonials-admin', () => ({
  listAdminTestimonials: mocks.listAdminTestimonials,
  getAdminTestimonialById: mocks.getAdminTestimonialById,
  createAdminTestimonial: mocks.createAdminTestimonial,
  updateAdminTestimonial: mocks.updateAdminTestimonial,
  deleteAdminTestimonial: mocks.deleteAdminTestimonial,
}));

describe('Admin Testimonials API Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.identity.mockResolvedValue(null);
    mocks.listAdminTestimonials.mockResolvedValue([...sampleTestimonials]);
    mocks.getAdminTestimonialById.mockImplementation(async (id: string) =>
      sampleTestimonials.find((t) => t.id === id) ?? null,
    );
    mocks.createAdminTestimonial.mockImplementation(async (item: Record<string, unknown>) => ({
      ...item,
      id: 'test-new-123',
    }));
    mocks.updateAdminTestimonial.mockImplementation(async (id: string) => ({
      updated: id === 'test-1',
      changed: id === 'test-1',
    }));
    mocks.deleteAdminTestimonial.mockImplementation(async (id: string) => {
      return id === 'test-1';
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

  describe('GET /api/admin/testimonials', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials');
      const res = await getTestimonialsHandler(req);
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.error).toMatch(/tidak valid/i);
    });

    it('returns list of testimonials for authenticated admin', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials');
      const res = await getTestimonialsHandler(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(Array.isArray(json)).toBe(true);
      expect(json.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/admin/testimonials', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials', {
        method: 'POST',
        body: { author: 'Test' },
      });
      const res = await postTestimonialHandler(req);
      expect(res.status).toBe(401);
    });

    it('rejects payload with missing author', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials', {
        method: 'POST',
        body: {
          role: 'Ketua Panitia',
          school: 'SMAN 1 Test',
          quote: 'Bagus sekali!',
          rating: 5,
          year: 2024,
        },
      });
      const res = await postTestimonialHandler(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toMatch(/Nama klien/i);
    });

    it('rejects payload with invalid rating', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials', {
        method: 'POST',
        body: {
          author: 'Amanda',
          role: 'Ketua Panitia',
          school: 'SMAN 1 Test',
          quote: 'Bagus sekali!',
          rating: 6, // invalid > 5
          year: 2024,
        },
      });
      const res = await postTestimonialHandler(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toMatch(/Rating harus berupa angka/i);
    });

    it('creates a new testimonial with 201 status', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials', {
        method: 'POST',
        body: {
          author: 'Budi Santoso',
          role: 'Ketua OSIS',
          school: 'SMAN 5 Surabaya',
          quote: 'Pelayanan cepat dan ramah, hasil cetak buku tahunan sangat tajam.',
          rating: 5,
          year: 2024,
        },
      });
      const res = await postTestimonialHandler(req);
      expect(res.status).toBe(201);
      const json = await res.json();
      expect(json.id).toBeDefined();
      expect(json.author).toBe('Budi Santoso');
      expect(json.school).toBe('SMAN 5 Surabaya');
      expect(json.rating).toBe(5);
    });
  });

  describe('GET /api/admin/testimonials/[id]', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/test-1');
      const res = await getOneTestimonialHandler(req, {
        params: Promise.resolve({ id: 'test-1' }),
      });
      expect(res.status).toBe(401);
    });

    it('returns 404 for non-existent id', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/non-existent-id');
      const res = await getOneTestimonialHandler(req, {
        params: Promise.resolve({ id: 'non-existent-id' }),
      });
      expect(res.status).toBe(404);
    });

    it('returns testimonial detail for existing id', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/test-1');
      const res = await getOneTestimonialHandler(req, {
        params: Promise.resolve({ id: 'test-1' }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.id).toBe('test-1');
    });
  });

  describe('PUT /api/admin/testimonials/[id]', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/test-1', {
        method: 'PUT',
        body: { quote: 'Updated' },
      });
      const res = await putTestimonialHandler(req, {
        params: Promise.resolve({ id: 'test-1' }),
      });
      expect(res.status).toBe(401);
    });

    it('returns 404 when updating non-existent testimonial', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/non-existent-id', {
        method: 'PUT',
        body: { quote: 'Updated' },
      });
      const res = await putTestimonialHandler(req, {
        params: Promise.resolve({ id: 'non-existent-id' }),
      });
      expect(res.status).toBe(404);
    });

    it.each([{}, { avatar: '' }, { unknown_field: 'x' }])(
      'rejects a payload that yields no updates (%j) with 400 without calling the store',
      async (body) => {
        setAuthenticated();
        const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/test-1', {
          method: 'PUT',
          body,
        });
        const res = await putTestimonialHandler(req, {
          params: Promise.resolve({ id: 'test-1' }),
        });
        expect(res.status).toBe(400);
        expect(mocks.updateAdminTestimonial).not.toHaveBeenCalled();
      },
    );

    it('never leaks raw error messages in 500 responses', async () => {
      setAuthenticated();
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      mocks.updateAdminTestimonial.mockRejectedValueOnce(new Error('relation "secret_table" does not exist'));
      const res = await putTestimonialHandler(
        createRequest('http://127.0.0.1:3000/api/admin/testimonials/test-1', {
          method: 'PUT',
          body: { quote: 'Ulasan baru.' },
        }),
        { params: Promise.resolve({ id: 'test-1' }) },
      );
      expect(res.status).toBe(500);
      expect(JSON.stringify(await res.json())).not.toContain('secret_table');
    });

    it('successfully updates an existing testimonial', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/test-1', {
        method: 'PUT',
        body: { quote: 'Ulasan baru yang telah diperbarui dengan akurat.' },
      });
      const res = await putTestimonialHandler(req, {
        params: Promise.resolve({ id: 'test-1' }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
    });
  });

  describe('DELETE /api/admin/testimonials/[id]', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/test-1', {
        method: 'DELETE',
      });
      const res = await deleteTestimonialHandler(req, {
        params: Promise.resolve({ id: 'test-1' }),
      });
      expect(res.status).toBe(401);
    });

    it('returns 404 when deleting non-existent testimonial', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/testimonials/non-existent-999', {
        method: 'DELETE',
      });
      const res = await deleteTestimonialHandler(req, {
        params: Promise.resolve({ id: 'non-existent-999' }),
      });
      expect(res.status).toBe(404);
    });
  });
});
