import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { saveYearbookPdf, readYearbookPdf, deleteYearbookPdf, validateYearbookPdfDescriptor } from './yearbook-pdf';
import { MAX_YEARBOOK_PDF_BYTES } from './yearbook-pdf-shared';
import { mkdir, writeFile } from 'node:fs/promises';

import { createAdminServiceClient } from './supabase/server';
vi.mock('./supabase/server', async (load) => ({ ...await load<typeof import('./supabase/server')>(), createAdminServiceClient: vi.fn() }));
const upload = vi.fn();
const remove = vi.fn();
const getBucket = vi.fn();
const asStream = vi.fn();
const download = vi.fn(() => ({ asStream }));
const from = vi.fn(() => ({ upload, download, remove }));
function cloud() {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
  getBucket.mockResolvedValue({ data: { public: false }, error: null });
  upload.mockResolvedValue({ data: { path: 'saved' }, error: null });
  remove.mockResolvedValue({ data: [], error: null });
  vi.mocked(createAdminServiceClient).mockReturnValue({ storage: { getBucket, from } } as unknown as ReturnType<typeof createAdminServiceClient>);
}
let directory: string;
async function pdfFile(name = 'Kenangan 2026.pdf') {
  const document = await PDFDocument.create();
  document.addPage();
  return new File([new Uint8Array(await document.save())], name, { type: 'application/pdf' });
}
beforeEach(async () => {
  vi.clearAllMocks();
  vi.mocked(createAdminServiceClient).mockReturnValue(null);
  directory = await mkdtemp(join(tmpdir(), 'satukelas-pdf-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
});
afterEach(async () => { vi.unstubAllEnvs(); await rm(directory, { recursive: true, force: true }); });

describe('private yearbook PDF storage', () => {
  it('uploads, reads, and deletes PDF bytes only via a verified private cloud bucket', async () => {
    cloud();
    const file = await pdfFile();
    const saved = await saveYearbookPdf('yb-test', file);
    expect(upload).toHaveBeenCalledWith(`yb-test/${saved.filename}`, Buffer.from(await file.arrayBuffer()), { contentType: 'application/pdf', upsert: false, cacheControl: '0' });
    asStream.mockResolvedValue({ data: file.stream(), error: null });
    expect(Buffer.from((await readYearbookPdf('yb-test', saved.filename))!)).toEqual(Buffer.from(await file.arrayBuffer()));
    expect(download).toHaveBeenCalledWith(`yb-test/${saved.filename}`, {}, { cache: 'no-store', signal: expect.any(AbortSignal) });
    await deleteYearbookPdf('yb-test', saved);
    expect(remove).toHaveBeenCalledWith([`yb-test/${saved.filename}`]);
    expect(getBucket).toHaveBeenCalledWith('satukelas-yearbooks-private');
    expect(from).toHaveBeenCalledWith('satukelas-yearbooks-private');
    expect(await readdir(directory)).toEqual([]);
  });

  it.each(['public', 'missing', 'lookup', 'upload', 'download', 'delete', 'partial'])(
    'fails closed on cloud %s failure without disk fallback', async (mode) => {
      const local = await saveYearbookPdf('yb-test', await pdfFile());
      cloud();
      if (mode === 'partial') vi.mocked(createAdminServiceClient).mockReturnValue(null);
      if (mode === 'public') getBucket.mockResolvedValue({ data: { public: true }, error: null });
      if (mode === 'missing') getBucket.mockResolvedValue({ data: null, error: null });
      if (mode === 'lookup') getBucket.mockRejectedValue(new Error('secret'));
      if (mode === 'upload') upload.mockResolvedValue({ data: null, error: { message: 'secret' } });
      if (mode === 'download') asStream.mockResolvedValue({ data: null, error: { message: 'secret' } });
      if (mode === 'delete') remove.mockResolvedValue({ data: null, error: { message: 'secret' } });
      if (mode === 'download') await expect(readYearbookPdf('yb-test', local.filename)).rejects.toThrow();
      else if (mode === 'delete') await expect(deleteYearbookPdf('yb-test', local)).rejects.toThrow();
      else await expect(saveYearbookPdf('yb-test', await pdfFile())).rejects.toThrow();
      expect(await readdir(join(directory, 'private-yearbooks', 'yb-test'))).toEqual([local.filename]);
    },
  );

  it('cancels oversized cloud streams', async () => {
    cloud();
    const cancel = vi.fn();
    let count = 0;
    asStream.mockResolvedValue({ data: new ReadableStream({ pull(c) { count++; c.enqueue(Buffer.alloc(1024 * 1024)); }, cancel }), error: null });
    await expect(readYearbookPdf('yb-test', '00000000-0000-4000-8000-000000000000.pdf')).rejects.toThrow();
    expect(cancel).toHaveBeenCalledOnce();
    expect(count).toBeLessThanOrEqual(52);
  });
  it.each(['magic', 'corrupt', 'truncated', 'encrypted', 'empty', 'too-many', 'oversized', 'mime'])(
    'rejects %s PDF content before storage', async (mode) => {
      let file = await pdfFile();
      if (mode === 'magic') file = new File(['<html>not PDF</html>'], 'book.pdf', { type: 'application/pdf' });
      if (mode === 'corrupt') file = new File(['%PDF-1.7\nnot a document\n%%EOF'], 'book.pdf', { type: 'application/pdf' });
      if (mode === 'truncated') file = new File([(await file.arrayBuffer()).slice(0, -30)], 'book.pdf', { type: 'application/pdf' });
      if (mode === 'empty' || mode === 'too-many' || mode === 'encrypted') {
        const doc = await PDFDocument.create();
        for (let i = 0; i < (mode === 'too-many' ? 1001 : mode === 'encrypted' ? 1 : 0); i++) doc.addPage();
        let bytes = Buffer.from(await doc.save({ addDefaultPage: false, useObjectStreams: false }));
        if (mode === 'encrypted') bytes = Buffer.from(bytes.toString('latin1').replace('/Root', '/Encrypt 1 0 R\n/Root'), 'latin1');
        file = new File([bytes], 'book.pdf', { type: 'application/pdf' });
      }
      if (mode === 'oversized') file = new File([Buffer.alloc(MAX_YEARBOOK_PDF_BYTES + 1)], 'book.pdf', { type: 'application/pdf' });
      if (mode === 'mime') file = new File([await file.arrayBuffer()], 'book.pdf', { type: 'text/html' });
      await expect(saveYearbookPdf('yb-test', file)).rejects.toThrow();
      expect(await readdir(directory)).toEqual([]);
    },
  );

  it.each(['../escape', 'a/b', 'a\\b', 'CON', '%2f', '.hidden', 'x'.repeat(129)])('rejects unsafe book ID %s', async (id) => {
    await expect(saveYearbookPdf(id, await pdfFile())).rejects.toThrow();
    expect(await readYearbookPdf(id, '00000000-0000-4000-8000-000000000000.pdf')).toBeNull();
  });

  it('rejects public-root storage and sanitizes the original filename', async () => {
    const saved = await saveYearbookPdf('yb-test', await pdfFile('../../Kenangan\r\n2026.pdf'));
    expect(saved.originalName).toBe('Kenangan 2026.pdf');
    vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', join(process.cwd(), 'public', 'unsafe-pdf'));
    await expect(saveYearbookPdf('yb-test', await pdfFile())).rejects.toThrow();
  });

  it('validates descriptor keys and exact same-book private PDF URLs', async () => {
    const saved = await saveYearbookPdf('yb-test', await pdfFile());
    expect(() => validateYearbookPdfDescriptor('yb-test', saved)).not.toThrow();
    for (const value of [{ ...saved, url: saved.url.replace('yb-test', 'yb-other') }, { ...saved, url: `https://example.com/a.pdf` }, { ...saved, extra: 'x' }, { ...saved, pageCount: 0 }, { ...saved, size: Infinity }, { ...saved, filename: '../file.pdf' }]) {
      expect(() => validateYearbookPdfDescriptor('yb-test', value)).toThrow();
    }
  });

  it('bounds disk reads and rejects corrupted stored bytes', async () => {
    const folder = join(directory, 'private-yearbooks', 'yb-test');
    await mkdir(folder, { recursive: true });
    const filename = '00000000-0000-4000-8000-000000000000.pdf';
    await writeFile(join(folder, filename), Buffer.alloc(MAX_YEARBOOK_PDF_BYTES + 1));
    await expect(readYearbookPdf('yb-test', filename)).rejects.toThrow();
    expect(await readYearbookPdf('yb-test', '../../members.json')).toBeNull();
    await writeFile(join(folder, filename), '%PDF-1.7 invalid');
    await expect(readYearbookPdf('yb-test', filename)).rejects.toThrow();
  }, 20000);
  it('stores a parsed PDF privately with an opaque same-book URL and exact descriptor', async () => {
    const file = await pdfFile();
    const saved = await saveYearbookPdf('yb-test', file);
    expect(saved).toEqual({
      url: `/api/yearbooks/yb-test/pdf/${saved.filename}`,
      filename: expect.stringMatching(/^[0-9a-f-]{36}\.pdf$/),
      originalName: 'Kenangan 2026.pdf', pageCount: 1, size: file.size,
    });
    expect(await readdir(directory)).toEqual(['private-yearbooks']);
    expect(await readFile(join(directory, 'private-yearbooks', 'yb-test', saved.filename))).toEqual(Buffer.from(await file.arrayBuffer()));
    expect(Buffer.from((await readYearbookPdf('yb-test', saved.filename))!)).toEqual(Buffer.from(await file.arrayBuffer()));
    await deleteYearbookPdf('yb-test', saved);
    expect(await readYearbookPdf('yb-test', saved.filename)).toBeNull();
  });
});
