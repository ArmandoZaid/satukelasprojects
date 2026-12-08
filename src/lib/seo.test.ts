import { describe, expect, it } from 'vitest';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, generateOrganizationJsonLd, normalizeSeoFields, resolveSiteIcons, fitTitle, resolveSiteUrl, truncateText, withBrand } from './seo';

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
  it.each(['https://[', 'mailto:info@example.org'])('uses the page URL when the canonical override is unusable (%s)', (override) => {
    const metadata = buildSeoMetadata({
      seo: { seo_canonical_url: override },
      fallback: { title: 'Judul', description: 'Ringkasan' },
      siteUrl: 'https://satukelas.example',
      pathname: '/articles/panduan',
    });

    expect(metadata.alternates?.canonical).toBe('https://satukelas.example/articles/panduan');
  });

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
    expect(metadata.openGraph?.images).toEqual([{ url: 'https://satukelas.example/images/article.jpg' }]);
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
        address: 'Jl. Contoh No. 1',
        city: 'Surabaya, Jawa Timur, Indonesia',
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
    expect(jsonLd.priceRange).toBeUndefined();
    expect(jsonLd.geo).toBeUndefined();
    expect(jsonLd.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Jl. Contoh No. 1',
      addressLocality: 'Surabaya',
      addressRegion: 'Jawa Timur',
      addressCountry: 'ID',
    });
    expect(jsonLd.sameAs).toEqual([
      'https://instagram.com/satukelasprojects',
      'https://tiktok.com/@satukelasprojects',
      'https://threads.net/@satukelasprojects',
    ]);
  });

  it('omits address, geo, priceRange and contact fields that settings leave empty', () => {
    const jsonLd = generateOrganizationJsonLd({ address: ' ', city: '', email: '' }, 'https://yearbooksurabaya.com/');
    expect(jsonLd.name).toBe('Satukelas Projects');
    expect(jsonLd.url).toBe('https://yearbooksurabaya.com');
    expect(jsonLd.logo).toBe('https://yearbooksurabaya.com/brand/satukelas-logo.png');
    expect(jsonLd.image).toBe(`https://yearbooksurabaya.com${DEFAULT_OG_IMAGE}`);
    for (const key of ['address', 'geo', 'priceRange', 'telephone', 'email', 'description', 'sameAs']) {
      expect(jsonLd).not.toHaveProperty(key);
    }
    expect(JSON.stringify(jsonLd)).not.toContain('Ahmad Yani');
  });
});

describe('metadata length limits', () => {
  it('truncates long CMS titles and descriptions at word boundaries', () => {
    const normalized = normalizeSeoFields({}, {
      title: 'Buku Tahunan Sekolah dengan Augmented Reality dan Video Profil Sinematik Surabaya',
      description: 'Kata '.repeat(60),
    });
    expect(normalized.title.length).toBeLessThanOrEqual(60);
    expect(normalized.title.endsWith('…')).toBe(true);
    expect(normalized.description.length).toBeLessThanOrEqual(160);
    expect(normalized.description).not.toMatch(/\s…$/);
  });

  it('drops a trailing brand segment before cutting words', () => {
    expect(fitTitle('Yearbook Nostalgia Rekah SMAN 5 Surabaya | Satukelas Projects')).toBe('Yearbook Nostalgia Rekah SMAN 5 Surabaya');
    expect(fitTitle('Video Profil | Satukelas Projects')).toBe('Video Profil | Satukelas Projects');
  });

  it('keeps short text unchanged and collapses whitespace', () => {
    expect(truncateText('  Satu   kelas  ', 60)).toBe('Satu kelas');
  });

  it('adds the brand only when the title still fits', () => {
    expect(withBrand('Video Profil Sekolah')).toBe('Video Profil Sekolah | Satukelas Projects');
    expect(withBrand('Buku Tahunan Sekolah Interaktif dengan AR')).toBe('Buku Tahunan Sekolah Interaktif dengan AR | Satukelas');
    const long = 'Dokumentasi Wisuda dan After Movie Pensi Sekolah Menengah Atas';
    expect(withBrand(long)).toBe(long);
  });

  it('falls back to the 1200x630 default OG image', () => {
    const metadata = buildSeoMetadata({ seo: {}, fallback: { title: 'T', description: 'D' }, siteUrl: 'https://yearbooksurabaya.com', pathname: '/x' });
    expect(metadata.openGraph?.images).toEqual([{ url: `https://yearbooksurabaya.com${DEFAULT_OG_IMAGE}`, width: 1200, height: 630 }]);
  });
});

describe('resolveSiteUrl', () => {
  it('defaults to the production domain and trims trailing slashes', () => {
    expect(resolveSiteUrl('')).toBe('https://yearbooksurabaya.com');
    expect(resolveSiteUrl('https://staging.example.com///')).toBe('https://staging.example.com');
  });
});
