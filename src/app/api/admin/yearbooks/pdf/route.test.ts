import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from './route';
import { MAX_YEARBOOK_PDF_REQUEST_BYTES } from '@/lib/yearbook-pdf-shared';
import { MAX_UPLOAD_IMAGE_BYTES } from '@/lib/media-upload';

const MAX_TOTAL_REQUEST_BYTES = MAX_YEARBOOK_PDF_REQUEST_BYTES + MAX_UPLOAD_IMAGE_BYTES;

const mocks = vi.hoisted(() => ({
  admin: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  get: vi.fn(),
  getSchoolByIdAsync: vi.fn(),
  saveAsset: vi.fn(),
  deleteAsset: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.admin }));
vi.mock('@/lib/schools', () => ({ getSchoolByIdAsync: mocks.getSchoolByIdAsync }));
vi.mock('@/lib/yearbook-pdf', async (load) => ({ ...await load<typeof import('@/lib/yearbook-pdf')>(), saveYearbookPdf: mocks.save, deleteYearbookPdf: mocks.remove }));
vi.mock('@/lib/yearbook-management', () => ({ createYearbook: mocks.create, updateYearbook: mocks.update, getYearbookById: mocks.get }));
vi.mock('@/lib/yearbook-assets', () => ({ saveYearbookAsset: mocks.saveAsset, deleteYearbookAsset: mocks.deleteAsset }));
const filename = '00000000-0000-4000-8000-000000000000.pdf';
const oldPdf = { url: `/api/yearbooks/yb-existing/pdf/${filename}`, filename, originalName: 'Lama 2025.pdf', pageCount: 1, size: 100 };
const book = { id: 'yb-existing', slug: 'keep-my-slug', schoolId: 'school-cakrawala', isPublished: false, pdf: oldPdf };
function request(values: Record<string, unknown> = {}, includeFile = true) {
  const form = new FormData(); form.set('schoolId', 'school-cakrawala');
  if (includeFile) form.set('file', new File(['%PDF-1.7'], 'Kenangan_2026.pdf', { type: 'application/pdf' }));
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) form.set(key, String(value));
  }
  return new NextRequest('http://localhost/api/admin/yearbooks/pdf', { method: 'POST', body: form });
}
beforeEach(() => {
  vi.clearAllMocks(); mocks.admin.mockResolvedValue({ id: 'admin' });
  mocks.getSchoolByIdAsync.mockImplementation(async (id: string) => {
    if (id === 'school-cakrawala') return { id: 'school-cakrawala', name: 'Sekolah Demo Cakrawala', slug: 'sekolah-demo-cakrawala', city: 'Surabaya' };
    if (id === 'school-arunika') return { id: 'school-arunika', name: 'Sekolah Demo Arunika', slug: 'sekolah-demo-arunika', city: 'Surabaya' };
    return undefined;
  });
  mocks.save.mockImplementation(async (id) => ({ ...oldPdf, url: `/api/yearbooks/${id}/pdf/${filename}`, originalName: 'Kenangan_2026.pdf' }));
  mocks.remove.mockResolvedValue(undefined); mocks.create.mockImplementation(async (input) => input);
  mocks.get.mockResolvedValue(book); mocks.update.mockImplementation(async (id, input) => ({ ...book, ...input, id }));
  mocks.saveAsset.mockImplementation(async (bookId) => ({ url: `/api/yearbooks/${bookId}/assets/cover.jpg`, filename: 'cover.jpg', size: 1024, mime: 'image/jpeg' }));
  mocks.deleteAsset.mockResolvedValue(true);
});

