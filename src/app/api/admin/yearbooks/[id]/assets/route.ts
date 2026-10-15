import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getYearbookById } from '@/lib/yearbook-management';
import { isSafeYearbookAssetBookId, saveYearbookAsset, YearbookAssetValidationError } from '@/lib/yearbook-assets';
import { MAX_UPLOAD_IMAGE_BYTES } from '@/lib/media-upload';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const HEADERS = { 'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff' };
const MAX_REQUEST_BYTES = MAX_UPLOAD_IMAGE_BYTES + 64 * 1024;

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: HEADERS });
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    if (!await getAdminIdentity()) return failure('Sesi admin tidak valid atau telah berakhir.', 401);
    const { id } = await context.params;
    if (!isSafeYearbookAssetBookId(id) || !await getYearbookById(id)) {
      return failure('Buku tahunan tidak ditemukan.', 404);
    }
    const length = req.headers.get('content-length');
    if (length !== null) {
      if (!/^\d+$/.test(length)) return failure('Ukuran permintaan tidak valid.', 400);
      if (Number(length) > MAX_REQUEST_BYTES) return failure('Ukuran unggahan melebihi batas maksimal 3 MB.', 413);
    }
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return failure('Formulir unggahan tidak valid.', 400);
    }
    const file = form.get('file');
    if (!(file instanceof File)) return failure('File gambar tidak ditemukan atau rusak.', 400);
    if (file.size > MAX_UPLOAD_IMAGE_BYTES) return failure('Ukuran file melebihi batas maksimal 3 MB.', 413);
    const result = await saveYearbookAsset(id, file);
    return NextResponse.json(result, { status: 201, headers: HEADERS });
  } catch (error) {
    if (error instanceof YearbookAssetValidationError) return failure(error.message, 400);
    return failure('Penyimpanan gambar privat sementara tidak tersedia.', 500);
  }
}
