import type { Metadata } from 'next';
import { ArDemoClient } from '@/components/ar/ArDemoClient';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, resolveSiteUrl } from '@/lib/seo';

const SITE_URL = resolveSiteUrl();

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Demo WebAR Buku Tahunan Sekolah | Satukelas Projects',
    seo_description:
      'Coba fitur Augmented Reality buku tahunan sekolah Satukelas Projects: pindai foto target langsung dari browser ponsel tanpa memasang aplikasi.',
    seo_keywords: 'demo webar buku tahunan, augmented reality sekolah, coba ar buku tahunan, mindar yearbook surabaya',
  },
  fallback: {
    title: 'Demo Augmented Reality (WebAR) Buku Tahunan | Satukelas Projects',
    description:
      'Teknologi WebAR foto buku tahunan sekolah interaktif. Pindai langsung dari peramban tanpa instalasi aplikasi.',
    image: DEFAULT_OG_IMAGE,
  },
  siteUrl: SITE_URL,
  pathname: '/ar-demo',
});

export default function ArDemoPage() {
  return <ArDemoClient />;
}
