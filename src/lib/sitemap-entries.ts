import type { MetadataRoute } from 'next';
import type { Article, PageSeoMap, PortfolioItem, SeoFields, ServiceItem, StaticSeoPageKey } from '@/types';
import { isPortfolioPublic } from './portfolio-visibility';
import { resolveCanonicalUrl } from './seo';

type Entry = MetadataRoute.Sitemap[number];
type Timestamps = { updated_at?: string; created_at?: string; published_at?: string };

const STATIC_ROUTES: Array<
  Pick<Entry, 'changeFrequency' | 'priority'> & { path: string; seoKey?: StaticSeoPageKey }
> = [
  { path: '', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/services', seoKey: 'services', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/portfolio', seoKey: 'portfolio', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/ar-demo', seoKey: 'ar-demo', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/about', seoKey: 'about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/articles', seoKey: 'articles', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/contact', seoKey: 'contact', changeFrequency: 'monthly', priority: 0.7 },
];

/**
 * Tanggal terakhir diubah dari data konten. Mengembalikan `undefined` bila
 * tidak ada tanggal yang valid, sehingga `lastModified` dihilangkan alih-alih
 * diisi waktu build/request yang menyesatkan crawler.
 */
export function resolveLastModified(record: Timestamps): Date | undefined {
  for (const value of [record.updated_at, record.published_at, record.created_at]) {
    if (!value) continue;
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return undefined;
}

function withLastModified(entry: Entry, record: Timestamps): Entry {
  const lastModified = resolveLastModified(record);
  return lastModified ? { ...entry, lastModified } : entry;
}

/** `/articles` hanya layak diindeks bila minimal satu artikel sudah terbit. */
export function hasPublishedArticles(articles: Article[]): boolean {
  return articles.some((article) => article.status === 'published' && Boolean(article.slug));
}

function isIndexable(seo: SeoFields, path: string, root: string): boolean {
  return !seo.seo_no_index && resolveCanonicalUrl(seo, path, root) === resolveCanonicalUrl({}, path, root);
}

export function buildSitemapEntries({
  baseUrl,
  services,
  portfolio,
  articles,
  homepage = {},
  pageSeo,
}: {
  baseUrl: string;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  articles: Article[];
  homepage?: SeoFields;
  pageSeo?: Partial<PageSeoMap>;
}): MetadataRoute.Sitemap {
  const root = baseUrl.replace(/\/+$/, '');

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES
    .filter(({ path }) => path !== '' || isIndexable(homepage, '/', root))
    .filter(({ path }) => path !== '/articles' || hasPublishedArticles(articles))
    .filter(({ path, seoKey }) => !seoKey || isIndexable(pageSeo?.[seoKey] ?? {}, path, root))
    .map(({ path, changeFrequency, priority }) => ({ url: `${root}${path}`, changeFrequency, priority }));

  const serviceEntries = services
    .filter((service) => service.slug && isIndexable(service, `/services/${service.slug}`, root))
    .map((service) => withLastModified(
      { url: `${root}/services/${service.slug}`, changeFrequency: 'monthly', priority: 0.8 },
      service as ServiceItem & Timestamps,
    ));

  const portfolioEntries = portfolio
    .filter((item) => item.slug && isPortfolioPublic(item) && isIndexable(item, `/portfolio/${item.slug}`, root))
    .map((item) => withLastModified(
      { url: `${root}/portfolio/${item.slug}`, changeFrequency: 'monthly', priority: 0.7 },
      item as PortfolioItem & Timestamps,
    ));

  const articleEntries = articles
    .filter((article) => article.status === 'published' && article.slug && isIndexable(article, `/articles/${article.slug}`, root))
    .map((article) => withLastModified(
      { url: `${root}/articles/${article.slug}`, changeFrequency: 'monthly', priority: 0.7 },
      article,
    ));

  return [...staticEntries, ...serviceEntries, ...articleEntries, ...portfolioEntries];
}
