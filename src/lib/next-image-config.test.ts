import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';
import { REMOTE_IMAGE_PATTERNS } from './next-image-config';

describe('Next.js remote image configuration', () => {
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
});
