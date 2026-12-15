import type { NextConfig } from 'next';

export type RemoteImagePattern = Extract<
  NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>[number],
  { hostname: string }
>;

const SUPABASE_REMOTE_IMAGE_PATTERN: RemoteImagePattern = {
  protocol: 'https',
  hostname: '**.supabase.co',
  port: '',
};

const BASE_REMOTE_IMAGE_PATTERNS: readonly RemoteImagePattern[] = [
  {
    protocol: 'https',
    hostname: 'images.unsplash.com',
    port: '',
  },
  SUPABASE_REMOTE_IMAGE_PATTERN,
  {
    protocol: 'https',
    hostname: 'encrypted-tbn0.gstatic.com',
    port: '',
    pathname: '/images',
  },
];

const GLOB_OR_INVALID_HOST_CHARS = /[*?{}[\]!,]/;
const DNS_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function isPrivateR2Hostname(normalizedHostname: string): boolean {
  return (
    normalizedHostname === 'r2.cloudflarestorage.com' ||
    normalizedHostname.endsWith('.r2.cloudflarestorage.com')
  );
}

function isValidLiteralDnsHostname(hostname: string): boolean {
  if (!hostname || hostname.length > 253 || GLOB_OR_INVALID_HOST_CHARS.test(hostname)) {
    return false;
  }

  const labels = hostname.split('.');
  if (labels.length < 2) {
    return false;
  }

  if (labels.some((label) => label.length === 0 || label.length > 63 || !DNS_LABEL_REGEX.test(label))) {
    return false;
  }

  // RFC 3696: top-level label must not be all-numeric (also rejects IPv4 literals such as 127.0.0.1).
  if (/^\d+$/.test(labels[labels.length - 1])) {
    return false;
  }

  return true;
}

function warnInvalidR2PublicBaseUrl(reason: string): void {
  console.warn(`[next-image-config] Ignoring invalid R2_PUBLIC_BASE_URL: ${reason}`);
}

function parseR2PublicPattern(rawBaseUrl: string | undefined): RemoteImagePattern | null {
  const trimmed = rawBaseUrl?.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.includes('?') || trimmed.includes('#')) {
    warnInvalidR2PublicBaseUrl('query strings and fragments are not allowed.');
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    warnInvalidR2PublicBaseUrl('not a valid URL.');
    return null;
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    parsed.pathname !== '/' ||
    !parsed.hostname
  ) {
    warnInvalidR2PublicBaseUrl('must be an https:// origin without credentials, path, query, or hash.');
    return null;
  }

  const lowerHostname = parsed.hostname.toLowerCase();
  const normalizedForDenylist = lowerHostname.replace(/\.+$/, '');

  if (isPrivateR2Hostname(normalizedForDenylist)) {
    warnInvalidR2PublicBaseUrl('private R2 API endpoints are not allowed.');
    return null;
  }

  const normalizedHostname = lowerHostname.endsWith('.') ? lowerHostname.slice(0, -1) : lowerHostname;

  if (!isValidLiteralDnsHostname(normalizedHostname)) {
    warnInvalidR2PublicBaseUrl('hostname must be a valid literal DNS domain name.');
    return null;
  }

  return {
    protocol: 'https',
    hostname: normalizedHostname,
    port: parsed.port,
  };
}

export function getRemoteImagePatterns(
  r2PublicBaseUrl: string | undefined = process.env.R2_PUBLIC_BASE_URL,
): RemoteImagePattern[] {
  const r2Pattern = parseR2PublicPattern(r2PublicBaseUrl);
  if (!r2Pattern) {
    return [...BASE_REMOTE_IMAGE_PATTERNS];
  }

  const alreadyPresent = BASE_REMOTE_IMAGE_PATTERNS.some(
    (pattern) =>
      pattern.protocol === r2Pattern.protocol &&
      pattern.hostname.toLowerCase() === r2Pattern.hostname &&
      (pattern.port ?? '') === (r2Pattern.port ?? '') &&
      pattern.pathname === undefined,
  );

  return alreadyPresent
    ? [...BASE_REMOTE_IMAGE_PATTERNS]
    : [...BASE_REMOTE_IMAGE_PATTERNS, r2Pattern];
}

