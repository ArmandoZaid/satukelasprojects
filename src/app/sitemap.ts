import type { MetadataRoute } from 'next';
import { resolveSiteUrl } from '@/lib/seo';
import { getServerArticles, getServerHomepageContent, getServerPageSeo, getServerPortfolio, getServerServices } from '@/lib/server-content';
import { buildSitemapEntries } from '@/lib/sitemap-entries';

// Sama dengan halaman publik: revalidasi berkala, plus on-demand saat admin menyimpan.
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Tanpa catch: bila Supabase gagal, revalidasi gagal dan sitemap terakhir
  // yang valid tetap disajikan (bukan sitemap yang kehilangan URL detail).
  const [services, portfolio, articles, homepage, pageSeo] = await Promise.all([
    getServerServices(),
    getServerPortfolio(),
    getServerArticles(),
    getServerHomepageContent(),
    getServerPageSeo(),
  ]);

  return buildSitemapEntries({ baseUrl: resolveSiteUrl(), services, portfolio, articles, homepage, pageSeo });
}
