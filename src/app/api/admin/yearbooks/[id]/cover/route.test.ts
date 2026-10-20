import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST, PUT, DELETE } from './route';

const mocks = vi.hoisted(() => ({
  admin: vi.fn(),
  getYearbookById: vi.fn(),
  updateYearbook: vi.fn(),
  saveYearbookAsset: vi.fn(),
  deleteYearbookAsset: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
  getAdminIdentity: mocks.admin,
}));

vi.mock('@/lib/yearbook-management', () => ({
  getYearbookById: mocks.getYearbookById,
  updateYearbook: mocks.updateYearbook,
}));

vi.mock('@/lib/yearbook-assets', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/yearbook-assets')>();
  return {
    ...actual,
    saveYearbookAsset: mocks.saveYearbookAsset,
    deleteYearbookAsset: mocks.deleteYearbookAsset,
  };
});

const mockBook = {
  id: 'yb-sample-123',
  title: 'Buku Kenangan 2026',
  slug: 'buku-kenangan-2026',
  schoolId: 'school-cakrawala',
  schoolName: 'Sekolah Demo Cakrawala',
  isPublished: true,
  coverImage: '/api/yearbooks/yb-sample-123/assets/old-cover.jpg',
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.admin.mockResolvedValue({ id: 'admin-1' });
  mocks.getYearbookById.mockResolvedValue(mockBook);
  mocks.updateYearbook.mockImplementation(async (id, data) => ({
    ...mockBook,
    ...data,
    id,
  }));
  mocks.saveYearbookAsset.mockResolvedValue({
    url: '/api/yearbooks/yb-sample-123/assets/new-cover.jpg',
    filename: 'new-cover.jpg',
    size: 2048,
    mime: 'image/jpeg',
  });
  mocks.deleteYearbookAsset.mockResolvedValue(true);
});

describe('Admin Yearbook Cover API (/api/admin/yearbooks/[id]/cover)', () => {
  describe('GET', () => {
    it('rejects unauthenticated requests with 401', async () => {
      mocks.admin.mockResolvedValueOnce(null);
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover');
      const res = await GET(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(401);
    });

    it('returns 404 if yearbook does not exist', async () => {
      mocks.getYearbookById.mockResolvedValueOnce(null);
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover');
      const res = await GET(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(404);
    });

    it('returns coverImage information for an existing yearbook', async () => {
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover');
      const res = await GET(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toEqual({ coverImage: '/api/yearbooks/yb-sample-123/assets/old-cover.jpg' });
    });
  });

  describe('POST / PUT (Upload / Replace Cover)', () => {
    it('rejects unauthenticated requests with 401', async () => {
      mocks.admin.mockResolvedValueOnce(null);
      const form = new FormData();
      form.set('cover', new File(['img'], 'cover.jpg', { type: 'image/jpeg' }));
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'POST',
        body: form,
      });
      const res = await POST(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(401);
    });

    it('rejects requests without a file', async () => {
      const form = new FormData();
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'POST',
        body: form,
      });
      const res = await POST(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(400);
    });

    it('rejects invalid file types', async () => {
      const form = new FormData();
      form.set('cover', new File(['text'], 'file.txt', { type: 'text/plain' }));
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'POST',
        body: form,
      });
      const res = await POST(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(400);
    });

    it('successfully uploads and replaces cover image', async () => {
      const form = new FormData();
      form.set('cover', new File(['image-binary'], 'new.jpg', { type: 'image/jpeg' }));
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'POST',
        body: form,
      });
      const res = await POST(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toMatchObject({
        id: 'yb-sample-123',
        coverImage: '/api/yearbooks/yb-sample-123/assets/new-cover.jpg',
      });

      expect(mocks.saveYearbookAsset).toHaveBeenCalledWith('yb-sample-123', expect.any(File));
      // Should delete old cover asset
      expect(mocks.deleteYearbookAsset).toHaveBeenCalledWith('yb-sample-123', 'old-cover.jpg');
      expect(mocks.updateYearbook).toHaveBeenCalledWith('yb-sample-123', {
        coverImage: '/api/yearbooks/yb-sample-123/assets/new-cover.jpg',
      });
    });

    it('supports PUT method identically', async () => {
      const form = new FormData();
      form.set('cover', new File(['image-binary'], 'new.jpg', { type: 'image/jpeg' }));
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'PUT',
        body: form,
      });
      const res = await PUT(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toMatchObject({
        id: 'yb-sample-123',
        coverImage: '/api/yearbooks/yb-sample-123/assets/new-cover.jpg',
      });
    });
  });

  describe('DELETE (Remove Cover)', () => {
    it('rejects unauthenticated requests with 401', async () => {
      mocks.admin.mockResolvedValueOnce(null);
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'DELETE',
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(401);
    });

    it('returns 404 if yearbook does not exist', async () => {
      mocks.getYearbookById.mockResolvedValueOnce(null);
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'DELETE',
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(404);
    });

    it('deletes existing custom cover asset and resets coverImage', async () => {
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'DELETE',
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toMatchObject({
        id: 'yb-sample-123',
        coverImage: '',
      });

      expect(mocks.deleteYearbookAsset).toHaveBeenCalledWith('yb-sample-123', 'old-cover.jpg');
      expect(mocks.updateYearbook).toHaveBeenCalledWith('yb-sample-123', {
        coverImage: '',
      });
    });

    it('succeeds even if yearbook already has no coverImage', async () => {
      mocks.getYearbookById.mockResolvedValueOnce({
        ...mockBook,
        coverImage: undefined,
      });
      const req = new NextRequest('http://localhost/api/admin/yearbooks/yb-sample-123/cover', {
        method: 'DELETE',
      });
      const res = await DELETE(req, { params: Promise.resolve({ id: 'yb-sample-123' }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toMatchObject({
        id: 'yb-sample-123',
        coverImage: '',
      });
      expect(mocks.deleteYearbookAsset).not.toHaveBeenCalled();
    });
  });
});
