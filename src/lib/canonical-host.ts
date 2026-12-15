import type { NextConfig } from 'next';

type Redirect = Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>[number];

export const CANONICAL_ORIGIN = 'https://yearbooksurabaya.com';

/**
 * 301 permanen dari www ke domain utama. Path dan query ikut diteruskan oleh
 * Next.js. Nilai host di-anchor (^...$) oleh Next.js sehingga localhost,
 * domain utama, dan host lain tidak terpengaruh.
 */
export function buildCanonicalHostRedirects(): Redirect[] {
  return [
    {
      source: '/:path*',
      has: [{ type: 'host', value: 'www\\.yearbooksurabaya\\.com' }],
      destination: `${CANONICAL_ORIGIN}/:path*`,
      statusCode: 301,
    },
  ];
}
