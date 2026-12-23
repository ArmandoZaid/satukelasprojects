import type { Metadata } from 'next';
import { buildStaticPageMetadata } from '@/lib/page-seo';
import { resolveSiteUrl } from '@/lib/seo';
import { getServerPageSeoByKey, getServerPortfolio, getServerPortfolioCategories } from '@/lib/server-content';
import PortfolioClient from './PortfolioClient';

const SITE_URL = resolveSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getServerPageSeoByKey('portfolio');
  return buildStaticPageMetadata('portfolio', seo, SITE_URL);
}

export default async function PortfolioPage() {
  const [portfolio, portfolioCategories] = await Promise.all([getServerPortfolio(), getServerPortfolioCategories()]);
  return <PortfolioClient portfolio={portfolio} portfolioCategories={portfolioCategories} />;
}
