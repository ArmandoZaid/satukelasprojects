import type { NextConfig } from "next";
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
};

export default nextConfig;
