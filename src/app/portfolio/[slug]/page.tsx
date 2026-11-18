import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildSeoMetadata, resolveSiteUrl, withBrand } from '@/lib/seo';
import { getServerPortfolio, getServerPortfolioBySlug, getServerSiteSettings } from '@/lib/server-content';
import { buildBreadcrumbJsonLd, buildCreativeWorkJsonLd } from '@/lib/structured-data';
import PortfolioDetailClient from './PortfolioDetailClient';

const SITE_URL = resolveSiteUrl();

type PageProps = { params: Promise<{ slug: string }> };

// Prerender slug yang dikenal saat build; slug baru dirender saat diminta lalu
// di-cache dan direvalidasi seperti halaman lain (ISR).
export async function generateStaticParams() {
  const portfolio = await getServerPortfolio();
  return portfolio.filter((item) => item.slug).map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getServerPortfolioBySlug(slug);
  if (!item) return { title: 'Portofolio tidak ditemukan', robots: { index: false, follow: false } };
  return buildSeoMetadata({
    seo: item,
    fallback: { title: withBrand(item.title), description: item.description, image: item.cover_image },
    siteUrl: SITE_URL,
    pathname: `/portfolio/${item.slug}`,
    type: 'article',
  });
}

export default async function PortfolioDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [item, settings] = await Promise.all([getServerPortfolioBySlug(slug), getServerSiteSettings()]);
  if (!item) notFound();

  return (
    <>
      <JsonLd
        data={[
          buildCreativeWorkJsonLd(item, SITE_URL),
          buildBreadcrumbJsonLd(
            [
              { name: 'Beranda', path: '/' },
              { name: 'Portofolio', path: '/portfolio' },
              { name: item.title, path: `/portfolio/${item.slug}` },
            ],
            SITE_URL,
          ),
        ]}
      />
      <PortfolioDetailClient item={item} settings={settings} />
    </>
  );
}
