import type { NextConfig } from "next";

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
    remotePatterns: [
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
    ],
  },
};

export default nextConfig;
