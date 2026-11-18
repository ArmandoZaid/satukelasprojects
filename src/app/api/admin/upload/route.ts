import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { isR2Storage, putR2Object, r2PublicUrl } from '@/lib/r2-storage';
import { getSafeFileExtension } from '@/lib/media-upload';
import { getAdminIdentity } from '@/lib/auth';
import {
  detectImageBufferType,
  sanitizeUploadFileName,
  validateUploadedImage,
} from '@/lib/media-upload';
import { createServerSupabaseClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  // Sama seperti route admin lain: menerima sesi Supabase (role admin/allowlist) maupun cookie admin lokal.
  const session = await getAdminIdentity();

  if (!session) {
    return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Permintaan multipart/form-data tidak valid.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: 'File tidak ditemukan dalam request upload.' }, { status: 400 });
  }

  const validation = validateUploadedImage({
    name: file.name,
    type: file.type,
    size: file.size,
  });

  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const fileBytes = await file.arrayBuffer();
  const fileBuffer = Buffer.from(fileBytes);

  // Verifikasi magic bytes untuk integritas konten gambar dan mencegah MIME spoofing
  const verifiedMimeType = detectImageBufferType(fileBuffer);
  if (!verifiedMimeType) {
    return NextResponse.json(
      { error: 'Isi file tidak sesuai dengan format gambar raster yang valid (JPG, PNG, WebP, GIF).' },
      { status: 400 },
    );
  }

  // Sanitasi nama file dan gunakan ekstensi terverifikasi dari magic bytes (mencegah Stored XSS)
  const cleanName = sanitizeUploadFileName(file.name, verifiedMimeType);
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  const fileName = `${timestamp}-${randomSuffix}-${cleanName}`;

  if (isR2Storage()) {
    try {
      const key = `media/${randomUUID()}${getSafeFileExtension(verifiedMimeType)}`;
      await putR2Object('public', key, fileBuffer, verifiedMimeType, 'IMAGE');
      return NextResponse.json({ url: r2PublicUrl(key), name: cleanName, size: fileBuffer.length, storage: 'r2' });
    } catch {
      return NextResponse.json({ error: 'Penyimpanan gambar R2 tidak tersedia atau batas penyimpanan tercapai.' }, { status: 503 });
    }
  }

  // Jika Supabase Storage aktif dan terkonfigurasi
  if (isServerSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { error } = await supabase.storage
          .from('satukelas-media')
          .upload(fileName, fileBuffer, {
            contentType: verifiedMimeType,
            upsert: true,
          });

        if (!error) {
          const { data: publicData } = supabase.storage
            .from('satukelas-media')
            .getPublicUrl(fileName);

          if (publicData?.publicUrl) {
            return NextResponse.json({
              url: publicData.publicUrl,
              name: cleanName,
              size: file.size,
              storage: 'supabase',
            });
          }
        }
      }
    } catch {
      // Fallback ke penyimpanan disk lokal bila Supabase Storage gagal atau offline
    }
  }

  // Fallback lokal ke public/uploads/
  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, fileName);
    await fs.writeFile(filePath, fileBuffer);

    return NextResponse.json({
      url: `/uploads/${fileName}`,
      name: cleanName,
      size: file.size,
      storage: 'local',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan file ke penyimpanan lokal.';
    return NextResponse.json({ error: `Gagal memproses upload: ${message}` }, { status: 500 });
  }
}
