import { describe, expect, it, vi, beforeEach, afterEach, afterAll } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from './route';
import { signSessionToken } from '@/lib/auth';
import { promises as fs } from 'fs';
import path from 'path';

describe('Admin Media Upload API (/api/admin/upload)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('ADMIN_EMAIL', 'admin@satukelasprojects.com');
    vi.stubEnv('ADMIN_SESSION_SECRET', 'test-secret-super-long-secure-and-random-32-chars');
  });

  afterEach(() => vi.unstubAllEnvs());

  afterAll(async () => {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    try {
      const files = await fs.readdir(uploadDir);
      for (const file of files) {
        if (file.includes('test-photo.png')) {
          await fs.unlink(path.join(uploadDir, file));
        }
      }
    } catch {
      // ignore
    }
  });

  const createAuthenticatedRequest = (formData: FormData) => {
    const validToken = signSessionToken({
      email: 'admin@satukelasprojects.com',
    });

    const req = new NextRequest('http://127.0.0.1:3000/api/admin/upload', {
      method: 'POST',
      body: formData,
    });
    req.cookies.set('satukelas_admin_session', validToken);
    return req;
  };

  it('rejects unauthenticated requests with 401', async () => {
    const formData = new FormData();
    const req = new NextRequest('http://127.0.0.1:3000/api/admin/upload', {
      method: 'POST',
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toContain('Sesi admin tidak valid');
  });

  it('rejects request with missing file with 400', async () => {
    const formData = new FormData();
    const req = createAuthenticatedRequest(formData);

    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain('File tidak ditemukan');
  });

  it('rejects file larger than 3 MB with 400', async () => {
    const formData = new FormData();
    // 3.5 MB buffer
    const largeBlob = new Blob([new Uint8Array(3.5 * 1024 * 1024)], { type: 'image/jpeg' });
    formData.append('file', largeBlob, 'large-test.jpg');

    const req = createAuthenticatedRequest(formData);
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain('melebihi batas maksimal 3 MB');
  });

  it('rejects non-image MIME types with 400', async () => {
    const formData = new FormData();
    const pdfBlob = new Blob(['sample pdf content'], { type: 'application/pdf' });
    formData.append('file', pdfBlob, 'document.pdf');

    const req = createAuthenticatedRequest(formData);
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain('Format gambar tidak didukung');
  });

  it('rejects spoofed mime types with invalid magic bytes with 400', async () => {
    const formData = new FormData();
    // Non-image payload with spoofed MIME
    const fakeBlob = new Blob(['<html><body>malicious</body></html>'], { type: 'image/png' });
    formData.append('file', fakeBlob, 'malicious.html');

    const req = createAuthenticatedRequest(formData);
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain('tidak sesuai dengan format gambar raster');
  });

  it('successfully processes valid image with real magic bytes and returns url', async () => {
    const formData = new FormData();
    // Real PNG magic bytes header: 89 50 4E 47 0D 0A 1A 0A
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const validImageBlob = new Blob([pngHeader], { type: 'image/png' });
    formData.append('file', validImageBlob, 'test-photo.png');

    const req = createAuthenticatedRequest(formData);
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.url).toBeDefined();
    expect(typeof body.url).toBe('string');
    expect(body.url).toMatch(/\.png$/);
  });
});
