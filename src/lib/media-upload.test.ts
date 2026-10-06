import { describe, expect, it } from 'vitest';
import {
  MAX_UPLOAD_IMAGE_BYTES,
  MAX_UPLOAD_IMAGE_MB,
  ALLOWED_IMAGE_MIME_TYPES,
  validateUploadedImage,
  sanitizeUploadFileName,
  detectImageBufferType,
  getSafeFileExtension,
} from './media-upload';

describe('media upload validation', () => {
  it('sets max image upload limit to 3 MB', () => {
    expect(MAX_UPLOAD_IMAGE_MB).toBe(3);
    expect(MAX_UPLOAD_IMAGE_BYTES).toBe(3 * 1024 * 1024);
  });

  it('exposes supported raster image mime types', () => {
    expect(ALLOWED_IMAGE_MIME_TYPES).toContain('image/jpeg');
    expect(ALLOWED_IMAGE_MIME_TYPES).toContain('image/png');
    expect(ALLOWED_IMAGE_MIME_TYPES).toContain('image/webp');
    expect(ALLOWED_IMAGE_MIME_TYPES).toContain('image/gif');
  });

  it('accepts valid image mime types within size limit', () => {
    const validFile = {
      name: 'banner-bts.png',
      type: 'image/png',
      size: 1.5 * 1024 * 1024,
    };

    const result = validateUploadedImage(validFile);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('rejects files exceeding 3 MB with a descriptive message', () => {
    const oversizedFile = {
      name: 'heavy-photo.jpg',
      type: 'image/jpeg',
      size: 3 * 1024 * 1024 + 1,
    };

    const result = validateUploadedImage(oversizedFile);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/3 MB/i);
  });

  it('rejects non-image or dangerous mime types', () => {
    const invalidFiles = [
      { name: 'document.pdf', type: 'application/pdf', size: 1024 },
      { name: 'script.js', type: 'text/javascript', size: 500 },
      { name: 'markup.html', type: 'text/html', size: 500 },
      { name: 'binary.exe', type: 'application/octet-stream', size: 500 },
    ];

    for (const file of invalidFiles) {
      const result = validateUploadedImage(file);
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/format gambar/i);
    }
  });

  it('detects genuine image types from buffer magic bytes', () => {
    // JPEG: FF D8 FF
    const jpegBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    expect(detectImageBufferType(jpegBuffer)).toBe('image/jpeg');

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(detectImageBufferType(pngBuffer)).toBe('image/png');

    // WebP: RIFF ... WEBP
    const webpBuffer = Buffer.from([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    expect(detectImageBufferType(webpBuffer)).toBe('image/webp');

    // GIF89a
    const gifBuffer = Buffer.from('GIF89a...', 'binary');
    expect(detectImageBufferType(gifBuffer)).toBe('image/gif');

    // Fake / text / html / binary
    const htmlBuffer = Buffer.from('<html><body>Hello</body></html>');
    expect(detectImageBufferType(htmlBuffer)).toBeNull();

    const randomBuffer = Buffer.from('fake image content');
    expect(detectImageBufferType(randomBuffer)).toBeNull();
  });

  it('maps verified mime types to safe extensions strictly', () => {
    expect(getSafeFileExtension('image/jpeg')).toBe('.jpg');
    expect(getSafeFileExtension('image/png')).toBe('.png');
    expect(getSafeFileExtension('image/webp')).toBe('.webp');
    expect(getSafeFileExtension('image/gif')).toBe('.gif');
    expect(getSafeFileExtension('application/pdf')).toBe('.bin');
  });

  it('sanitizes filename and prevents client extension spoofing', () => {
    const dirtyName = '../../etc/passwd..custom#photo 2026!payload.html';
    const clean = sanitizeUploadFileName(dirtyName, 'image/png');

    expect(clean).not.toContain('..');
    expect(clean).not.toContain('/');
    expect(clean).not.toContain('\\');
    expect(clean).not.toContain('.html');
    expect(clean).toMatch(/\.png$/);
  });
});
