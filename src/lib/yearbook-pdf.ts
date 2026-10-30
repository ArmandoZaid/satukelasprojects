import { randomUUID } from 'node:crypto';
import { isR2Storage, putR2Object, readR2Object, deleteR2Object } from './r2-storage';
import { createReadStream } from 'node:fs';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import { PDFDocument } from 'pdf-lib';
import { MAX_YEARBOOK_PDF_BYTES, MAX_YEARBOOK_PDF_PAGES, type YearbookPdf } from './yearbook-pdf-shared';

export type { YearbookPdf } from './yearbook-pdf-shared';
export { MAX_YEARBOOK_PDF_BYTES, MAX_YEARBOOK_PDF_PAGES, MAX_YEARBOOK_PDF_REQUEST_BYTES } from './yearbook-pdf-shared';

import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';

const PRIVATE_BUCKET = 'satukelas-yearbooks-private';

async function privateBucket() {
  const client = createAdminServiceClient();
  if (!client) throw new Error('Penyimpanan PDF privat belum dikonfigurasi.');
  const { data, error } = await client.storage.getBucket(PRIVATE_BUCKET);
  if (error || !data || data.public !== false) throw new Error('Bucket PDF privat tidak tersedia.');
  return client.storage.from(PRIVATE_BUCKET);
}

export class YearbookPdfValidationError extends Error {}

export function isSafeYearbookPdfBookId(value: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(value) && !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(value);
}

