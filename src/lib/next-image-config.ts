import type { NextConfig } from 'next';

export type RemoteImagePattern = Extract<
  NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>[number],
  { hostname: string }
>;

export const REMOTE_IMAGE_PATTERNS: RemoteImagePattern[] = [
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
  patterns: readonly RemoteImagePattern[] = REMOTE_IMAGE_PATTERNS,
): boolean {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return false;
  }
  if (url.username || url.password || !url.hostname) {
    return false;
  }
  return patterns.some((pattern) => matchesRemoteImagePattern(pattern, url));
}
