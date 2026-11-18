import type { Metadata } from 'next';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, resolveSiteUrl } from '@/lib/seo';
import ContactClient from './ContactClient';

const SITE_URL = resolveSiteUrl();

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Konsultasi Buku Tahunan Sekolah Surabaya | Satukelas',
    seo_description:
      'Konsultasikan buku tahunan AR, video profil, atau dokumentasi wisuda dengan tim Satukelas Projects Surabaya. Diskusi konsep dan penawaran harga gratis.',
    seo_keywords:
      'kontak satukelas projects, vendor buku tahunan surabaya wa, harga bts surabaya, konsultasi buku tahunan surabaya',
  },
  fallback: {
    title: 'Hubungi Kami | Satukelas Projects',
    description:
      'Kirim brief proyek atau hubungi tim Satukelas Projects via WhatsApp untuk konsultasi buku tahunan.',
    image: DEFAULT_OG_IMAGE,
  },
  siteUrl: SITE_URL,
  pathname: '/contact',
});

export default function ContactPage() {
  return <ContactClient />;
}
