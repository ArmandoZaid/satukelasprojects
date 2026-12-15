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
  it('uses a custom CMS favicon URL with an Apple fallback (favicon.ico comes from the app/ file convention)', () => {
    expect(resolveSiteIcons('/uploads/favicon-sekolah.png')).toEqual({
      icon: [
        { url: '/uploads/favicon-sekolah.png', type: 'image/png' },
      ],
      shortcut: '/uploads/favicon-sekolah.png',
      apple: '/uploads/favicon-sekolah.png',
    });
  });

  it.each(['', '  ', undefined, '/brand/satukelas-logo.png'])('serves the lightweight 32 px and 180 px brand icons for the default favicon (%s)', (value) => {
    expect(resolveSiteIcons(value)).toEqual({
      icon: [
        { url: '/brand/satukelas-icon-32.png', sizes: '32x32', type: 'image/png' },
      ],
      shortcut: '/brand/satukelas-icon-32.png',
      apple: [{ url: '/brand/apple-touch-icon-180.png', sizes: '180x180', type: 'image/png' }],
    });
  });
});

describe('generateOrganizationJsonLd', () => {
  it('generates valid Schema.org LocalBusiness structured data', () => {
    const jsonLd = generateOrganizationJsonLd(
      {
        site_name: 'Satukelas Projects',
        description: 'Vendor buku tahunan AR',
        whatsapp_number: '0899-9891-745',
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
    expect(jsonLd.telephone).toBe('+628999891745');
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

  it('serves Surabaya and its surrounding region (areaServed) from the settings city', () => {
    const jsonLd = generateOrganizationJsonLd({ city: 'Surabaya, Jawa Timur, Indonesia' }, 'https://yearbooksurabaya.com');
    expect(jsonLd.areaServed).toEqual([
      { '@type': 'City', name: 'Surabaya' },
      { '@type': 'AdministrativeArea', name: 'Jawa Timur' },
    ]);
    expect(generateOrganizationJsonLd({ city: '' }, 'https://yearbooksurabaya.com').areaServed).toEqual([
      { '@type': 'City', name: 'Surabaya' },
    ]);
  });

  it('adds postalCode only when the settings address or city contains one, never a fabricated geo', () => {
    const withCode = generateOrganizationJsonLd(
      { address: 'Jl. Raya Darmo No. 88, Wonokromo', city: 'Surabaya 60243, Jawa Timur, Indonesia' },
      'https://yearbooksurabaya.com',
    );
    expect(withCode.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Jl. Raya Darmo No. 88, Wonokromo',
      addressLocality: 'Surabaya',
      addressRegion: 'Jawa Timur',
      postalCode: '60243',
      addressCountry: 'ID',
    });
    expect(withCode).not.toHaveProperty('geo');

    const inStreet = generateOrganizationJsonLd({ address: 'Jl. Raya Darmo No. 88, Wonokromo 60243', city: 'Surabaya' }, 'https://yearbooksurabaya.com');
    expect(inStreet.address).toMatchObject({ postalCode: '60243', addressLocality: 'Surabaya' });

    const without = generateOrganizationJsonLd({ address: 'Jl. Raya Darmo No. 88', city: 'Surabaya' }, 'https://yearbooksurabaya.com');
    expect(without.address).not.toHaveProperty('postalCode');
    expect(without).not.toHaveProperty('geo');
  });

  it('does not repeat the city in streetAddress for the official address', () => {
    const official = 'Jl. Sukosemolo XII No.C-20, Semolowaru, Kec. Sukolilo, Surabaya, Jawa Timur 60119';
    for (const city of ['Surabaya', 'Surabaya, Jawa Timur, Indonesia']) {
      const jsonLd = generateOrganizationJsonLd({ address: official, city }, 'https://yearbooksurabaya.com');
      expect(jsonLd.address).toMatchObject({
        '@type': 'PostalAddress',
        streetAddress: 'Jl. Sukosemolo XII No.C-20, Semolowaru, Kec. Sukolilo',
        addressLocality: 'Surabaya',
        addressRegion: 'Jawa Timur',
        postalCode: '60119',
      });
    }
  });

  it('keeps address parts it cannot split with certainty in streetAddress', () => {
    const jsonLd = generateOrganizationJsonLd({ address: 'Ruko Surabaya Square Blok A-3, Gubeng', city: 'Surabaya' }, 'https://yearbooksurabaya.com');
    expect(jsonLd.address).toMatchObject({ streetAddress: 'Ruko Surabaya Square Blok A-3, Gubeng', addressLocality: 'Surabaya' });
  });

  it.each([
    ['two-segment tail without Indonesia', 'Jl. Raya Darmo No. 1, Surabaya, Wonokromo, Jawa Timur', 'Surabaya'],
    ['tail that differs from the settings region', 'Jl. Raya Darmo No. 1, Surabaya, Jatim', 'Surabaya, Jawa Timur'],
    ['city with more than locality and region', 'Jl. Raya Darmo No. 1', 'Wonokromo, Surabaya, Jawa Timur, Indonesia'],
    ['tail with an unknown segment next to Indonesia', 'Jl. Raya Darmo No. 1, Surabaya, Jawa Timur, Indonesia, Asia', 'Surabaya'],
  ])('keeps every address segment when the city/region/country split is ambiguous (%s)', (_label, address, city) => {
    const jsonLd = generateOrganizationJsonLd({ address, city }, 'https://yearbooksurabaya.com');
    const published = Object.values(jsonLd.address as Record<string, string>).join(' | ');
    for (const segment of [...address.split(','), ...city.split(',')].map((part) => part.trim())) {
      // "Indonesia" boleh pindah ke addressCountry atau tetap utuh di streetAddress.
      if (/^indonesia$/i.test(segment) && (jsonLd.address as Record<string, string>).addressCountry === 'ID') continue;
      expect(published).toContain(segment);
    }
  });

  it('still splits an unambiguous tail matching the settings region', () => {
    const jsonLd = generateOrganizationJsonLd(
      { address: 'Jl. Raya Darmo No. 1, Surabaya, Jawa Timur, Indonesia', city: 'Surabaya, Jawa Timur' },
      'https://yearbooksurabaya.com',
    );
    expect(jsonLd.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Jl. Raya Darmo No. 1',
      addressLocality: 'Surabaya',
      addressRegion: 'Jawa Timur',
      addressCountry: 'ID',
    });
  });

  it.each(['Jl. Ahmad Yani No. 88', 'Jl. Ahmad Yani No. 88, Wonokromooo'])(
    'drops the legacy sample address variant %s from the schema',
    (address) => {
      const jsonLd = generateOrganizationJsonLd({ address, city: 'Surabaya' }, 'https://yearbooksurabaya.com');
      expect(JSON.stringify(jsonLd)).not.toMatch(/Ahmad Yani|Wonokrom/);
      expect(jsonLd.address).toEqual({ '@type': 'PostalAddress', addressLocality: 'Surabaya' });
    },
  );

  it('never publishes the placeholder phone or address in the LocalBusiness schema', () => {
    const jsonLd = generateOrganizationJsonLd(
      { whatsapp_number: '6281234567890', address: 'Jl. Ahmad Yani No. 88, Wonokromo', city: '' },
      'https://yearbooksurabaya.com',
    );
    expect(jsonLd).not.toHaveProperty('telephone');
    expect(jsonLd).not.toHaveProperty('address');
    expect(JSON.stringify(jsonLd)).not.toMatch(/6281234567890|Ahmad Yani/);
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
