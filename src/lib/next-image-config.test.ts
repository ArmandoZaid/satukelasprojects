import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

describe('Next.js remote image configuration', () => {
  it('allows Google-hosted CMS thumbnails only on the required host and path', () => {
    expect(nextConfig.images?.remotePatterns).toContainEqual({
      protocol: 'https',
      hostname: 'encrypted-tbn0.gstatic.com',
      pathname: '/images',
    });
  });
});
