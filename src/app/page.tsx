import type { Metadata } from 'next';
import HomePageClient from '@/components/home/HomePageClient';
import { buildSeoMetadata, DEFAULT_HOMEPAGE_SEO, resolveSiteUrl } from '@/lib/seo';
import {
  getServerHomepageContent,
  getServerPortfolio,
  getServerPortfolioCategories,
  getServerServices,
  getServerSiteSettings,
  getServerTestimonials,
} from '@/lib/server-content';

const SITE_URL = resolveSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const homepage = await getServerHomepageContent();
  return buildSeoMetadata({
    seo: {
      ...homepage,
      seo_keywords: homepage.seo_keywords?.trim() ||
        'buku tahunan sekolah surabaya, yearbook surabaya, buku tahunan ar, video profil sekolah, dokumentasi wisuda surabaya',
    },
    fallback: DEFAULT_HOMEPAGE_SEO,
    siteUrl: SITE_URL,
    pathname: '/',
  });
}

export default async function HomePage() {
  const [settings, services, portfolio, homepage, testimonials, portfolioCategories] = await Promise.all([
    getServerSiteSettings(),
    getServerServices(),
    getServerPortfolio(),
    getServerHomepageContent(),
    getServerTestimonials(),
    getServerPortfolioCategories(),
  ]);

  return (
    <HomePageClient
      settings={settings}
      services={services}
      portfolio={portfolio}
      portfolioCategories={portfolioCategories}
      homepage={homepage}
      testimonials={testimonials}
    />
  );
}
