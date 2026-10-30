import { randomUUID } from 'node:crypto';
import { isR2Storage, putR2Object, r2PublicUrl, type R2FileKind } from '@/lib/r2-storage';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { inspectArUpload, ArUploadError, AR_UPLOAD_MAX_BYTES } from '@/lib/ar-upload';
import { createAdminServiceClient, isServerSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const MAX_MULTIPART = Math.max(...Object.values(AR_UPLOAD_MAX_BYTES)) + 1024 * 1024;
const BUCKET = 'satukelas-media';

export async function POST(req: NextRequest) {
  const admin = await getAdminIdentity();
  if (!admin) {
    return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
  }

  const length = Number(req.headers.get('content-length'));
  if (Number.isFinite(length) && length > MAX_MULTIPART) {
    return NextResponse.json({ error: 'Ukuran payload upload melebihi batas maksimal.' }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Permintaan multipart/form-data tidak valid.' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'File tidak ditemukan dalam request upload.' }, { status: 400 });
  }

  let bytes: Buffer;
  let metadata: ReturnType<typeof inspectArUpload>;
  try {
    bytes = Buffer.from(await file.arrayBuffer());
    metadata = inspectArUpload({ name: file.name, size: file.size, type: file.type }, bytes);
  } catch (err) {
    const status = err instanceof ArUploadError ? err.status : 400;
    const message = err instanceof Error ? err.message : 'File tidak valid.';
    return NextResponse.json({ error: message }, { status });
  }

  const filename = `${randomUUID()}${metadata.extension}`;

  if (isR2Storage()) {
    try {
      const key = `ar/${filename}`;
      await putR2Object('public', key, bytes, metadata.contentType, metadata.kind.toUpperCase() as R2FileKind);
      return NextResponse.json({ url: r2PublicUrl(key), kind: metadata.kind, size: bytes.length, contentType: metadata.contentType, storage: 'r2' }, { status: 201 });
    } catch {
      return NextResponse.json({ error: 'Penyimpanan AR R2 tidak tersedia atau batas penyimpanan tercapai.' }, { status: 503 });
    }
  }

  if (isServerSupabaseConfigured()) {
    try {
      const client = createAdminServiceClient();
      if (!client) throw new Error('Client belum terkonfigurasi');
      const { error } = await client.storage.from(BUCKET).upload(`ar/${filename}`, bytes, {
        contentType: metadata.contentType,
        upsert: false,
      });
      if (error) throw error;
      const { data } = client.storage.from(BUCKET).getPublicUrl(`ar/${filename}`);
      if (!data?.publicUrl) throw new Error('Public URL kosong');
      return NextResponse.json({
        url: data.publicUrl,
        kind: metadata.kind,
        size: bytes.length,
        contentType: metadata.contentType,
        storage: 'supabase',
      }, { status: 201 });
    } catch {
      return NextResponse.json({ error: 'Penyimpanan AR cloud tidak tersedia.' }, { status: 503 });
    }
  }

  try {
    const dir = join(process.cwd(), 'public', 'uploads', 'ar');
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, filename), bytes, { flag: 'wx' });
    return NextResponse.json({
      url: `/uploads/ar/${filename}`,
      kind: metadata.kind,
      size: bytes.length,
      contentType: metadata.contentType,
      storage: 'local',
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menyimpan asset AR ke disk lokal.' }, { status: 500 });
  }
}
