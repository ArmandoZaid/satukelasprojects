import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';
import ContactClient from './ContactClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Hubungi & Konsultasi Buku Tahunan Sekolah Surabaya | Satukelas Projects',
    seo_description:
      'Konsultasikan kebutuhan buku tahunan sekolah AR, video profile, dan dokumentasi wisuda bersama Satukelas Projects Surabaya. Dapatkan penawaran harga dan diskusi konsep gratis.',
    seo_keywords:
      'kontak satukelas projects, vendor buku tahunan surabaya wa, harga bts surabaya, konsultasi buku tahunan surabaya',
  },
  fallback: {
    title: 'Hubungi Kami | Satukelas Projects',
    description:
      'Kirim brief proyek atau hubungi tim Satukelas Projects via WhatsApp untuk konsultasi buku tahunan.',
    image: '/brand/satukelas-logo.png',
  },
  siteUrl: SITE_URL,
  pathname: '/contact',
});

export default function ContactPage() {
  return <ContactClient />;
}
