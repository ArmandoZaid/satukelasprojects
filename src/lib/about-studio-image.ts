// Foto bagian "Catatan dari studio" di /about. Disimpan sebagai field
// `about_image_url` / `about_image_alt` di `homepage_content.content`.

import { getUploadMediaImagePatterns } from './next-image-config';

export const DEFAULT_ABOUT_STUDIO_IMAGE = {
  src: '/images/about-studio.jpg',
  alt: 'Dua kru Satukelas Projects mengarahkan siswa saat sesi pemotretan di sekolah',
} as const;

export type AboutStudioImage = { src: string; alt: string };

export const ABOUT_IMAGE_ALT_MAX_LENGTH = 200;

/** Nama file keluaran `/api/admin/upload` (lokal, Supabase, maupun kunci R2 `media/`). */
const UPLOAD_FILE_NAME = /^[A-Za-z0-9_-]+\.(?:jpe?g|png|webp|avif|gif)$/;
const LOCAL_UPLOAD_PREFIXES = ['/uploads/r2/media/', '/uploads/'] as const;

/** Prefix mentah `https://host[:port]/path/` dari pola `.../*` tanpa wildcard lain. */
function remoteUploadPrefixes(): string[] {
  return getUploadMediaImagePatterns().map(({ hostname, port, pathname = '' }) =>
    `https://${hostname}${port ? `:${port}` : ''}${pathname.replace(/\*$/, '')}`,
  );
}

/**
 * URL/path persis keluaran sistem unggah. Dicek sebagai string mentah (tanpa
 * decode/normalisasi URL) sehingga `%`, `\`, segmen titik, subfolder, serta
 * akhiran `?`/`#` (termasuk yang kosong) selalu ditolak.
 */
export function isUploadedMediaUrl(text: string): boolean {
  const prefixes = text.startsWith('/') ? LOCAL_UPLOAD_PREFIXES : remoteUploadPrefixes();
  return prefixes.some((prefix) => text.startsWith(prefix) && UPLOAD_FILE_NAME.test(text.slice(prefix.length)));
}

/** Hanya keluaran sistem unggah (`isUploadedMediaUrl`) plus aset bawaan. */
export function safeAboutImageUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  return text === DEFAULT_ABOUT_STUDIO_IMAGE.src || isUploadedMediaUrl(text) ? text : '';
}

type AboutImageFields = { about_image_url?: string; about_image_alt?: string };

export function validateAboutImageInput(
  input: Record<string, unknown>,
): { ok: true; value: AboutImageFields } | { ok: false; error: string } {
  const value: AboutImageFields = {};
  if ('about_image_url' in input) {
    if (typeof input.about_image_url !== 'string') return { ok: false, error: 'URL foto studio tidak valid.' };
    const raw = input.about_image_url.trim();
    if (raw && !safeAboutImageUrl(raw)) {
      return { ok: false, error: 'URL foto studio harus berupa media unggahan Satukelas (/uploads/..., domain media R2, atau bucket Supabase satukelas-media).' };
    }
    value.about_image_url = raw ? safeAboutImageUrl(raw) : '';
  }
  if ('about_image_alt' in input) {
    if (typeof input.about_image_alt !== 'string') return { ok: false, error: 'Teks alt foto studio tidak valid.' };
    const alt = input.about_image_alt.trim();
    if (alt.length > ABOUT_IMAGE_ALT_MAX_LENGTH) {
      return { ok: false, error: `Teks alt foto studio maksimal ${ABOUT_IMAGE_ALT_MAX_LENGTH} karakter.` };
    }
    value.about_image_alt = alt;
  }
  return { ok: true, value };
}

const ALT_REQUIRED_ERROR = 'Teks alt wajib diisi bila foto studio diganti.';

/** Periksa baris hasil gabungan (data tersimpan + payload) sebelum ditulis. */
export function aboutImageMergeError(merged: Record<string, unknown>): string | null {
  const url = typeof merged.about_image_url === 'string' ? merged.about_image_url.trim() : '';
  const alt = typeof merged.about_image_alt === 'string' ? merged.about_image_alt.trim() : '';
  return url && !alt ? ALT_REQUIRED_ERROR : null;
}

export function resolveAboutStudioImage(content: unknown): AboutStudioImage {
  const record = content && typeof content === 'object' ? (content as Record<string, unknown>) : {};
  const src = safeAboutImageUrl(record.about_image_url);
  if (!src) return { ...DEFAULT_ABOUT_STUDIO_IMAGE };
  const alt = typeof record.about_image_alt === 'string' ? record.about_image_alt.trim().slice(0, ABOUT_IMAGE_ALT_MAX_LENGTH) : '';
  return { src, alt: alt || DEFAULT_ABOUT_STUDIO_IMAGE.alt };
}
