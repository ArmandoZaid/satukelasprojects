import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { NextRequest } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getYearbookById, type YearbookRecord } from '@/lib/yearbook-management';
import { POST } from './route';

vi.mock('@/lib/auth', () => ({ getAdminIdentity: vi.fn() }));
vi.mock('@/lib/yearbook-management', () => ({ getYearbookById: vi.fn() }));

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4//8/AAX+Av5Y8msOAAAAAElFTkSuQmCC', 'base64');
const context = { params: Promise.resolve({ id: 'yb-school-2026' }) };
let directory: string;

function request() {
  const body = new FormData();
  body.set('file', new File([PNG], '../../spoof.html', { type: 'image/png' }));
  return new NextRequest('http://localhost/api/admin/yearbooks/yb-school-2026/assets', { method: 'POST', body });
}

beforeEach(async () => {
  vi.clearAllMocks();
  directory = await mkdtemp(join(process.cwd(), '.satukelas-data-test-private-route-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
  vi.mocked(getAdminIdentity).mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
  vi.mocked(getYearbookById).mockResolvedValue({ id: 'yb-school-2026' } as YearbookRecord);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true, force: true });
});

describe('private admin yearbook uploads', () => {
  it('rejects a non-admin identity even if a local admin cookie is present', async () => {
    vi.mocked(getAdminIdentity).mockResolvedValue(null);
    const req = request();
    req.headers.set('cookie', 'satukelas_admin_session=old-local-session');
    const parse = vi.spyOn(req, 'formData');
    const response = await POST(req, context);
    expect(response.status).toBe(401);
    expect(getYearbookById).not.toHaveBeenCalled();
    expect(parse).not.toHaveBeenCalled();
  });

  it('requires an existing book before reading the upload body', async () => {
    vi.mocked(getYearbookById).mockResolvedValue(null);
    const req = request();
    const parse = vi.spyOn(req, 'formData');
    expect((await POST(req, context)).status).toBe(404);
    expect(parse).not.toHaveBeenCalled();
  });

  it.each(['oversized', 'negative', 'invalid'])('rejects a %s content-length before parsing', async (mode) => {
    const req = request();
    req.headers.set('content-length', mode === 'oversized' ? String(3 * 1024 * 1024 + 64 * 1024 + 1) : mode === 'negative' ? '-1' : 'abc');
    const parse = vi.spyOn(req, 'formData');
    expect((await POST(req, context)).status).toBe(mode === 'oversized' ? 413 : 400);
    expect(parse).not.toHaveBeenCalled();
  });

  it.each(['missing', 'text', 'empty', 'spoofed', 'mismatch', 'oversized', 'malformed'])('rejects %s upload input with a sanitized error', async (mode) => {
    const body = new FormData();
    if (mode === 'text') body.set('file', 'not a file');
    if (!['missing', 'text'].includes(mode)) {
      const bytes = mode === 'empty' ? Buffer.alloc(0) : mode === 'spoofed' ? Buffer.from('GIF89a<script>;') : mode === 'oversized' ? Buffer.alloc(3 * 1024 * 1024 + 1) : PNG;
      body.set('file', new File([bytes], 'file.png', { type: mode === 'mismatch' ? 'image/jpeg' : 'image/png' }));
    }
    const req = mode === 'malformed'
      ? new NextRequest('http://localhost/api/admin/yearbooks/yb-school-2026/assets', { method: 'POST', body: 'not multipart' })
      : new NextRequest('http://localhost/api/admin/yearbooks/yb-school-2026/assets', { method: 'POST', body });
    const response = await POST(req, context);
    expect(response.status).toBe(mode === 'oversized' ? 413 : 400);
    expect((await response.json()).error).toEqual(expect.any(String));
    expect(response.headers.get('cache-control')).toContain('no-store');
  });

  it('persists a verified image for an existing book and returns its canonical URL', async () => {
    const response = await POST(request(), context);
    expect(response.status).toBe(201);
    const result = await response.json();
    expect(result).toEqual({
      url: expect.stringMatching(/^\/api\/yearbooks\/yb-school-2026\/assets\/[0-9a-f-]{36}\.png$/),
      name: expect.stringMatching(/^[0-9a-f-]{36}\.png$/),
      size: PNG.length,
      storage: 'local',
    });
    expect(await readFile(join(directory, 'private-yearbooks', 'yb-school-2026', result.name))).toEqual(PNG);
    expect(getAdminIdentity).toHaveBeenCalledOnce();
    expect(getYearbookById).toHaveBeenCalledWith('yb-school-2026');
  });
});
