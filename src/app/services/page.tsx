import type { Metadata } from 'next';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, resolveSiteUrl } from '@/lib/seo';
import { getServerServices, getServerSiteSettings } from '@/lib/server-content';
import ServicesClient from './ServicesClient';

const SITE_URL = resolveSiteUrl();

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Layanan Buku Tahunan AR & Video Profil Sekolah | Satukelas',
    seo_description:
      'Layanan buku tahunan sekolah dengan fitur AR, video profil sinematik, dokumentasi wisuda, photobooth, dan branding sekolah dari Satukelas Projects Surabaya.',
    seo_keywords:
      'buku tahunan sekolah surabaya, buku tahunan ar, video profil sekolah surabaya, cetak bts surabaya, photobooth wisuda, after movie pensi',
  },
  fallback: {
    title: 'Layanan Produksi Kreatif Sekolah | Satukelas Projects',
    description:
      'Pilihan layanan produksi kreatif buku tahunan AR, video profil, dan wisuda dari Satukelas Projects.',
    image: DEFAULT_OG_IMAGE,
  },
  siteUrl: SITE_URL,
  pathname: '/services',
});

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServerServices(), getServerSiteSettings()]);
  return <ServicesClient services={services} settings={settings} />;
}
