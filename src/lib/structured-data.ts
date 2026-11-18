import type { Article, PortfolioItem, ServiceItem } from '@/types';

type JsonLd = Record<string, unknown>;

function trimSiteUrl(siteUrl: string): string {
  return siteUrl.replace(/\/+$/, '');
}

function absoluteUrl(value: string | undefined, siteUrl: string): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  try {
    return new URL(trimmed, `${trimSiteUrl(siteUrl)}/`).toString();
  } catch {
    return undefined;
  }
}

function isoDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Buang properti `undefined`, string kosong, dan array kosong. */
function compact(input: JsonLd): JsonLd {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === 'string') return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      return true;
    }),
  );
}

function organizationRef(siteUrl: string): JsonLd {
  return { '@id': `${trimSiteUrl(siteUrl)}/#organization` };
}

export type BreadcrumbItem = { name: string; path: string };

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[], siteUrl: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, siteUrl),
    })),
  };
}

export function buildServiceJsonLd(service: ServiceItem, siteUrl: string): JsonLd {
  const url = absoluteUrl(`/services/${service.slug}`, siteUrl);
  const price = typeof service.starting_price === 'number' && service.starting_price > 0 ? service.starting_price : undefined;
  return compact({
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': url ? `${url}#service` : undefined,
    name: service.title,
    description: service.description,
    url,
    image: absoluteUrl(service.image_url, siteUrl),
    serviceType: service.title,
    provider: organizationRef(siteUrl),
    offers: price
      ? {
          '@type': 'Offer',
          priceCurrency: 'IDR',
          price,
          url,
        }
      : undefined,
  });
}

export function buildCreativeWorkJsonLd(item: PortfolioItem, siteUrl: string): JsonLd {
  const url = absoluteUrl(`/portfolio/${item.slug}`, siteUrl);
  const images = [item.cover_image, ...(item.gallery_images || [])]
    .map((image) => absoluteUrl(image, siteUrl))
    .filter((image, index, list): image is string => Boolean(image) && list.indexOf(image) === index);
  return compact({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': url ? `${url}#work` : undefined,
    name: item.title,
    description: item.description,
    url,
    image: images,
    dateCreated: Number.isInteger(item.year) && item.year > 0 ? String(item.year) : undefined,
    genre: item.category,
    creator: organizationRef(siteUrl),
    sourceOrganization: item.school_name?.trim()
      ? { '@type': 'EducationalOrganization', name: item.school_name.trim() }
      : undefined,
    video: item.video_url?.trim() ? absoluteUrl(item.video_url, siteUrl) : undefined,
  });
}

export function buildArticleJsonLd(article: Article, siteUrl: string): JsonLd {
  const url = absoluteUrl(`/articles/${article.slug}`, siteUrl);
  const published = isoDate(article.published_at || article.created_at);
  return compact({
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': url ? `${url}#article` : undefined,
    headline: article.title.length > 110 ? `${article.title.slice(0, 109)}…` : article.title,
    description: article.excerpt,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(article.cover_image, siteUrl),
    datePublished: published,
    dateModified: isoDate(article.updated_at) || published,
    author: organizationRef(siteUrl),
    publisher: organizationRef(siteUrl),
  });
}

/**
 * Serialisasi aman untuk `<script type="application/ld+json">`: escape `<`
 * agar konten CMS tidak bisa menutup tag script.
 */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
