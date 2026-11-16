import type { Metadata } from 'next';
import type { SeoFields, SiteSettings } from '@/types';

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

export function resolveSiteIcons(faviconUrl?: string): NonNullable<Metadata['icons']> {
  const iconUrl = faviconUrl?.trim() || '/brand/satukelas-logo.png';
  const type = iconUrl.toLowerCase().endsWith('.png') ? 'image/png' : undefined;

  return {
    icon: [
      { url: iconUrl, ...(type ? { type } : {}) },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: iconUrl,
    apple: iconUrl,
  };
}

export function generateOrganizationJsonLd(
  settings: Partial<SiteSettings>,
  siteUrl: string
): Record<string, unknown> {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, '');
  const name = settings.site_name?.trim() || 'Satukelas Projects';
  const description =
    settings.description?.trim() ||
    settings.seo_description?.trim() ||
    'Vendor kreatif spesialis Buku Tahunan Sekolah (AR), Video Profile Sinematik, Dokumentasi Wisuda, dan After Movie berbasis di Surabaya.';
  const logo = absoluteUrl(settings.logo_url || '/brand/satukelas-logo.png', normalizedSiteUrl);
  const image = absoluteUrl(settings.seo_image || settings.logo_url || '/brand/satukelas-logo.png', normalizedSiteUrl);

  const socialLinks = [
    settings.instagram_url,
    settings.tiktok_url,
    settings.threads_url,
  ].filter((url): url is string => Boolean(url && url.trim()));

  const phone = settings.whatsapp_number
    ? (settings.whatsapp_number.startsWith('+') ? settings.whatsapp_number : `+${settings.whatsapp_number}`)
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${normalizedSiteUrl}/#organization`,
    name,
    url: normalizedSiteUrl,
    description,
    ...(logo ? { logo } : {}),
    ...(image ? { image } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(settings.email ? { email: settings.email.trim() } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address?.trim() || 'Jl. Ahmad Yani No. 88, Wonokromo',
      addressLocality: 'Surabaya',
      addressRegion: 'Jawa Timur',
      addressCountry: 'ID',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -7.3015,
      longitude: 112.7378,
    },
    priceRange: '$$',
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  };
}
