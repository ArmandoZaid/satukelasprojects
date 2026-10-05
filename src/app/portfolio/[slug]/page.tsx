import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';
import { getServerPortfolioBySlug } from '@/lib/server-content';
import PortfolioDetailClient from './PortfolioDetailClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getServerPortfolioBySlug(slug);
  if (!item) return { title: 'Portofolio tidak ditemukan', robots: { index: false, follow: false } };
  return buildSeoMetadata({
    seo: item,
    fallback: { title: item.title, description: item.description, image: item.cover_image },
    siteUrl: SITE_URL,
    pathname: `/portfolio/${item.slug}`,
    type: 'article',
  });
}

export default function PortfolioDetailPage() {
  return <PortfolioDetailClient />;
}
