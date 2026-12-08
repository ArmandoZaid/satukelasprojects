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

export const SEO_TITLE_MAX_LENGTH = 60;
export const SEO_DESCRIPTION_MAX_LENGTH = 160;
export const DEFAULT_OG_IMAGE = '/og/satukelas-default.png';
export const DEFAULT_SITE_URL = 'https://yearbooksurabaya.com';
export const DEFAULT_HOMEPAGE_SEO = {
  title: 'Buku Tahunan Sekolah AR & Video Profil Surabaya | Satukelas',
  description:
    'Satukelas Projects membuat buku tahunan sekolah dengan fitur AR, video profil, after movie, dan dokumentasi wisuda untuk sekolah di Surabaya dan sekitarnya.',
  image: DEFAULT_OG_IMAGE,
};

/** URL situs tanpa garis miring di akhir; fallback ke domain produksi. */
export function resolveSiteUrl(value = process.env.NEXT_PUBLIC_SITE_URL): string {
  return (value?.trim() || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

/**
 * Potong teks ke batas panjang di batas kata terakhir dan tambahkan elipsis.
 * Dipakai agar title/description dari CMS tidak terpotong sembarangan oleh
 * mesin pencari.
 */
export function truncateText(value: string, maxLength: number): string {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[\s,.;:|–-]+$/, '')}…`;
}

/** Tambahkan nama merek ke judul konten bila masih muat dalam batas title. */
export function withBrand(title: string, brand = 'Satukelas Projects'): string {
  const base = title.trim();
  for (const suffix of [` | ${brand}`, ' | Satukelas']) {
    if (base.length + suffix.length <= SEO_TITLE_MAX_LENGTH) return `${base}${suffix}`;
  }
  return base;
}

/**
 * Pendekkan title: buang segmen akhiran ("Judul | Merek") yang membuat title
 * melewati batas sebelum memotong teks di batas kata.
 */
export function fitTitle(title: string, maxLength = SEO_TITLE_MAX_LENGTH): string {
  let text = title.replace(/\s+/g, ' ').trim();
  while (text.length > maxLength && text.includes(' | ')) {
    text = text.slice(0, text.lastIndexOf(' | ')).trim();
  }
  return truncateText(text, maxLength);
}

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

export function resolveCanonicalUrl(seo: SeoFields, pathname: string, siteUrl: string): string | undefined {
  const override = absoluteUrl(seo.seo_canonical_url?.trim(), siteUrl);
  if (override && /^https?:\/\//.test(override)) return override;
  return absoluteUrl(pathname, siteUrl);
}

export function normalizeSeoFields(
  seo: SeoFields,
  fallback: SeoFallback,
) {
  return {
    title: fitTitle(seo.seo_title?.trim() || fallback.title),
    description: truncateText(seo.seo_description?.trim() || fallback.description, SEO_DESCRIPTION_MAX_LENGTH),
    keywords: uniqueKeywords(seo.seo_keywords || ''),
    canonicalUrl: seo.seo_canonical_url?.trim() || undefined,
    image: seo.seo_image?.trim() || fallback.image?.trim() || DEFAULT_OG_IMAGE,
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
  const canonical = resolveCanonicalUrl(seo, pathname, siteUrl);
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
      images: image ? [{ url: image, ...(image.endsWith(DEFAULT_OG_IMAGE) ? { width: 1200, height: 630 } : {}) }] : undefined,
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

function buildPostalAddress(settings: Partial<SiteSettings>): Record<string, unknown> | undefined {
  const streetAddress = settings.address?.trim();
  const cityParts = (settings.city || '').split(',').map((part) => part.trim()).filter(Boolean);
  const country = cityParts.length > 1 && /^indonesia$/i.test(cityParts[cityParts.length - 1]) ? cityParts.pop() : undefined;
  const [addressLocality, addressRegion] = cityParts;
  if (!streetAddress && !addressLocality) return undefined;
  return {
    '@type': 'PostalAddress',
    ...(streetAddress ? { streetAddress } : {}),
    ...(addressLocality ? { addressLocality } : {}),
    ...(addressRegion ? { addressRegion } : {}),
    ...(country ? { addressCountry: 'ID' } : {}),
  };
}

export function generateOrganizationJsonLd(
  settings: Partial<SiteSettings>,
  siteUrl: string
): Record<string, unknown> {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, '');
  const name = settings.site_name?.trim() || 'Satukelas Projects';
  const description = settings.description?.trim() || settings.seo_description?.trim();
  const logo = absoluteUrl(settings.logo_url || '/brand/satukelas-logo.png', normalizedSiteUrl);
  const image = absoluteUrl(settings.seo_image || DEFAULT_OG_IMAGE, normalizedSiteUrl);

  const socialLinks = [
    settings.instagram_url,
    settings.tiktok_url,
    settings.threads_url,
  ].filter((url): url is string => Boolean(url && url.trim()));

  const digits = settings.whatsapp_number?.replace(/[^\d]/g, '');
  const phone = digits ? `+${digits}` : undefined;
  const address = buildPostalAddress(settings);

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${normalizedSiteUrl}/#organization`,
    name,
    url: normalizedSiteUrl,
    ...(description ? { description } : {}),
    ...(logo ? { logo } : {}),
    ...(image ? { image } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(settings.email?.trim() ? { email: settings.email.trim() } : {}),
    ...(address ? { address } : {}),
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  };
}
