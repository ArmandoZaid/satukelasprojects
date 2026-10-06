export const MAX_UPLOAD_IMAGE_MB = 3;
export const MAX_UPLOAD_IMAGE_BYTES = MAX_UPLOAD_IMAGE_MB * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export interface UploadImageCandidate {
  name: string;
  type: string;
  size: number;
}

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateUploadedImage(candidate: UploadImageCandidate): ImageValidationResult {
  if (!candidate || typeof candidate.size !== 'number') {
    return { valid: false, error: 'File gambar tidak ditemukan atau rusak.' };
  }

  if (candidate.size > MAX_UPLOAD_IMAGE_BYTES) {
    const sizeInMb = (candidate.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `Ukuran file (${sizeInMb} MB) melebihi batas maksimal 3 MB.`,
    };
  }

  const mime = candidate.type.toLowerCase();
  const isAllowedMime = ALLOWED_IMAGE_MIME_TYPES.includes(
    mime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
  );

  if (!isAllowedMime) {
    return {
      valid: false,
      error: 'Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.',
    };
  }

  return { valid: true };
}

export function detectImageBufferType(buffer: Uint8Array | Buffer): string | null {
  if (!buffer || buffer.length < 4) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF (0..3) ... WEBP (8..11)
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'image/webp';
  }

  // GIF: GIF87a or GIF89a
  if (
    buffer.length >= 6 &&
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return 'image/gif';
  }

  return null;
}

export function getSafeFileExtension(mimeType: string): string {
  switch (mimeType.toLowerCase()) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    case 'image/gif':
      return '.gif';
    default:
      return '.bin';
  }
}

export function sanitizeUploadFileName(rawName: string, verifiedMimeType?: string): string {
  const base = rawName
    .replace(/^.*[\\/]/, '')
    .replace(/\.[a-zA-Z0-9]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-');

  const cleanStem = base.slice(0, 40) || 'image';
  const extension = verifiedMimeType ? getSafeFileExtension(verifiedMimeType) : '.png';
  return `${cleanStem}${extension}`;
}
