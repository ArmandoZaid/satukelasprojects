import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';
import ServicesClient from './ServicesClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Layanan Buku Tahunan AR & Video Profil | Satukelas Projects Surabaya',
    seo_description:
      'Layanan produksi kreatif sekolah: buku tahunan sekolah interaktif (WebAR), video profile sinematik, dokumentasi wisuda, photobooth, dan branding sekolah di Surabaya.',
    seo_keywords:
      'buku tahunan sekolah surabaya, buku tahunan ar, video profil sekolah surabaya, cetak bts surabaya, photobooth wisuda, after movie pensi',
  },
  fallback: {
    title: 'Layanan Produksi Kreatif Sekolah | Satukelas Projects',
    description:
      'Pilihan layanan produksi kreatif buku tahunan AR, video profil, dan wisuda dari Satukelas Projects.',
    image: '/brand/satukelas-logo.png',
  },
  siteUrl: SITE_URL,
  pathname: '/services',
});

export default function ServicesPage() {
  return <ServicesClient />;
}
