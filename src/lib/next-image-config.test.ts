import { afterEach, describe, expect, it, vi } from 'vitest';
import nextConfig from '../../next.config';
import {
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
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('shares a single remotePatterns source between next.config.ts and server validation', () => {
    expect(nextConfig.images?.remotePatterns).toBe(REMOTE_IMAGE_PATTERNS);
  });

  it('allows Google-hosted CMS thumbnails only on the required host and path', () => {
    expect(nextConfig.images?.remotePatterns).toContainEqual({
      protocol: 'https',
      hostname: 'encrypted-tbn0.gstatic.com',
      pathname: '/images',
    });
  });

  it('validates allowed and disallowed URLs directly via isAllowedRemoteImageUrl', () => {
    const allowed = [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200',
      'https://demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://nested.demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTest123',
    ];
    for (const raw of allowed) {
      expect(isAllowedRemoteImageUrl(new URL(raw))).toBe(true);
    }

    const rejected = [
      'http://images.unsplash.com/photo-1544717305-2782549b5136',
      'https://images.unsplash.com:8443/photo-1544717305-2782549b5136',
      'https://user:pass@images.unsplash.com/photo-1544717305-2782549b5136',
      'https://sub.images.unsplash.com/photo-1544717305-2782549b5136',
      'https://images.unsplash.com.evil.test/photo.jpg',
      'https://supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://evil-supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'http://demo-project.supabase.co/storage/v1/object/public/satukelas-media/cover.webp',
      'https://encrypted-tbn0.gstatic.com/',
      'https://encrypted-tbn0.gstatic.com/other/image.png',
      'https://encrypted-tbn0.gstatic.com/images/extra.png',
      'ftp://images.unsplash.com/photo-1544717305-2782549b5136',
    ];
    for (const raw of rejected) {
      expect(isAllowedRemoteImageUrl(new URL(raw))).toBe(false);
    }
  });

  it('maintains parity across every entry in REMOTE_IMAGE_PATTERNS', () => {
    expect(REMOTE_IMAGE_PATTERNS.length).toBeGreaterThanOrEqual(3);
    for (const pattern of REMOTE_IMAGE_PATTERNS) {
      expect(pattern.protocol).toBe('https');
      expect(pattern.hostname).toBeTruthy();

      const validUrl = sampleUrlForPattern(pattern);
      expect(isAllowedRemoteImageUrl(validUrl)).toBe(true);

      const insecureHttpUrl = sampleUrlForPattern(pattern, 'http');
      expect(isAllowedRemoteImageUrl(insecureHttpUrl)).toBe(false);

      const unexpectedPortUrl = new URL(validUrl.toString());
      unexpectedPortUrl.port = pattern.port === '8443' ? '9443' : '8443';
      expect(isAllowedRemoteImageUrl(unexpectedPortUrl)).toBe(false);

      const lookalikeHostUrl = new URL(validUrl.toString());
      lookalikeHostUrl.hostname = `${lookalikeHostUrl.hostname}.evil.test`;
      expect(isAllowedRemoteImageUrl(lookalikeHostUrl)).toBe(false);

      if (pattern.pathname && !pattern.pathname.includes('*')) {
        const wrongPathUrl = new URL(validUrl.toString());
        wrongPathUrl.pathname = `${pattern.pathname}/unexpected`;
        expect(isAllowedRemoteImageUrl(wrongPathUrl)).toBe(false);
      }
    }
  });

  it('keeps baseline patterns unchanged when R2_PUBLIC_BASE_URL is not set', async () => {
    vi.stubEnv('R2_PUBLIC_BASE_URL', '');
    vi.resetModules();

    const mod = await import('./next-image-config');
    const cfg = (await import('../../next.config')).default;

    expect(cfg.images?.remotePatterns).toBe(mod.REMOTE_IMAGE_PATTERNS);
    expect(mod.REMOTE_IMAGE_PATTERNS).toHaveLength(3);
    expect(mod.isAllowedRemoteImageUrl(new URL('https://cdn.satukelas.test/media/cover.webp'))).toBe(false);
  });

  it('adds https-only hostname from R2_PUBLIC_BASE_URL to REMOTE_IMAGE_PATTERNS while keeping a single source', async () => {
    vi.stubEnv('R2_PUBLIC_BASE_URL', 'https://cdn.satukelas.test');
    vi.resetModules();

    const mod = await import('./next-image-config');
    const cfg = (await import('../../next.config')).default;

    expect(cfg.images?.remotePatterns).toBe(mod.REMOTE_IMAGE_PATTERNS);
    expect(mod.REMOTE_IMAGE_PATTERNS).toContainEqual({
      protocol: 'https',
      hostname: 'cdn.satukelas.test',
    });
    expect(mod.isAllowedRemoteImageUrl(new URL('https://cdn.satukelas.test/media/cover.webp'))).toBe(true);
    expect(mod.isAllowedRemoteImageUrl(new URL('http://cdn.satukelas.test/media/cover.webp'))).toBe(false);
    expect(mod.isAllowedRemoteImageUrl(new URL('https://sub.cdn.satukelas.test/media/cover.webp'))).toBe(false);
  });

  it.each([
    'http://cdn.satukelas.test',
    'https://user:pass@cdn.satukelas.test',
    'https://*.evil.test',
    'https://account.r2.cloudflarestorage.com',
    'https://cdn.satukelas.test/nested-path',
    'https://cdn.satukelas.test?foo=bar',
    'not-a-valid-url',
  ])('safely ignores invalid or non-https R2_PUBLIC_BASE_URL (%s)', async (badEnv) => {
    vi.stubEnv('R2_PUBLIC_BASE_URL', badEnv);
    vi.resetModules();

    const mod = await import('./next-image-config');
    expect(mod.REMOTE_IMAGE_PATTERNS).toHaveLength(3);
  });
});