export function isSafeYearbookPdfFilename(value: string): boolean {
  return /^(?:r2-)?[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.pdf$/.test(value);
}

function cleanOriginalName(value: string): string {
  return (value.replace(/\\/g, '/').split('/').at(-1) || 'Buku Tahunan.pdf')
    .replace(/[\x00-\x1f\x7f<>:"|?*]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200) || 'Buku Tahunan.pdf';
}

export function validateYearbookPdfDescriptor(bookId: string, value: unknown): asserts value is YearbookPdf {
  const pdf = value as YearbookPdf;
  if (!isSafeYearbookPdfBookId(bookId) || !pdf || typeof pdf !== 'object' || Array.isArray(pdf)
    || Object.keys(pdf).sort().join(',') !== 'filename,originalName,pageCount,size,url'
    || typeof pdf.filename !== 'string' || !isSafeYearbookPdfFilename(pdf.filename)
    || pdf.url !== `/api/yearbooks/${encodeURIComponent(bookId)}/pdf/${pdf.filename}`
    || typeof pdf.originalName !== 'string' || !pdf.originalName || pdf.originalName !== cleanOriginalName(pdf.originalName)
    || !Number.isInteger(pdf.pageCount) || pdf.pageCount < 1 || pdf.pageCount > MAX_YEARBOOK_PDF_PAGES
    || !Number.isInteger(pdf.size) || pdf.size < 1 || pdf.size > MAX_YEARBOOK_PDF_BYTES) {
    throw new YearbookPdfValidationError('Dokumen PDF privat buku tahunan tidak valid.');
  }
}

function directory(bookId: string) {
  const root = resolve(process.env.SATUKELAS_LOCAL_DATA_DIR || join(process.cwd(), '.satukelas-data'), 'private-yearbooks');
  const pathFromPublic = relative(resolve(process.cwd(), 'public'), root);
  if (!pathFromPublic || (!pathFromPublic.startsWith(`..${sep}`) && pathFromPublic !== '..' && !isAbsolute(pathFromPublic))) {
    throw new Error('Penyimpanan PDF privat tidak boleh berada di direktori publik.');
  }
  return join(root, bookId);
}

async function validatePdfBytes(bytes: Buffer): Promise<number> {
  if (bytes.length < 16 || bytes.length > MAX_YEARBOOK_PDF_BYTES
    || !/^%PDF-1\.[0-7][\r\n]/.test(bytes.subarray(0, 10).toString('ascii'))
    || !/%%EOF\s*$/.test(bytes.subarray(-1024).toString('latin1'))) {
    throw new YearbookPdfValidationError('File harus berupa PDF utuh, maksimal 50 MB.');
  }
  try {
    const document = await PDFDocument.load(bytes, { throwOnInvalidObject: true, updateMetadata: false });
    const count = document.getPageCount();
    if (document.isEncrypted || count < 1 || count > MAX_YEARBOOK_PDF_PAGES) throw new Error('pages');
    return count;
  } catch {
    throw new YearbookPdfValidationError('PDF rusak, terenkripsi, atau jumlah halaman tidak valid (1–1000 halaman).');
  }
}

export async function saveYearbookPdf(bookId: string, file: File): Promise<YearbookPdf> {
  if (!isSafeYearbookPdfBookId(bookId) || !file.size || file.size > MAX_YEARBOOK_PDF_BYTES || (file.type && file.type !== 'application/pdf')) {
    throw new YearbookPdfValidationError('File harus berupa PDF, maksimal 50 MB.');
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const pageCount = await validatePdfBytes(bytes);
  const filename = `${isR2Storage() ? 'r2-' : ''}${randomUUID()}.pdf`;
  const pdf = { url: `/api/yearbooks/${encodeURIComponent(bookId)}/pdf/${filename}`, filename, originalName: cleanOriginalName(file.name), pageCount, size: bytes.length };
  if (isR2Storage()) {
    await putR2Object('private', `${bookId}/${filename}`, bytes, 'application/pdf', 'PDF');
    return pdf;
  }
  if (isServerSupabaseConfigured()) {
    const bucket = await privateBucket();
    const { error } = await bucket.upload(`${bookId}/${filename}`, bytes, { contentType: 'application/pdf', upsert: false, cacheControl: '0' });
    if (error) throw new Error('Gagal menyimpan PDF privat.');
    return pdf;
  }
  await mkdir(directory(bookId), { recursive: true });
  await writeFile(join(directory(bookId), filename), bytes, { flag: 'wx', mode: 0o600 });
  return pdf;
}

async function readBounded(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_YEARBOOK_PDF_BYTES) { await reader.cancel(); throw new Error('PDF terlalu besar.'); }
      chunks.push(value);
    }
    return Buffer.concat(chunks, total);
  } finally { reader.releaseLock(); }
}

export async function readYearbookPdf(bookId: string, filename: string): Promise<Uint8Array | null> {
  if (!isSafeYearbookPdfBookId(bookId) || !isSafeYearbookPdfFilename(filename)) return null;
  try {
    let stream: ReadableStream<Uint8Array>;
    if (filename.startsWith('r2-')) {
      const data = await readR2Object('private', `${bookId}/${filename}`, MAX_YEARBOOK_PDF_BYTES);
      if (!data) return null;
      stream = new ReadableStream({ start(controller) { controller.enqueue(data); controller.close(); } });
    } else if (isServerSupabaseConfigured()) {
      const bucket = await privateBucket();
      const { data, error } = await bucket.download(`${bookId}/${filename}`, {}, { cache: 'no-store', signal: AbortSignal.timeout(15_000) }).asStream();
      if (error || !data) throw new Error('Gagal membaca PDF privat.');
      stream = data;
    } else {
      stream = Readable.toWeb(createReadStream(join(directory(bookId), filename))) as ReadableStream<Uint8Array>;
    }
    const bytes = await readBounded(stream);
    if (bytes.length < 16 || !/^%PDF-1\.[0-7][\r\n]/.test(bytes.subarray(0, 10).toString('ascii')) || !/%%EOF\s*$/.test(bytes.subarray(-1024).toString('latin1'))) {
      throw new YearbookPdfValidationError('File PDF rusak atau tidak utuh.');
    }
    return bytes;
  } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}

export async function deleteYearbookPdf(bookId: string, pdf: YearbookPdf): Promise<void> {
  if (!isSafeYearbookPdfBookId(bookId) || !pdf || typeof pdf !== 'object' || !pdf.filename || !isSafeYearbookPdfFilename(pdf.filename)) {
    return;
  }
  if (pdf.filename.startsWith('r2-')) {
    await deleteR2Object('private', `${bookId}/${pdf.filename}`);
    return;
  }
  if (isServerSupabaseConfigured()) {
    const bucket = await privateBucket();
    const { error } = await bucket.remove([`${bookId}/${pdf.filename}`]);
    if (error) throw new Error('Gagal menghapus PDF privat.');
    return;
  }
  try { await unlink(join(directory(bookId), pdf.filename)); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
}
