import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { PDFDocument } from 'pdf-lib';
const mocks = vi.hoisted(() => ({ put: vi.fn(), read: vi.fn(), remove: vi.fn(), configured: vi.fn(), client: vi.fn(), write: vi.fn(), mkdir: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('./r2-storage', async (original) => ({ ...await original<typeof import('./r2-storage')>(), putR2Object: mocks.put, readR2Object: mocks.read, deleteR2Object: mocks.remove }));
vi.mock('./auth', () => ({ getAdminIdentity: vi.fn(async () => ({ email: 'test@example.test' })), verifySessionToken: vi.fn(() => ({ email: 'test@example.test' })) }));
vi.mock('./supabase/server', () => ({ isServerSupabaseConfigured: mocks.configured, createAdminServiceClient: mocks.client, createServerSupabaseClient: mocks.client }));
vi.mock('node:fs/promises', () => ({ writeFile: mocks.write, mkdir: mocks.mkdir, unlink: mocks.remove }));
import { POST as imageUpload } from '@/app/api/admin/upload/route';
import { POST as arUpload } from '@/app/api/admin/ar/upload/route';
import { saveYearbookAsset, readYearbookAsset, deleteYearbookAsset } from './yearbook-assets';
import { saveYearbookPdf, readYearbookPdf, deleteYearbookPdf, validateYearbookPdfDescriptor } from './yearbook-pdf';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4//8/AAX+Av5Y8msOAAAAAElFTkSuQmCC', 'base64');
function request(file: File) {
  const body = new FormData(); body.set('file', file);
  return new NextRequest('http://localhost/upload', { method: 'POST', body });
}
beforeEach(() => {
  vi.resetAllMocks(); mocks.configured.mockReturnValue(true);
  vi.stubEnv('STORAGE_PROVIDER', 'r2'); vi.stubEnv('R2_ENDPOINT', 'https://test-account.r2.cloudflarestorage.com');
  vi.stubEnv('R2_ACCESS_KEY_ID', 'test-only'); vi.stubEnv('R2_SECRET_ACCESS_KEY', 'test-only');
  vi.stubEnv('R2_PUBLIC_BUCKET', 'test-public'); vi.stubEnv('R2_PRIVATE_BUCKET', 'test-private');
});
afterEach(() => vi.unstubAllEnvs());
it('uploads public admin images into public R2 while retaining response fields', async () => {
  const response = await imageUpload(request(new File([png], 'hello.png', { type: 'image/png' })));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ storage: 'r2', size: png.length, name: 'hello.png', url: expect.stringMatching(/^\/uploads\/r2\/media\/[a-f0-9-]+\.png$/) });
  expect(mocks.put).toHaveBeenCalledWith('public', expect.stringMatching(/^media\//), png, 'image/png', 'IMAGE');
  expect(mocks.client).not.toHaveBeenCalled(); expect(mocks.write).not.toHaveBeenCalled();
});
it('uploads validated AR assets retaining kind and content type', async () => {
  const bytes = Buffer.from('{"asset":{"version":"2.0"}}');
  const response = await arUpload(request(new File([bytes], 'model.gltf')));
  expect(response.status).toBe(201);
  expect(await response.json()).toMatchObject({ storage: 'r2', kind: 'model', contentType: 'model/gltf+json', size: bytes.length });
  expect(mocks.put).toHaveBeenCalledWith('public', expect.stringMatching(/^ar\//), bytes, 'model/gltf+json', 'MODEL');
  expect(mocks.client).not.toHaveBeenCalled();
});
it('public upload errors do not fall back or leak provider internals', async () => {
  mocks.put.mockRejectedValue(new Error('secret-provider-detail'));
  const response = await imageUpload(request(new File([png], 'image.png', { type: 'image/png' })));
  expect(response.status).toBe(503); expect(JSON.stringify(await response.json())).not.toContain('secret-provider-detail');
  expect(mocks.client).not.toHaveBeenCalled(); expect(mocks.write).not.toHaveBeenCalled();
  const ar = await arUpload(request(new File(['{"asset":{"version":"2.0"}}'], 'a.gltf')));
  expect(ar.status).toBe(503); expect(mocks.write).not.toHaveBeenCalled();
});
it('keeps private image URLs same-book and routes marked files to R2 for read/delete', async () => {
  const result = await saveYearbookAsset('book-1', new File([png], 'photo.png', { type: 'image/png' }));
  expect(result.storage).toBe('r2'); expect(result.name).toMatch(/^r2-[a-f0-9-]+\.png$/);
  expect(result.url).toBe('/api/yearbooks/book-1/assets/' + result.name);
  expect(mocks.put).toHaveBeenCalledWith('private', 'book-1/' + result.name, png, 'image/png', 'IMAGE');
  mocks.read.mockResolvedValue(png);
  expect(await readYearbookAsset('book-1', result.name)).toMatchObject({ bytes: png, contentType: 'image/png' });
  expect(await deleteYearbookAsset('book-1', result.name)).toBe(true);
  expect(mocks.remove).toHaveBeenCalledWith('private', 'book-1/' + result.name);
  expect(mocks.client).not.toHaveBeenCalled();
});
it('retains exact PDF descriptor schema with R2 read/delete and existing deep validation', async () => {
  const doc = await PDFDocument.create(); doc.addPage(); const bytes = Buffer.from(await doc.save());
  const pdf = await saveYearbookPdf('book-1', new File([bytes], 'memory.pdf', { type: 'application/pdf' }));
  expect(pdf.filename).toMatch(/^r2-[a-f0-9-]+\.pdf$/); expect(pdf.pageCount).toBe(1);
  expect(() => validateYearbookPdfDescriptor('book-1', pdf)).not.toThrow();
  expect(Object.keys(pdf).sort()).toEqual(['filename', 'originalName', 'pageCount', 'size', 'url']);
  mocks.read.mockResolvedValue(bytes); expect(await readYearbookPdf('book-1', pdf.filename)).toEqual(bytes);
  await deleteYearbookPdf('book-1', pdf);
  expect(mocks.remove).toHaveBeenCalledWith('private', 'book-1/' + pdf.filename);
  expect(mocks.client).not.toHaveBeenCalled();
});
it('does not send malformed private images/PDFs to any provider', async () => {
  await expect(saveYearbookAsset('book-1', new File([png.subarray(0, 20)], 'x.png', { type: 'image/png' }))).rejects.toThrow();
  await expect(saveYearbookPdf('book-1', new File(['%PDF-1.7\n%%EOF'], 'x.pdf', { type: 'application/pdf' }))).rejects.toThrow();
  expect(mocks.put).not.toHaveBeenCalled(); expect(mocks.client).not.toHaveBeenCalled();
});
it('preserves legacy private readers even with R2 selected', async () => {
  mocks.client.mockReturnValue(null);
  await expect(readYearbookAsset('book-1', '11111111-1111-4111-8111-111111111111.png')).rejects.toThrow();
  expect(mocks.client).toHaveBeenCalled(); expect(mocks.read).not.toHaveBeenCalled();
});
