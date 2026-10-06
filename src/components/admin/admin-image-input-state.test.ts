import { describe, expect, it } from 'vitest';
import {
  formatFileSize,
  getUploadValidationState,
} from './admin-image-input-state';

describe('AdminImageInput state logic', () => {
  it('formats file sizes accurately', () => {
    expect(formatFileSize(500 * 1024)).toBe('500 KB');
    expect(formatFileSize(2.4 * 1024 * 1024)).toBe('2.4 MB');
    expect(formatFileSize(3 * 1024 * 1024)).toBe('3.0 MB');
  });

  it('rejects files over 3 MB with user-facing error', () => {
    const validState = getUploadValidationState({
      name: 'banner.jpg',
      type: 'image/jpeg',
      size: 2.8 * 1024 * 1024,
    });
    expect(validState.allowed).toBe(true);
    expect(validState.error).toBeUndefined();

    const invalidSizeState = getUploadValidationState({
      name: 'huge.jpg',
      type: 'image/jpeg',
      size: 3.2 * 1024 * 1024,
    });
    expect(invalidSizeState.allowed).toBe(false);
    expect(invalidSizeState.error).toContain('3 MB');
  });

  it('rejects unsupported file formats', () => {
    const invalidTypeState = getUploadValidationState({
      name: 'contract.pdf',
      type: 'application/pdf',
      size: 100 * 1024,
    });
    expect(invalidTypeState.allowed).toBe(false);
    expect(invalidTypeState.error).toContain('Format gambar tidak didukung');
  });
});
