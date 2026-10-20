import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { MAX_UPLOAD_IMAGE_BYTES } from '@/lib/media-upload';
import { getSchoolByIdAsync } from '@/lib/schools';
import { deleteYearbookAsset, saveYearbookAsset } from '@/lib/yearbook-assets';
import { createYearbook, getYearbookById, updateYearbook } from '@/lib/yearbook-management';
import { deleteYearbookPdf, isSafeYearbookPdfBookId, saveYearbookPdf, YearbookPdfValidationError } from '@/lib/yearbook-pdf';
import { MAX_YEARBOOK_PDF_BYTES, MAX_YEARBOOK_PDF_REQUEST_BYTES } from '@/lib/yearbook-pdf-shared';

const HEADERS = { 'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff' };
const MAX_TOTAL_REQUEST_BYTES = MAX_YEARBOOK_PDF_REQUEST_BYTES + MAX_UPLOAD_IMAGE_BYTES;
const ALLOWED_FORM_KEYS = new Set(['schoolId', 'file', 'yearbookId', 'title', 'cover']);

class UploadRequestError extends Error {
  constructor(readonly status = 400) { super('Permintaan unggah PDF tidak valid.'); }
}

async function resolveSchool(id: string): Promise<{ id: string; name: string } | null> {
  try {
    const school = await getSchoolByIdAsync(id.trim());
    return school ? { id: school.id, name: school.name } : null;
  } catch {
    return null;
  }
}

async function readForm(req: NextRequest): Promise<FormData> {
  const contentType = req.headers.get('content-type') || '';
  if (contentType.length > 512 || !/^multipart\/form-data\s*;/i.test(contentType) || !req.body) throw new UploadRequestError();
  const length = req.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || !Number.isSafeInteger(Number(length)))) throw new UploadRequestError();
  if (Number(length) > MAX_TOTAL_REQUEST_BYTES) throw new UploadRequestError(413);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_TOTAL_REQUEST_BYTES) {
        await reader.cancel();
        throw new UploadRequestError(413);
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  try {
    return await new Response(Buffer.concat(chunks, total), { headers: { 'content-type': contentType } }).formData();
  } catch { throw new UploadRequestError(); }
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    if (!await getAdminIdentity()) return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401, headers: HEADERS });
    const form = await readForm(req);
    const keys = [...form.keys()];
    if (keys.some((key) => !ALLOWED_FORM_KEYS.has(key)) || keys.some((key) => form.getAll(key).length !== 1)) {
      throw new UploadRequestError();
    }
    const schoolId = form.get('schoolId');
    const file = form.get('file');
    const existingId = form.get('yearbookId');
    const rawTitle = form.get('title');
    const coverFile = form.get('cover');

    const school = typeof schoolId === 'string' ? await resolveSchool(schoolId) : null;
    if (!school || !(file instanceof File) || (existingId !== null && (typeof existingId !== 'string' || !isSafeYearbookPdfBookId(existingId)))) {
      throw new UploadRequestError();
    }
    if (file.size > MAX_YEARBOOK_PDF_BYTES) throw new UploadRequestError(413);
    if (!file.size) throw new UploadRequestError();

    let customTitle: string | undefined = undefined;
    if (rawTitle !== null) {
      if (typeof rawTitle !== 'string' || !rawTitle.trim() || rawTitle.trim().length > 300) {
        throw new UploadRequestError(400);
      }
      customTitle = rawTitle.trim();
    }

    if (coverFile !== null) {
      if (!(coverFile instanceof File)) {
        throw new UploadRequestError(400);
      }
      if (coverFile.size > MAX_UPLOAD_IMAGE_BYTES) {
        throw new UploadRequestError(413);
      }
    }

    const existing = typeof existingId === 'string' ? await getYearbookById(existingId) : null;
    if (existingId !== null && (!existing || existing.schoolId !== school.id)) {
      return NextResponse.json({ error: 'Buku tahunan tidak ditemukan.' }, { status: 404, headers: HEADERS });
    }

    const id = existing?.id || `yb-${randomUUID()}`;
    const pdf = await saveYearbookPdf(id, file);

    let coverImage = existing?.coverImage;
    let uploadedCoverUrl: string | null = null;
    if (coverFile instanceof File && coverFile.size > 0) {
      try {
        const savedCover = await saveYearbookAsset(id, coverFile);
        coverImage = savedCover.url;
        uploadedCoverUrl = savedCover.url;
      } catch (err) {
        try { await deleteYearbookPdf(id, pdf); } catch { /* ignore */ }
        throw err;
      }
    }

    const derivedTitle = pdf.originalName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() || 'Buku Tahunan';
    const derivedYear = Number(derivedTitle.match(/\b(20\d{2}|2100)\b/)?.[0] || new Date().getFullYear());
    const title = customTitle || existing?.title || derivedTitle;
    const year = existing?.year || derivedYear;
    const cohort = existing?.cohort || `Angkatan ${year}`;
    const edition = existing?.edition || 'PDF';
    const metadata = { schoolId: school.id, schoolName: school.name, title, cohort, year, edition, coverImage, pages: existing?.pages || [], pdf };

    let book;
    try {
      book = existing ? await updateYearbook(id, metadata) : await createYearbook({ ...metadata, id, isPublished: true });
      if (!book) throw new Error('Buku tahunan tidak tersimpan.');
    } catch (error) {
      try { await deleteYearbookPdf(id, pdf); } catch { /* Keep the persistence failure as the response. */ }
      if (uploadedCoverUrl) {
        try {
          const filename = uploadedCoverUrl.split('/').pop();
          if (filename) await deleteYearbookAsset(id, filename);
        } catch { /* ignore */ }
      }
      throw error;
    }
    if (existing?.pdf) {
      try { await deleteYearbookPdf(id, existing.pdf); } catch { /* The new reference is already persisted; old bytes are inaccessible. */ }
    }
    return NextResponse.json(book, { status: existing ? 200 : 201, headers: HEADERS });
  } catch (error) {
    console.error('[POST /api/admin/yearbooks/pdf error]:', error);
    const status = error instanceof UploadRequestError ? error.status : error instanceof YearbookPdfValidationError ? 400 : 500;
    const isSpecificError = error instanceof Error && (
      error.message.includes('Kolom database') ||
      error.message.includes('Penyimpanan') ||
      error.message.includes('Bucket')
    );
    const message = isSpecificError
      ? error.message
      : status === 413
      ? 'PDF terlalu besar. Batas unggahan 50 MB.'
      : status === 400
      ? 'Pilih sekolah dan PDF valid (1–1000 halaman, maksimal 50 MB).'
      : 'Unggahan PDF sementara tidak tersedia. Silakan coba lagi.';
    return NextResponse.json({ error: message }, { status, headers: HEADERS });
  }
} 
