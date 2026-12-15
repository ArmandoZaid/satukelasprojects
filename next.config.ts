import type { NextConfig } from "next";
import { buildCanonicalHostRedirects } from "./src/lib/canonical-host";
import { REMOTE_IMAGE_PATTERNS } from "./src/lib/next-image-config";

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingIncludes: {
    '/api/pdfjs/**': [
      './node_modules/pdfjs-dist/build/pdf.worker.min.mjs',
      './node_modules/pdfjs-dist/cmaps/*.bcmap',
      './node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}',
      './node_modules/pdfjs-dist/wasm/*.{wasm,js}',
    ],
  },
  images: {
    remotePatterns: REMOTE_IMAGE_PATTERNS,
  },
  async redirects() {
    return [
      ...buildCanonicalHostRedirects(),
      // `app/icon.png` (duplikat 300 KB dari logo master) dihapus agar tidak
      // jadi favicon kedua; URL lamanya tetap diarahkan ke file yang sama.
      { source: '/icon.png', destination: '/brand/satukelas-logo.png', permanent: true },
    ];
  },
};

export default nextConfig;
