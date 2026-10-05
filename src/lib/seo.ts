import type { Metadata } from 'next';
import type { SeoFields } from '@/types';

type SeoFallback = {
  title: string;
  description: string;
  image?: string;
};

type BuildSeoMetadataOptions = {
  seo: SeoFields;
  fallback: SeoFallback;
  siteUrl: string;
  pathname: string;
  type?: 'website' | 'article';
};

function uniqueKeywords(value: string): string[] {
  return Array.from(new Set(value.split(',').map((keyword) => keyword.trim()).filter(Boolean)));
}

function absoluteUrl(value: string | undefined, siteUrl: string): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value, siteUrl).toString();
  } catch {
    return undefined;
  }
}

export function normalizeSeoFields(
  seo: SeoFields,
  fallback: SeoFallback,
) {
  return {
    title: seo.seo_title?.trim() || fallback.title,
    description: seo.seo_description?.trim() || fallback.description,
    keywords: uniqueKeywords(seo.seo_keywords || ''),
    canonicalUrl: seo.seo_canonical_url?.trim() || undefined,
    image: seo.seo_image?.trim() || fallback.image,
    noIndex: Boolean(seo.seo_no_index),
  };
}

export function buildSeoMetadata({
  seo,
  fallback,
  siteUrl,
  pathname,
  type = 'website',
}: BuildSeoMetadataOptions): Metadata {
  const normalized = normalizeSeoFields(seo, fallback);
  const canonical = absoluteUrl(normalized.canonicalUrl || pathname, siteUrl);
  const image = absoluteUrl(normalized.image, siteUrl);

  return {
    title: normalized.title,
    description: normalized.description,
    keywords: normalized.keywords.length > 0 ? normalized.keywords : undefined,
    alternates: canonical ? { canonical } : undefined,
    robots: {
      index: !normalized.noIndex,
      follow: !normalized.noIndex,
    },
    openGraph: {
      type,
      title: normalized.title,
      description: normalized.description,
      url: canonical,
      images: image ? [image] : undefined,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: normalized.title,
      description: normalized.description,
      images: image ? [image] : undefined,
    },
  };
}
