import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasRemoteMatch, matchRemotePattern } from 'next/dist/shared/lib/match-remote-pattern';
import nextConfig from '../../next.config';
import {
  getRemoteImagePatterns,
  isAllowedRemoteImageUrl,
  REMOTE_IMAGE_PATTERNS,
  type RemoteImagePattern,
} from './next-image-config';

function sampleUrlForPattern(pattern: RemoteImagePattern, protocolOverride?: string): URL {
  const protocol = protocolOverride ?? pattern.protocol ?? 'https';
  const hostname = pattern.hostname.startsWith('**.')
    ? `demo.${pattern.hostname.slice(3)}`
    : pattern.hostname.startsWith('*.')
      ? `demo.${pattern.hostname.slice(2)}`
      : pattern.hostname;
  const port = pattern.port ? `:${pattern.port}` : '';
  const pathname = pattern.pathname
    ? pattern.pathname.replace(/\*+/g, 'sample')
    : '/sample/image.webp';
  return new URL(`${protocol}://${hostname}${port}${pathname}`);
}

describe('Next.js remote image configuration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('shares a single remotePatterns source between next.config.ts and server validation', () => {
    expect(nextConfig.images?.remotePatterns).toBe(REMOTE_IMAGE_PATTERNS);
  });

  it('allows Google-hosted CMS thumbnails only on the required host, default port, and path', () => {
    expect(nextConfig.images?.remotePatterns).toContainEqual({
      protocol: 'https',
      hostname: 'encrypted-tbn0.gstatic.com',
      port: '',
      pathname: '/images',
    });
  });

  it('validates allowed and disallowed URLs with both Next.js matchRemotePattern and isAllowedRemoteImageUrl', () => {
    const allowed = [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200',
      'https://demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://nested.demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTest123',
      'https://encrypted-tbn0.gstatic.com/other/../images',
    ];
    for (const raw of allowed) {
      const url = new URL(raw);
      expect(isAllowedRemoteImageUrl(url)).toBe(true);
      expect(hasRemoteMatch([], REMOTE_IMAGE_PATTERNS, url)).toBe(true);
    }

    const rejected = [
      'http://images.unsplash.com/photo-1544717305-2782549b5136',
      'https://images.unsplash.com:8443/photo-1544717305-2782549b5136',
      'https://demo-project.supabase.co:8443/storage/v1/object/public/satukelas-media/cover.webp',
      'https://encrypted-tbn0.gstatic.com:8443/images?q=tbn:ANd9GcTest123',
      'https://sub.images.unsplash.com/photo-1544717305-2782549b5136',
      'https://images.unsplash.com.evil.test/photo.jpg',
      'https://supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://evil-supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'http://demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://bucket.r2.cloudflarestorage.com./img.png',
      'https://encrypted-tbn0.gstatic.com/',
      'https://encrypted-tbn0.gstatic.com/other/image.png',
      'https://encrypted-tbn0.gstatic.com/images/extra.png',
      'https://encrypted-tbn0.gstatic.com/images2',
      'https://encrypted-tbn0.gstatic.com/images/../other',
      'https://encrypted-tbn0.gstatic.com/images/%2e%2e/secret',
      'ftp://images.unsplash.com/photo-1544717305-2782549b5136',
    ];
    for (const raw of rejected) {
      const url = new URL(raw);
      expect(isAllowedRemoteImageUrl(url)).toBe(false);
      expect(hasRemoteMatch([], REMOTE_IMAGE_PATTERNS, url)).toBe(false);
    }

    // Userinfo is rejected fail-closed by server URL validation even when Next's pattern matcher ignores userinfo
    expect(isAllowedRemoteImageUrl(new URL('https://user:pass@images.unsplash.com/photo-1544717305-2782549b5136'))).toBe(false);
  });

  it('maintains parity across every entry in REMOTE_IMAGE_PATTERNS with Next.js matchRemotePattern', () => {
    expect(REMOTE_IMAGE_PATTERNS.length).toBeGreaterThanOrEqual(3);
    for (const pattern of REMOTE_IMAGE_PATTERNS) {
      expect(pattern.protocol).toBe('https');
      expect(pattern.hostname).toBeTruthy();
      expect(pattern.port).toBe('');

      const validUrl = sampleUrlForPattern(pattern);
      expect(isAllowedRemoteImageUrl(validUrl)).toBe(true);
      expect(matchRemotePattern(pattern, validUrl)).toBe(true);

      const insecureHttpUrl = sampleUrlForPattern(pattern, 'http');
      expect(isAllowedRemoteImageUrl(insecureHttpUrl)).toBe(false);
      expect(matchRemotePattern(pattern, insecureHttpUrl)).toBe(false);

      const unexpectedPortUrl = new URL(validUrl.toString());
      unexpectedPortUrl.port = pattern.port === '8443' ? '9443' : '8443';
      expect(isAllowedRemoteImageUrl(unexpectedPortUrl)).toBe(false);
      expect(matchRemotePattern(pattern, unexpectedPortUrl)).toBe(false);

      const lookalikeHostUrl = new URL(validUrl.toString());
      lookalikeHostUrl.hostname = `${lookalikeHostUrl.hostname}.evil.test`;
      expect(isAllowedRemoteImageUrl(lookalikeHostUrl)).toBe(false);
      expect(matchRemotePattern(pattern, lookalikeHostUrl)).toBe(false);

      if (pattern.pathname && !pattern.pathname.includes('*')) {
        const wrongPathUrl = new URL(validUrl.toString());
        wrongPathUrl.pathname = `${pattern.pathname}/unexpected`;
        expect(isAllowedRemoteImageUrl(wrongPathUrl)).toBe(false);
        expect(matchRemotePattern(pattern, wrongPathUrl)).toBe(false);
      }
    }
  });

  it('keeps baseline patterns unchanged without warning when R2_PUBLIC_BASE_URL is not set', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubEnv('R2_PUBLIC_BASE_URL', '');
    vi.resetModules();

    const mod = await import('./next-image-config');
    const cfg = (await import('../../next.config')).default;

    expect(warnSpy).not.toHaveBeenCalled();
    expect(cfg.images?.remotePatterns).toBe(mod.REMOTE_IMAGE_PATTERNS);
    expect(mod.REMOTE_IMAGE_PATTERNS).toHaveLength(3);
    expect(mod.isAllowedRemoteImageUrl(new URL('https://cdn.satukelas.test/media/cover.webp'))).toBe(false);
    expect(hasRemoteMatch([], mod.REMOTE_IMAGE_PATTERNS, new URL('https://cdn.satukelas.test/media/cover.webp'))).toBe(false);
  });

  it('adds https-only literal hostname with explicit port="" from R2_PUBLIC_BASE_URL and keeps Next.js matcher parity', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubEnv('R2_PUBLIC_BASE_URL', 'https://CDN.SATUKELAS.TEST.');
    vi.resetModules();

    const mod = await import('./next-image-config');
    const cfg = (await import('../../next.config')).default;

    expect(warnSpy).not.toHaveBeenCalled();
    expect(cfg.images?.remotePatterns).toBe(mod.REMOTE_IMAGE_PATTERNS);
    expect(mod.REMOTE_IMAGE_PATTERNS).toContainEqual({
      protocol: 'https',
      hostname: 'cdn.satukelas.test',
      port: '',
    });

    const allowedUrl = new URL('https://cdn.satukelas.test/media/cover.webp');
    expect(mod.isAllowedRemoteImageUrl(allowedUrl)).toBe(true);
    expect(hasRemoteMatch([], mod.REMOTE_IMAGE_PATTERNS, allowedUrl)).toBe(true);

    for (const disallowedRaw of [
      'http://cdn.satukelas.test/media/cover.webp',
      'https://cdn.satukelas.test:8443/media/cover.webp',
      'https://sub.cdn.satukelas.test/media/cover.webp',
      'https://bucket.r2.cloudflarestorage.com./img.png',
    ]) {
      const disallowedUrl = new URL(disallowedRaw);
      expect(mod.isAllowedRemoteImageUrl(disallowedUrl)).toBe(false);
      expect(hasRemoteMatch([], mod.REMOTE_IMAGE_PATTERNS, disallowedUrl)).toBe(false);
    }

    expect(mod.isAllowedRemoteImageUrl(new URL('https://user:pass@cdn.satukelas.test/media/cover.webp'))).toBe(false);
  });

  it.each([
    'http://cdn.satukelas.test',
    'https://user:pass@cdn.satukelas.test',
    'https://*.evil.test',
    'https://cdn.*.test',
    'https://cdn.{a,b}.test',
    'https://cdn.?.test',
    'https://cdn.[ab].test',
    'https://cdn.!a.test',
    'https://cdn.a,b.test',
    'https://a_b.satukelas.test',
    'https://-bad.satukelas.test',
    'https://bad-.satukelas.test',
    'https://bad..satukelas.test',
    'https://localhost',
    'https://127.0.0.1',
    'https://192.168.1.1.',
    'https://0x7f.0.0.1',
    'https://2130706433',
    'https://[::1]',
    'https://[::ffff:127.0.0.1]',
    'https://account.r2.cloudflarestorage.com',
    'https://bucket.r2.cloudflarestorage.com.',
    'https://BUCKET.R2.CLOUDFLARESTORAGE.COM.',
    'https://r2.cloudflarestorage.com.',
    'https://r2.cloudflarestorage.com',
    'https://cdn.satukelas.test/nested-path',
    'https://cdn.satukelas.test?foo=bar',
    'https://cdn.satukelas.test?',
    'https://cdn.satukelas.test#',
    'not-a-valid-url',
  ])('fail-closes and warns on invalid R2_PUBLIC_BASE_URL (%s)', async (badEnv) => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const patterns = getRemoteImagePatterns(badEnv);

    expect(patterns).toHaveLength(3);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    // Ensure brace-glob / wildcard hosts never leak through Next.js matchRemotePattern
    for (const probe of [
      'https://cdn.a.test/img.png',
      'https://cdn.b.test/img.png',
      'https://cdn.x.test/img.png',
      'https://bucket.r2.cloudflarestorage.com/img.png',
      'https://bucket.r2.cloudflarestorage.com./img.png',
      'https://127.0.0.1/img.png',
      'https://[::1]/img.png',
    ]) {
      const probeUrl = new URL(probe);
      expect(isAllowedRemoteImageUrl(probeUrl, patterns)).toBe(false);
      expect(hasRemoteMatch([], patterns, probeUrl)).toBe(false);
    }
  });
});

