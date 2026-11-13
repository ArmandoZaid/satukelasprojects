import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';
import AboutClient from './AboutClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Tentang Satukelas Projects | Vendor Buku Tahunan Sekolah Surabaya',
    seo_description:
      'Kenali profil Satukelas Projects, studio kreatif di Surabaya yang mengkhususkan diri dalam produksi buku tahunan sekolah interaktif WebAR, video profile, dan dokumentasi sekolah.',
    seo_keywords:
      'tentang satukelas projects, vendor buku tahunan surabaya, tim bts sekolah surabaya, studio kreatif surabaya',
  },
  fallback: {
    title: 'Tentang Kami | Satukelas Projects',
    description:
      'Kenali tim kreatif Satukelas Projects dan pendekatan kami dalam mengabadikan kenangan sekolah.',
    image: '/brand/satukelas-logo.png',
  },
  siteUrl: SITE_URL,
  pathname: '/about',
});

export default function AboutPage() {
  return <AboutClient />;
}
