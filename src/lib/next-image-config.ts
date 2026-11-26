import type { NextConfig } from 'next';

export type RemoteImagePattern = Extract<
  NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>[number],
  { hostname: string }
>;

const BASE_REMOTE_IMAGE_PATTERNS: readonly RemoteImagePattern[] = [
  {
    protocol: 'https',
    hostname: 'images.unsplash.com',
  },
  {
    protocol: 'https',
    hostname: '**.supabase.co',
  },
  {
    protocol: 'https',
    hostname: 'encrypted-tbn0.gstatic.com',
    pathname: '/images',
  },
];

function parseR2PublicPattern(rawBaseUrl: string | undefined): RemoteImagePattern | null {
  const trimmed = rawBaseUrl?.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash ||
      parsed.pathname !== '/' ||
      !parsed.hostname ||
      parsed.hostname.includes('*') ||
      parsed.hostname.endsWith('.r2.cloudflarestorage.com')
    ) {
      return null;
    }

    return {
      protocol: 'https',
      hostname: parsed.hostname.toLowerCase(),
      ...(parsed.port ? { port: parsed.port } : {}),
    };
  } catch {
    return null;
  }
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
