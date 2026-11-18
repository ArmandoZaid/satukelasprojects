import type { Metadata } from 'next';
import HomePageClient from '@/components/home/HomePageClient';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, resolveSiteUrl } from '@/lib/seo';
import {
  getServerHomepageContent,
  getServerPortfolio,
  getServerServices,
  getServerSiteSettings,
  getServerTestimonials,
} from '@/lib/server-content';

const SITE_URL = resolveSiteUrl();

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Buku Tahunan Sekolah AR & Video Profil Surabaya | Satukelas',
    seo_description:
      'Satukelas Projects membuat buku tahunan sekolah dengan fitur AR, video profil, after movie, dan dokumentasi wisuda untuk sekolah di Surabaya dan sekitarnya.',
    seo_keywords:
      'buku tahunan sekolah surabaya, yearbook surabaya, buku tahunan ar, video profil sekolah, dokumentasi wisuda surabaya',
  },
  fallback: {
    title: 'Satukelas Projects',
    description: 'Produksi kreatif sekolah dari Surabaya.',
    image: DEFAULT_OG_IMAGE,
  },
  siteUrl: SITE_URL,
  pathname: '/',
});

export default async function HomePage() {
  const [settings, services, portfolio, homepage, testimonials] = await Promise.all([
    getServerSiteSettings(),
    getServerServices(),
    getServerPortfolio(),
    getServerHomepageContent(),
    getServerTestimonials(),
  ]);

  return (
    <HomePageClient
      settings={settings}
      services={services}
      portfolio={portfolio}
      homepage={homepage}
      testimonials={testimonials}
    />
  );
}
