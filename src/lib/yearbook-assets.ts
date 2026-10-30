import { randomUUID } from 'node:crypto';
import { isR2Storage, putR2Object, readR2Object, deleteR2Object } from './r2-storage';
import { createReadStream } from 'node:fs';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import sharp from 'sharp';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';

const PRIVATE_BUCKET = 'satukelas-yearbooks-private';

async function privateBucket() {
  const client = createAdminServiceClient();
  if (!client) throw new Error('Penyimpanan gambar privat belum dikonfigurasi.');
  const { data, error } = await client.storage.getBucket(PRIVATE_BUCKET);
  if (error || !data || data.public !== false) throw new Error('Bucket gambar privat tidak tersedia.');
  return client.storage.from(PRIVATE_BUCKET);
}
import { detectImageBufferType, getSafeFileExtension, MAX_UPLOAD_IMAGE_BYTES, validateUploadedImage } from './media-upload';

export class YearbookAssetValidationError extends Error {}

const ALLOWED_PRIVATE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function verifiedImageType(bytes: Buffer, declaredType?: string): Promise<string> {
  const mime = detectImageBufferType(bytes);
  if (!bytes.length || bytes.length > MAX_UPLOAD_IMAGE_BYTES || !mime || !ALLOWED_PRIVATE_MIMES.has(mime) || (declaredType && mime !== declaredType.toLowerCase())) {
    throw new YearbookAssetValidationError('Isi file tidak sesuai dengan gambar JPG, PNG, atau WebP yang valid (maksimal 3 MB).');
  }
  const complete = mime === 'image/png'
    ? bytes.length >= 20 && bytes.subarray(-12).equals(Buffer.from('0000000049454e44ae426082', 'hex'))
    : mime === 'image/jpeg'
      ? bytes.length >= 4 && bytes.subarray(-2).equals(Buffer.from([0xff, 0xd9]))
      : bytes.length >= 20 && bytes.readUInt32LE(4) + 8 === bytes.length;
  if (!complete) throw new YearbookAssetValidationError('Isi gambar rusak atau terpotong.');
  try {
    await sharp(bytes, { failOn: 'warning', limitInputPixels: 16_777_216, animated: true }).stats();
  } catch {
    throw new YearbookAssetValidationError('Isi gambar rusak, terpotong, atau dimensinya terlalu besar.');
  }
  return mime;
}

export interface YearbookAssetUpload {
  url: string;
  name: string;
  size: number;
  storage: 'local' | 'supabase' | 'r2';
}

export interface YearbookAsset {
  bytes: Uint8Array;
  contentType: string;
}

export function isSafeYearbookAssetBookId(bookId: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(bookId) && !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(bookId);
}

export function isSafeYearbookAssetFilename(filename: string): boolean {
  return /^(?:r2-)?[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/.test(filename);
}

function assetDirectory(bookId: string) {
  const root = resolve(process.env.SATUKELAS_LOCAL_DATA_DIR || join(process.cwd(), '.satukelas-data'), 'private-yearbooks');
  const publicRelative = relative(resolve(process.cwd(), 'public'), root);
  if (!publicRelative || (!publicRelative.startsWith(`..${sep}`) && publicRelative !== '..' && !isAbsolute(publicRelative))) {
    throw new Error('Penyimpanan gambar privat tidak boleh berada di direktori publik.');
  }
  return join(root, bookId);
}

export async function saveYearbookAsset(bookId: string, file: File): Promise<YearbookAssetUpload> {
  if (!isSafeYearbookAssetBookId(bookId)) throw new YearbookAssetValidationError('ID buku tahunan tidak valid.');
  const validation = validateUploadedImage(file);
  if (!validation.valid || file.size <= 0) {
    throw new YearbookAssetValidationError(validation.error || 'File gambar kosong atau rusak.');
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = await verifiedImageType(bytes, file.type);
  const name = `${isR2Storage() ? 'r2-' : ''}${randomUUID()}${getSafeFileExtension(mime)}`;
  const url = `/api/yearbooks/${encodeURIComponent(bookId)}/assets/${name}`;
  if (isR2Storage()) {
    await putR2Object('private', `${bookId}/${name}`, bytes, mime, 'IMAGE');
    return { url, name, size: bytes.length, storage: 'r2' };
  }
  if (isServerSupabaseConfigured()) {
    const bucket = await privateBucket();
    const { error } = await bucket.upload(`${bookId}/${name}`, bytes, { contentType: mime, upsert: false, cacheControl: '0' });
    if (error) throw new Error('Gagal menyimpan gambar privat.');
    return { url, name, size: bytes.length, storage: 'supabase' };
  }
  await mkdir(assetDirectory(bookId), { recursive: true });
  await writeFile(join(assetDirectory(bookId), name), bytes, { flag: 'wx', mode: 0o600 });
  return { url, name, size: bytes.length, storage: 'local' };
}

async function readBoundedStream(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_UPLOAD_IMAGE_BYTES) {
        await reader.cancel();
        throw new Error('Ukuran gambar privat melebihi batas 3 MB.');
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks, total);
  } finally {
    reader.releaseLock();
  }
}

export async function readYearbookAsset(bookId: string, filename: string): Promise<YearbookAsset | null> {
  if (!isSafeYearbookAssetBookId(bookId) || !isSafeYearbookAssetFilename(filename)) return null;
  try {
    let bytes: Buffer;
    if (filename.startsWith('r2-')) {
      const data = await readR2Object('private', `${bookId}/${filename}`, MAX_UPLOAD_IMAGE_BYTES);
      if (!data) return null;
      bytes = data;
    } else if (isServerSupabaseConfigured()) {
      const bucket = await privateBucket();
      const { data, error } = await bucket.download(`${bookId}/${filename}`, {}, {
        cache: 'no-store', signal: AbortSignal.timeout(15_000),
      }).asStream();
      if (error || !data) throw new Error('Gagal membaca gambar privat.');
      bytes = await readBoundedStream(data);
    } else {
      bytes = await readBoundedStream(Readable.toWeb(createReadStream(join(assetDirectory(bookId), filename))) as ReadableStream<Uint8Array>);
    }
    const contentType = await verifiedImageType(bytes);
    if (!filename.endsWith(getSafeFileExtension(contentType))) throw new Error('Format gambar privat tidak sesuai.');
    return { bytes, contentType };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

export async function deleteYearbookAsset(bookId: string, filename: string): Promise<boolean> {
  if (!isSafeYearbookAssetBookId(bookId) || !isSafeYearbookAssetFilename(filename)) return false;
  try {
    if (filename.startsWith('r2-')) {
      await deleteR2Object('private', `${bookId}/${filename}`);
      return true;
    }
    if (isServerSupabaseConfigured()) {
      const bucket = await privateBucket();
      const { error } = await bucket.remove([`${bookId}/${filename}`]);
      if (error) throw new Error('Gagal menghapus gambar privat.');
      return true;
    }
    await unlink(join(assetDirectory(bookId), filename)).catch(() => {});
    return true;
  } catch {
    return false;
  }
}
