import type { Metadata } from 'next';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, resolveSiteUrl } from '@/lib/seo';
import { getServerPortfolio, getServerPortfolioCategories } from '@/lib/server-content';
import PortfolioClient from './PortfolioClient';

const SITE_URL = resolveSiteUrl();

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Portofolio Buku Tahunan & Video Sekolah Surabaya | Satukelas',
    seo_description:
      'Arsip karya buku tahunan sekolah dengan AR, video profil, after movie pensi, dan dokumentasi wisuda untuk sekolah di Surabaya dan Jawa Timur.',
    seo_keywords:
      'portofolio buku tahunan, contoh bts sekolah, yearbook surabaya, video profil sekolah jawa timur, after movie sekolah',
  },
  fallback: {
    title: 'Portofolio Proyek Kreatif Sekolah | Satukelas Projects',
    description:
      'Arsip karya buku tahunan, video profile, dan dokumentasi sekolah dari Satukelas Projects.',
    image: DEFAULT_OG_IMAGE,
  },
  siteUrl: SITE_URL,
  pathname: '/portfolio',
});

export default async function PortfolioPage() {
  const [portfolio, portfolioCategories] = await Promise.all([getServerPortfolio(), getServerPortfolioCategories()]);
  return <PortfolioClient portfolio={portfolio} portfolioCategories={portfolioCategories} />;
}
