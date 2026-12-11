import 'server-only';

import { isAllowedRemoteImageUrl } from './next-image-config';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function normalizeOptionalText(
  value: unknown,
  label: string,
  createError: (message: string) => Error,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw createError(`${label} harus berupa teks.`);
  return value.trim();
}

export function validateSafeUrl(
  value: string,
  label: string,
  createError: (message: string) => Error,
  options: { allowRelative?: boolean } = { allowRelative: true },
): string {
  if (!value) return '';
  const allowRelative = options.allowRelative !== false;

  if (/[\\\x00-\x1f\x7f]/.test(value) || value.startsWith('//')) {
    throw createError(
      allowRelative
        ? `${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`
        : `${label} harus berupa URL http(s) yang valid.`,
    );
  }

  if (value.startsWith('/')) {
    if (!allowRelative) {
      throw createError(`${label} harus berupa URL http(s) yang valid.`);
    }
    const pathname = value.split(/[?#]/)[0];
    if (pathname.split('/').includes('..')) {
      throw createError(`${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`);
    }
    try {
      const parsed = new URL(value, 'https://assets.invalid');
      if (parsed.origin === 'https://assets.invalid' && parsed.pathname.startsWith('/') && !parsed.pathname.startsWith('//')) {
        return value;
      }
    } catch {
      // Jatuh ke error di bawah.
    }
    throw createError(`${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`);
  }

  try {
    const parsed = new URL(value);
    if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password && parsed.hostname) {
      return value;
    }
  } catch {
    // Jatuh ke error di bawah.
  }

  throw createError(
    allowRelative
      ? `${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`
      : `${label} harus berupa URL http(s) yang valid.`,
  );
}

export function validateRemoteImageOrRelativeUrl(
  value: string,
  label: string,
  createError: (message: string) => Error,
): string {
  const normalized = validateSafeUrl(value, label, createError, { allowRelative: true });
  if (!normalized) return '';

  if (normalized.startsWith('/')) {
    const parsed = new URL(normalized, 'https://assets.invalid');
    if (parsed.search || parsed.hash) {
      throw createError(`${label} lokal tidak boleh menyertakan query string atau fragment.`);
    }
    return normalized;
  }

  const parsed = new URL(normalized);
  if (!isAllowedRemoteImageUrl(parsed)) {
    throw createError(
      `${label} harus berasal dari domain, protokol, dan path gambar yang diizinkan atau path lokal yang diawali '/'.`,
    );
  }
  return normalized;
}
