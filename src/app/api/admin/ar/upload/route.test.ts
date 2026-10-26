import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from './route';
const mocks = vi.hoisted(() => ({ admin: vi.fn(), configured: vi.fn(), client: vi.fn(), mkdir: vi.fn(), write: vi.fn(), upload: vi.fn(), url: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.admin }));
vi.mock('@/lib/supabase/server', () => ({ isServerSupabaseConfigured: mocks.configured, createAdminServiceClient: mocks.client }));
vi.mock('node:fs/promises', () => ({ mkdir: mocks.mkdir, writeFile: mocks.write }));
const bytes = Buffer.from(JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [] }] }));
function request(name = 'model.gltf', data: BlobPart = bytes) {
  const form = new FormData(); form.set('file', new File([data], name, { type: 'application/octet-stream' }));
  return new NextRequest('http://localhost/api/admin/ar/upload', { method: 'POST', body: form });
}
beforeEach(() => {
  vi.resetAllMocks(); mocks.admin.mockResolvedValue({ email: 'admin@example.test', provider: 'supabase' });
  mocks.configured.mockReturnValue(false);
  mocks.mkdir.mockResolvedValue(undefined); mocks.write.mockResolvedValue(undefined);
  mocks.upload.mockResolvedValue({ error: null }); mocks.url.mockReturnValue({ data: { publicUrl: 'https://cdn.example.test/ar/file.gltf' } });
  mocks.client.mockReturnValue({ storage: { from: vi.fn(() => ({ upload: mocks.upload, getPublicUrl: mocks.url })) } });
});
describe('authenticated AR uploads', () => {
  it('authenticates before parsing multipart', async () => {
    mocks.admin.mockResolvedValue(null); const req = request(); const parse = vi.spyOn(req, 'formData');
    expect((await POST(req)).status).toBe(401); expect(parse).not.toHaveBeenCalled(); expect(mocks.write).not.toHaveBeenCalled();
  });
  it('accepts the same Supabase admin identity as CRUD and writes a sanitized local filename', async () => {
    const response = await POST(request('../../danger.gltf')); const body = await response.json();
    expect(response.status).toBe(201); expect(body.url).toMatch(/^\/uploads\/ar\/[a-f0-9-]+\.gltf$/);
    expect(body).toMatchObject({ storage: 'local', kind: 'model', size: bytes.length }); expect(mocks.write).toHaveBeenCalledOnce();
    expect(mocks.write.mock.calls[0][2]).toMatchObject({ flag: 'wx' });
  });
  it('rejects malformed multipart with 400', async () => {
    const req = new NextRequest('http://localhost/upload', { method: 'POST', body: 'broken' });
    expect((await POST(req)).status).toBe(400);
  });
  it('rejects missing file', async () => {
    const form = new FormData(); form.set('file', 'not a file');
    expect((await POST(new NextRequest('http://localhost/upload', { method: 'POST', body: form }))).status).toBe(400);
  });
  it('rejects spoofed content before persistence', async () => {
    expect((await POST(request('bad.glb', '<script>bad</script>'))).status).toBe(400);
    expect(mocks.write).not.toHaveBeenCalled(); expect(mocks.client).not.toHaveBeenCalled();
  });
  it('uploads verified content through the service role in cloud mode', async () => {
    mocks.configured.mockReturnValue(true); const response = await POST(request());
    expect(response.status).toBe(201); expect(await response.json()).toMatchObject({ storage: 'supabase', url: 'https://cdn.example.test/ar/file.gltf' });
    expect(mocks.upload.mock.calls[0][2]).toMatchObject({ contentType: 'model/gltf+json', upsert: false }); expect(mocks.write).not.toHaveBeenCalled();
  });
  it.each(['missing client', 'storage error', 'no public URL', 'network exception'])('fails closed on %s without writing locally or exposing internals', async (failure) => {
    mocks.configured.mockReturnValue(true);
    if (failure === 'missing client') mocks.client.mockReturnValue(null);
    if (failure === 'storage error') mocks.upload.mockResolvedValue({ error: { message: 'private error' } });
    if (failure === 'no public URL') mocks.url.mockReturnValue({ data: {} });
    if (failure === 'network exception') mocks.upload.mockRejectedValue(new Error('private error'));
    const response = await POST(request()); expect(response.status).toBe(503);
    expect(JSON.stringify(await response.json())).not.toContain('private error'); expect(mocks.write).not.toHaveBeenCalled(); expect(mocks.mkdir).not.toHaveBeenCalled();
  });
  it('rejects a request declared larger than the maximum before parsing', async () => {
    const req = request(); req.headers.set('content-length', String(60 * 1024 * 1024)); const parse = vi.spyOn(req, 'formData');
    expect((await POST(req)).status).toBe(413); expect(parse).not.toHaveBeenCalled();
  });
});
