import type { MetadataRoute } from 'next';
import { resolveSiteUrl } from '@/lib/seo';
import { getServerArticles, getServerPortfolio, getServerServices } from '@/lib/server-content';
import { buildSitemapEntries } from '@/lib/sitemap-entries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, portfolio, articles] = await Promise.all([
    getServerServices().catch(() => []),
    getServerPortfolio().catch(() => []),
    getServerArticles().catch(() => []),
  ]);

  return buildSitemapEntries({ baseUrl: resolveSiteUrl(), services, portfolio, articles });
}