describe('getUploadMediaImagePatterns (CMS about-photo allowlist)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('limits Supabase to the app project + satukelas-media bucket and R2 to media/', async () => {
    const { getUploadMediaImagePatterns } = await import('./next-image-config');
    expect(getUploadMediaImagePatterns('https://media.satukelas.test', 'https://abcd.supabase.co')).toEqual([
      { protocol: 'https', hostname: 'abcd.supabase.co', port: '', pathname: '/storage/v1/object/public/satukelas-media/*' },
      { protocol: 'https', hostname: 'media.satukelas.test', port: '', pathname: '/media/*' },
    ]);
  });

  it('reads both origins from env by default and returns nothing when unset', async () => {
    const { getUploadMediaImagePatterns } = await import('./next-image-config');
    vi.stubEnv('R2_PUBLIC_BASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect(getUploadMediaImagePatterns()).toEqual([]);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://abcd.supabase.co/');
    expect(getUploadMediaImagePatterns().map((p) => p.hostname)).toEqual(['abcd.supabase.co']);
  });

  it.each([
    'http://abcd.supabase.co',
    'https://abcd.supabase.co/rest',
    'https://abcd.supabase.co?x',
    'https://user:pw@abcd.supabase.co',
    'https://abcd.supabase.co:8443',
    'https://db.example.com',
    'https://**.supabase.co',
    'not a url',
  ])('ignores an unusable NEXT_PUBLIC_SUPABASE_URL %s', async (supabaseUrl) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { getUploadMediaImagePatterns } = await import('./next-image-config');
    expect(getUploadMediaImagePatterns('', supabaseUrl)).toEqual([]);
  });

  it.each([
    ['https://abcd.supabase.co/storage/v1/object/public/satukelas-media/foto.jpg', true],
    ['https://media.satukelas.test/media/foto.jpg', true],
    ['https://other.supabase.co/storage/v1/object/public/satukelas-media/foto.jpg', false],
    ['https://abcd.supabase.co/storage/v1/object/public/other/foto.jpg', false],
    ['https://abcd.supabase.co/storage/v1/object/public/satukelas-media/a/foto.jpg', false],
    ['https://media.satukelas.test/ar/foto.jpg', false],
    ['https://media.satukelas.test/foto.jpg', false],
    ['https://media.satukelas.test/media/a/foto.jpg', false],
  ])('matches %s → %s', async (raw, expected) => {
    const { getUploadMediaImagePatterns, matchesRemoteImagePattern } = await import('./next-image-config');
    const patterns = getUploadMediaImagePatterns('https://media.satukelas.test', 'https://abcd.supabase.co');
    expect(patterns.some((p) => matchesRemoteImagePattern(p, new URL(raw)))).toBe(expected);
  });
});
