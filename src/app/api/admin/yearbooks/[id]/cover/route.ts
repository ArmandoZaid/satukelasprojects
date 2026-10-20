import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { MAX_UPLOAD_IMAGE_BYTES } from '@/lib/media-upload';
import { deleteYearbookAsset, isSafeYearbookAssetBookId, saveYearbookAsset, YearbookAssetValidationError } from '@/lib/yearbook-assets';
import { getYearbookById, updateYearbook } from '@/lib/yearbook-management';

const HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  Vary: 'Cookie',
  'X-Content-Type-Options': 'nosniff',
};

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: RouteContext) {
  if (!await getAdminIdentity()) {
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401, headers: HEADERS });
  }
  const { id } = await params;
  if (!isSafeYearbookAssetBookId(id)) {
    return NextResponse.json({ error: 'ID buku tahunan tidak valid.' }, { status: 400, headers: HEADERS });
  }
  const book = await getYearbookById(id);
  if (!book) {
    return NextResponse.json({ error: 'Buku tahunan tidak ditemukan.' }, { status: 404, headers: HEADERS });
  }
  return NextResponse.json({ coverImage: book.coverImage || null }, { status: 200, headers: HEADERS });
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  try {
    if (!await getAdminIdentity()) {
      return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401, headers: HEADERS });
    }
    const { id } = await params;
    if (!isSafeYearbookAssetBookId(id)) {
      return NextResponse.json({ error: 'ID buku tahunan tidak valid.' }, { status: 400, headers: HEADERS });
    }
    const existing = await getYearbookById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Buku tahunan tidak ditemukan.' }, { status: 404, headers: HEADERS });
    }

    const contentType = req.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json({ error: 'Permintaan harus berupa multipart/form-data.' }, { status: 400, headers: HEADERS });
    }

    const form = await req.formData();
    const file = form.get('cover') || form.get('file');

    if (!file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Pilih file gambar sampul buku.' }, { status: 400, headers: HEADERS });
    }

    const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json({ error: 'Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.' }, { status: 400, headers: HEADERS });
    }

    if (file.size > MAX_UPLOAD_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Gambar sampul terlalu besar. Maksimal 3 MB.' }, { status: 413, headers: HEADERS });
    }

    const uploaded = await saveYearbookAsset(id, file);
    const updated = await updateYearbook(id, { coverImage: uploaded.url });

    // Hapus cover lama dari storage jika ada dan berbeda
    if (existing.coverImage && existing.coverImage !== uploaded.url) {
      const oldFilename = existing.coverImage.split('/').pop();
      if (oldFilename) {
        await deleteYearbookAsset(id, oldFilename).catch(() => {});
      }
    }

    return NextResponse.json(updated, { status: 200, headers: HEADERS });
  } catch (error) {
    if (error instanceof YearbookAssetValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: HEADERS });
    }
    console.error('[POST /api/admin/yearbooks/[id]/cover error]:', error);
    return NextResponse.json({ error: 'Gagal mengunggah sampul buku. Silakan coba lagi.' }, { status: 500, headers: HEADERS });
  }
}

export const PUT = POST;

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    if (!await getAdminIdentity()) {
      return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401, headers: HEADERS });
    }
    const { id } = await params;
    if (!isSafeYearbookAssetBookId(id)) {
      return NextResponse.json({ error: 'ID buku tahunan tidak valid.' }, { status: 400, headers: HEADERS });
    }
    const existing = await getYearbookById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Buku tahunan tidak ditemukan.' }, { status: 404, headers: HEADERS });
    }

    const oldCoverUrl = existing.coverImage;
    const updated = await updateYearbook(id, { coverImage: '' });

    if (oldCoverUrl) {
      const oldFilename = oldCoverUrl.split('/').pop();
      if (oldFilename) {
        await deleteYearbookAsset(id, oldFilename).catch(() => {});
      }
    }

    return NextResponse.json(updated, { status: 200, headers: HEADERS });
  } catch (error) {
    console.error('[DELETE /api/admin/yearbooks/[id]/cover error]:', error);
    return NextResponse.json({ error: 'Gagal menghapus sampul buku. Silakan coba lagi.' }, { status: 500, headers: HEADERS });
  }
}
