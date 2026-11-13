import type { Metadata } from 'next';
import { ArDemoClient } from '@/components/ar/ArDemoClient';
import { buildSeoMetadata } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Demo Augmented Reality (WebAR) Buku Tahunan Sekolah | Satukelas Projects',
    seo_description:
      'Coba langsung fitur Augmented Reality (AR) Buku Tahunan Sekolah Satukelas Projects. Pindai foto target langsung dari browser smartphone Anda tanpa install aplikasi.',
    seo_keywords: 'demo webar buku tahunan, augmented reality sekolah, coba ar buku tahunan, mindar yearbook surabaya',
  },
  fallback: {
    title: 'Demo Augmented Reality (WebAR) Buku Tahunan | Satukelas Projects',
    description:
      'Teknologi WebAR foto buku tahunan sekolah interaktif. Pindai langsung dari peramban tanpa instalasi aplikasi.',
    image: '/brand/satukelas-logo.png',
  },
  siteUrl: SITE_URL,
  pathname: '/ar-demo',
});

export default function ArDemoPage() {
  return <ArDemoClient />;
}