function parseSupabaseProjectHostname(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed || trimmed.includes('?') || trimmed.includes('#')) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (
    parsed.protocol !== 'https:' ||
    parsed.username ||
    parsed.password ||
    parsed.port ||
    parsed.pathname !== '/' ||
    !isValidLiteralDnsHostname(parsed.hostname) ||
    !matchesRemoteImagePattern(SUPABASE_REMOTE_IMAGE_PATTERN, parsed)
  ) {
    return null;
  }
  return parsed.hostname;
}

/**
 * Pola persis keluaran `/api/admin/upload`: objek publik bucket
 * `satukelas-media` di proyek Supabase aplikasi (`NEXT_PUBLIC_SUPABASE_URL`)
 * dan `media/` di domain publik R2 (`R2_PUBLIC_BASE_URL`). Dipakai validasi
 * CMS foto Tentang; `remotePatterns` global `next/image` tidak berubah.
 */
export function getUploadMediaImagePatterns(
  r2PublicBaseUrl: string | undefined = process.env.R2_PUBLIC_BASE_URL,
  supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL,
): RemoteImagePattern[] {
  const patterns: RemoteImagePattern[] = [];
  const supabaseHostname = parseSupabaseProjectHostname(supabaseUrl);
  if (supabaseHostname) {
    patterns.push({
      protocol: 'https',
      hostname: supabaseHostname,
      port: '',
      pathname: '/storage/v1/object/public/satukelas-media/*',
    });
  }
  const r2Pattern = parseR2PublicPattern(r2PublicBaseUrl);
  if (r2Pattern) patterns.push({ ...r2Pattern, pathname: '/media/*' });
  return patterns;
}

export const REMOTE_IMAGE_PATTERNS: RemoteImagePattern[] = getRemoteImagePatterns();

function escapeRegexLiteral(value: string): string {
  return value.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
}

function compileHostnamePattern(hostnamePattern: string): RegExp {
  const normalized = hostnamePattern.toLowerCase();
  let regex = '^';

  for (let i = 0; i < normalized.length; ) {
    if (normalized[i] === '*') {
      if (normalized[i + 1] === '*') {
        if (normalized[i + 2] === '.') {
          regex += '(?:[^.]+\\.)+';
          i += 3;
        } else {
          regex += '(?:[^.]+\\.)*[^.]+';
          i += 2;
        }
      } else {
        regex += '[^.]+';
        i += 1;
      }
      continue;
    }

    regex += escapeRegexLiteral(normalized[i]);
    i += 1;
  }

  regex += '$';
  return new RegExp(regex);
}

function compilePathnamePattern(pathnamePattern: string): RegExp {
  let regex = '^';

  for (let i = 0; i < pathnamePattern.length; ) {
    if (pathnamePattern[i] === '*') {
      if (pathnamePattern[i + 1] === '*') {
        regex += '.*';
        i += 2;
      } else {
        regex += '[^/]*';
        i += 1;
      }
      continue;
    }

    regex += escapeRegexLiteral(pathnamePattern[i]);
    i += 1;
  }

  regex += '$';
  return new RegExp(regex);
}

export function matchesRemoteImagePattern(pattern: RemoteImagePattern, url: URL): boolean {
  if (pattern.protocol !== undefined) {
    if (pattern.protocol.replace(/:$/, '') !== url.protocol.replace(/:$/, '')) {
      return false;
    }
  }

  if ((pattern.port ?? '') !== url.port) {
    return false;
  }

  if (!compileHostnamePattern(pattern.hostname).test(url.hostname.toLowerCase())) {
    return false;
  }

  if (pattern.search !== undefined && pattern.search !== url.search) {
    return false;
  }

  const pathnamePattern = pattern.pathname ?? '**';
  if (!compilePathnamePattern(pathnamePattern).test(url.pathname)) {
    return false;
  }

  return true;
}

export function isAllowedRemoteImageUrl(
  url: URL,
  patterns: readonly RemoteImagePattern[] = getRemoteImagePatterns(),
): boolean {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return false;
  }
  if (url.username || url.password || !url.hostname) {
    return false;
  }
  return patterns.some((pattern) => matchesRemoteImagePattern(pattern, url));
}