describe('admin PDF-only upload', () => {
  it.each([{ schoolId: 'unknown' }, { schoolId: '' }, { forbiddenField: 'Custom' }, { pages: '[]' }, { pdf: '{}' }, { schoolName: 'Spoof' }, { yearbookId: '../escape' }])('rejects invalid or custom fields %j before storage', async (values) => {
    expect((await POST(request(values))).status).toBe(400);
    expect(mocks.save).not.toHaveBeenCalled();
  });
  it('rejects missing files, duplicates and malformed multipart', async () => {
    expect((await POST(request({}, false))).status).toBe(400);
    const duplicate = new FormData(); duplicate.append('schoolId', 'school-cakrawala'); duplicate.append('schoolId', 'school-arunika'); duplicate.append('file', new File(['x'], 'x.pdf'));
    expect((await POST(new NextRequest('http://localhost/api/admin/yearbooks/pdf', { method: 'POST', body: duplicate }))).status).toBe(400);
    expect((await POST(new NextRequest('http://localhost/api/admin/yearbooks/pdf', { method: 'POST', body: 'bad', headers: { 'content-type': 'multipart/form-data; boundary=x' } }))).status).toBe(400);
  });
  it('bounds content-length and chunked requests before formData is invoked', async () => {
    const req = request(); req.headers.set('content-length', String(MAX_TOTAL_REQUEST_BYTES + 1));
    const parse = vi.spyOn(req, 'formData');
    expect((await POST(req)).status).toBe(413); expect(parse).not.toHaveBeenCalled();
    let count = 0; const cancel = vi.fn();
    const body = new ReadableStream({ pull(c) { count++; c.enqueue(new Uint8Array(1024 * 1024)); }, cancel });
    const chunked = new NextRequest('http://localhost/api/admin/yearbooks/pdf', { method: 'POST', body, headers: { 'content-type': 'multipart/form-data; boundary=x' }, duplex: 'half' } as ConstructorParameters<typeof NextRequest>[1]);
    const chunkedParse = vi.spyOn(chunked, 'formData');
    expect((await POST(chunked)).status).toBe(413); expect(chunkedParse).not.toHaveBeenCalled(); expect(cancel).toHaveBeenCalledOnce(); expect(count).toBeLessThanOrEqual(57);
    expect(mocks.save).not.toHaveBeenCalled();
  });
  it('replaces a same-school PDF while retaining id, slug, publication and assignments', async () => {
    const result = await POST(request({ yearbookId: book.id }));
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({ id: book.id, slug: book.slug, isPublished: false, title: 'Kenangan 2026', pages: [], pdf: { originalName: 'Kenangan_2026.pdf' } });
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.save.mock.calls[0][0]).toBe(book.id);
    expect(mocks.update.mock.calls[0][1]).not.toHaveProperty('slug');
    expect(mocks.update.mock.calls[0][1]).not.toHaveProperty('isPublished');
    expect(mocks.remove).toHaveBeenCalledWith(book.id, oldPdf);
    expect(mocks.update.mock.invocationCallOrder[0]).toBeLessThan(mocks.remove.mock.invocationCallOrder[0]);
  });
  it.each([null, { ...book, schoolId: 'school-arunika' }])('rejects missing or cross-school replacement %j before saving', async (existing) => {
    mocks.get.mockResolvedValue(existing);
    expect((await POST(request({ yearbookId: book.id }))).status).toBe(404);
    expect(mocks.save).not.toHaveBeenCalled();
  });
  it.each(['create', 'update'])('rolls back the new PDF on %s persistence failure without deleting old bytes', async (mode) => {
    mocks[mode as 'create' | 'update'].mockRejectedValue(new Error('secret connection details'));
    const result = await POST(request(mode === 'update' ? { yearbookId: book.id } : {}));
    expect(result.status).toBe(500);
    expect(await result.text()).not.toContain('secret');
    const [id] = mocks.save.mock.calls[0];
    expect(mocks.remove).toHaveBeenCalledTimes(1);
    expect(mocks.remove).toHaveBeenCalledWith(id, expect.objectContaining({ originalName: 'Kenangan_2026.pdf' }));
  });
  it('treats a vanished update target as failure and rolls back', async () => {
    mocks.update.mockResolvedValue(null);
    expect((await POST(request({ yearbookId: book.id }))).status).toBe(500);
    expect(mocks.remove).toHaveBeenCalledOnce();
  });
  it('does not undo a persisted replacement if old-file deletion fails', async () => {
    mocks.remove.mockRejectedValue(new Error('secret'));
    expect((await POST(request({ yearbookId: book.id }))).status).toBe(200);
    expect(mocks.remove).toHaveBeenCalledOnce();
  });
  it('sanitizes authentication and storage failures without leaking details', async () => {
    mocks.admin.mockRejectedValueOnce(new Error('secret auth'));
    let result = await POST(request());
    expect(result.status).toBe(500); expect(await result.text()).not.toContain('secret');
    mocks.save.mockRejectedValueOnce(new Error('secret disk'));
    result = await POST(request()); expect(result.status).toBe(500); expect(await result.text()).not.toContain('secret');
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it('authenticates before touching the request body', async () => {
    mocks.admin.mockResolvedValue(null);
    const req = request(); const read = vi.spyOn(req, 'formData'); const reader = vi.spyOn(req.body!, 'getReader');
    expect((await POST(req)).status).toBe(401); expect(read).not.toHaveBeenCalled(); expect(reader).not.toHaveBeenCalled(); expect(mocks.save).not.toHaveBeenCalled();
  });
  it('creates a published PDF-only book from school + file without metadata inputs', async () => {
    const response = await POST(request()); expect(response.status).toBe(201);
    const saved = await response.json();
    expect(saved).toMatchObject({ schoolId: 'school-cakrawala', schoolName: 'Sekolah Demo Cakrawala', title: 'Kenangan 2026', cohort: 'Angkatan 2026', year: 2026, edition: 'PDF', pages: [], isPublished: true });
    expect(saved.id).toMatch(/^yb-[0-9a-f-]{36}$/); expect(mocks.save.mock.calls[0][0]).toBe(saved.id);
    expect(saved.pdf.url).toBe(`/api/yearbooks/${saved.id}/pdf/${filename}`);
  });
  it('resolves school dynamically from actual school catalog without hardcoded bypass', async () => {
    mocks.getSchoolByIdAsync.mockResolvedValueOnce({ id: 'school-custom', name: 'Sekolah Khusus DB', slug: 'sekolah-khusus-db', city: 'Surabaya' });

    const response = await POST(request({ schoolId: 'school-custom' }));
    expect(response.status).toBe(201);
    const saved = await response.json();
    expect(saved.schoolId).toBe('school-custom');
    expect(saved.schoolName).toBe('Sekolah Khusus DB');
    expect(mocks.getSchoolByIdAsync).toHaveBeenCalledWith('school-custom');
  });

  it('rejects PDF upload when school is not in actual catalog (e.g. deleted default school)', async () => {
    mocks.getSchoolByIdAsync.mockResolvedValueOnce(undefined);

    const response = await POST(request({ schoolId: 'school-deleted' }));
    expect(response.status).toBe(400);
    const saved = await response.json();
    expect(saved.error).toMatch(/sekolah/i);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it('creates a published PDF book with custom title when title is provided', async () => {
    const response = await POST(request({ title: 'Buku Angkatan 32 Cakrawala' }));
    expect(response.status).toBe(201);
    const saved = await response.json();
    expect(saved.title).toBe('Buku Angkatan 32 Cakrawala');
    expect(mocks.create).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Buku Angkatan 32 Cakrawala',
    }));
  });

  it('saves custom cover image when cover file is provided in PDF upload', async () => {
    const form = new FormData();
    form.set('schoolId', 'school-cakrawala');
    form.set('title', 'Buku Bersampul Kustom');
    form.set('file', new File(['%PDF-1.7'], 'Buku.pdf', { type: 'application/pdf' }));
    form.set('cover', new File(['fake-jpg-binary'], 'cover.jpg', { type: 'image/jpeg' }));

    const req = new NextRequest('http://localhost/api/admin/yearbooks/pdf', { method: 'POST', body: form });
    const response = await POST(req);
    expect(response.status).toBe(201);
    expect(mocks.saveAsset).toHaveBeenCalled();
    expect(mocks.create).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Buku Bersampul Kustom',
      coverImage: expect.stringContaining('/assets/cover.jpg'),
    }));
  });

  it('rolls back both PDF and cover image when book creation fails', async () => {
    mocks.create.mockRejectedValueOnce(new Error('DB failure'));
    const form = new FormData();
    form.set('schoolId', 'school-cakrawala');
    form.set('file', new File(['%PDF-1.7'], 'Buku.pdf', { type: 'application/pdf' }));
    form.set('cover', new File(['fake-jpg-binary'], 'cover.jpg', { type: 'image/jpeg' }));

    const req = new NextRequest('http://localhost/api/admin/yearbooks/pdf', { method: 'POST', body: form });
    const response = await POST(req);
    expect(response.status).toBe(500);
    expect(mocks.remove).toHaveBeenCalled();
    expect(mocks.deleteAsset).toHaveBeenCalled();
  });
});
