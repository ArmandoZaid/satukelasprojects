import { describe, expect, it } from 'vitest';
import { buildSeoMetadata, generateOrganizationJsonLd, normalizeSeoFields, resolveSiteIcons } from './seo';

describe('normalizeSeoFields', () => {
  it('uses content fallbacks and removes empty keyword entries', () => {
    expect(normalizeSeoFields({
      seo_title: '  ',
      seo_description: '',
      seo_keywords: ' yearbook, , sekolah,yearbook ',
      seo_canonical_url: '',
      seo_image: '',
      seo_no_index: false,
    }, {
      title: 'Judul konten',
      description: 'Deskripsi konten',
      image: '/cover.jpg',
    })).toEqual({
      title: 'Judul konten',
      description: 'Deskripsi konten',
      keywords: ['yearbook', 'sekolah'],
      canonicalUrl: undefined,
      image: '/cover.jpg',
      noIndex: false,
    });
  });
});

describe('buildSeoMetadata', () => {
  it('resolves canonical and social images against the configured site URL', () => {
    const metadata = buildSeoMetadata({
      seo: {
        seo_title: 'Artikel Sekolah',
        seo_description: 'Panduan produksi untuk sekolah.',
        seo_keywords: 'produksi sekolah, yearbook',
        seo_canonical_url: '',
        seo_image: '/images/article.jpg',
        seo_no_index: false,
      },
      fallback: {
        title: 'Fallback',
        description: 'Fallback description',
      },
      siteUrl: 'https://satukelas.example',
      pathname: '/articles/panduan',
      type: 'article',
    });

    expect(metadata.alternates?.canonical).toBe('https://satukelas.example/articles/panduan');
    expect(metadata.openGraph?.images).toEqual(['https://satukelas.example/images/article.jpg']);
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });

  it('marks draft content as noindex and nofollow', () => {
    const metadata = buildSeoMetadata({
      seo: {
        seo_title: '',
        seo_description: '',
        seo_keywords: '',
        seo_canonical_url: '',
        seo_image: '',
        seo_no_index: true,
      },
      fallback: { title: 'Draft', description: 'Belum terbit' },
      siteUrl: 'https://satukelas.example',
      pathname: '/articles/draft',
    });

    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});

describe('resolveSiteIcons', () => {
  it('uses the configured favicon URL with legacy and Apple fallbacks', () => {
    expect(resolveSiteIcons('/brand/satukelas-logo.png')).toEqual({
      icon: [
        { url: '/brand/satukelas-logo.png', type: 'image/png' },
        { url: '/favicon.ico', sizes: 'any' },
      ],
      shortcut: '/brand/satukelas-logo.png',
      apple: '/brand/satukelas-logo.png',
    });
  });

  it('falls back to the official Satukelas logo for an empty value', () => {
    expect(resolveSiteIcons('')).toMatchObject({
      shortcut: '/brand/satukelas-logo.png',
      apple: '/brand/satukelas-logo.png',
    });
  });
});

describe('generateOrganizationJsonLd', () => {
  it('generates valid Schema.org LocalBusiness structured data', () => {
    const jsonLd = generateOrganizationJsonLd(
      {
        site_name: 'Satukelas Projects',
        description: 'Vendor buku tahunan AR',
        whatsapp_number: '6281234567890',
        email: 'satukelasprojects@gmail.com',
        address: 'Jl. Ahmad Yani No. 88, Wonokromo',
        instagram_url: 'https://instagram.com/satukelasprojects',
        tiktok_url: 'https://tiktok.com/@satukelasprojects',
        threads_url: 'https://threads.net/@satukelasprojects',
      },
      'https://yearbooksurabaya.com'
    );

    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(jsonLd['@type']).toBe('LocalBusiness');
    expect(jsonLd['@id']).toBe('https://yearbooksurabaya.com/#organization');
    expect(jsonLd.name).toBe('Satukelas Projects');
    expect(jsonLd.url).toBe('https://yearbooksurabaya.com');
    expect(jsonLd.telephone).toBe('+6281234567890');
    expect(jsonLd.email).toBe('satukelasprojects@gmail.com');
    expect(jsonLd.priceRange).toBe('$$');
    expect(jsonLd.sameAs).toEqual([
      'https://instagram.com/satukelasprojects',
      'https://tiktok.com/@satukelasprojects',
      'https://threads.net/@satukelasprojects',
    ]);
  });

  it('provides safe fallbacks for missing values', () => {
    const jsonLd = generateOrganizationJsonLd({}, 'https://yearbooksurabaya.com/');
    expect(jsonLd.name).toBe('Satukelas Projects');
    expect(jsonLd.url).toBe('https://yearbooksurabaya.com');
    expect(jsonLd.logo).toBe('https://yearbooksurabaya.com/brand/satukelas-logo.png');
    expect(jsonLd.address).toBeDefined();
  });
});
