import {
  MAX_UPLOAD_IMAGE_BYTES,
  validateUploadedImage,
} from '@/lib/media-upload';

export interface UploadValidationState {
  allowed: boolean;
  error?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    const kb = Math.round(bytes / 1024);
    return `${kb} KB`;
  }
  const mb = (bytes / (1024 * 1024)).toFixed(1);
  return `${mb} MB`;
}

export function getUploadValidationState(file: {
  name: string;
  type: string;
  size: number;
}): UploadValidationState {
  const result = validateUploadedImage(file);
  if (!result.valid) {
    return {
      allowed: false,
      error: result.error,
    };
  }
  return {
    allowed: true,
  };
}

export { MAX_UPLOAD_IMAGE_BYTES };
