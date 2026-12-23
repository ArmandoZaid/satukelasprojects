import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildStaticPageMetadata,
  INITIAL_PAGE_SEO,
  PAGE_SEO_LIMITS,
  parsePageSeoMap,
  PRODUCTION_CANONICAL_ORIGIN,
  STATIC_SEO_PAGE_KEYS,
  STATIC_SEO_PAGES_BY_KEY,
  validateCanonicalUrl,
  validatePageSeoPayload,
  validateSeoImageUrl,
} from './page-seo';
import { DEFAULT_OG_IMAGE } from './seo';

afterEach(() => {
  vi.unstubAllEnvs();
});

// Keluaran sah `/api/admin/upload` untuk tiap penyimpanan.
const SUPABASE_UPLOAD = 'https://proyek.supabase.co/storage/v1/object/public/satukelas-media/1766000000000-ab12cd-og.png';
const R2_UPLOAD = 'https://cdn.yearbooksurabaya.com/media/3f2b8c1e-9d4a-4f6b-8a2e-1c5d7e9f0a3b.webp';
const ENCODED_PRIVATE_PATHS = [
  '/%61dmin',
  '/%61pi/leads',
  '/%2561dmin',
  '/%252561dmin',
  '/tentang%2520kami',
  '/admin%2fsettings',
  '/%2fadmin',
  '/about%2f..%2fadmin',
  '/%79earbooks/demo',
  '/about%',
  '/about%zz',
  '/about%E0%A4',
  '/about%5cadmin',
  '/about%00',
];
const fullPayload = (overrides: Record<string, unknown> = {}) => ({ ...INITIAL_PAGE_SEO, ...overrides });

function stubUploadHosts() {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyek.supabase.co');
  vi.stubEnv('R2_PUBLIC_BASE_URL', 'https://cdn.yearbooksurabaya.com');
}

const REJECTED_REMOTE_IMAGES = [
  // Bucket lain dan jalur non-publik di proyek sendiri.
  'https://proyek.supabase.co/storage/v1/object/public/satukelas-yearbooks-private/a/halaman.png',
  'https://proyek.supabase.co/storage/v1/object/sign/satukelas-media/og.png?token=rahasia',
  'https://proyek.supabase.co/storage/v1/object/sign/satukelas-media/og.png',
  'https://proyek.supabase.co/storage/v1/object/public/satukelas-media/../satukelas-yearbooks-private/a.png',
  'https://proyek.supabase.co/storage/v1/object/public/satukelas-media/%2e%2e/satukelas-yearbooks-private/a.png',
  // Host lain.
  'https://lain.supabase.co/storage/v1/object/public/satukelas-media/og.png',
  'https://images.unsplash.com/photo-1544717305-2782549b5136',
  'https://encrypted-tbn0.gstatic.com/images',
  // R2 di luar media publik.
  'https://cdn.yearbooksurabaya.com/yearbooks/demo/r2-a.png',
  'https://cdn.yearbooksurabaya.com/ar/model.png',
  'https://cdn.yearbooksurabaya.com/media/sub/og.png',
  'https://cdn.yearbooksurabaya.com:8443/media/og.png',
  // Query dan fragment, termasuk yang kosong.
  `${SUPABASE_UPLOAD}?token=rahasia`,
  `${SUPABASE_UPLOAD}?`,
  `${R2_UPLOAD}?v=1`,
  `${R2_UPLOAD}#x`,
  `${PRODUCTION_CANONICAL_ORIGIN}/og/about.png?v=1`,
  `${PRODUCTION_CANONICAL_ORIGIN}/og/about.png#`,
];

describe('validateCanonicalUrl', () => {
  it.each(ENCODED_PRIVATE_PATHS)('rejects encoded or malformed path %s, relative and absolute', (path) => {
    expect(validateCanonicalUrl(path).ok).toBe(false);
    expect(validateCanonicalUrl(`${PRODUCTION_CANONICAL_ORIGIN}${path}`).ok).toBe(false);
  });

  it('rejects private paths hidden behind repeated slashes and normalizes harmless encoding', () => {
    expect(validateCanonicalUrl(`${PRODUCTION_CANONICAL_ORIGIN}//admin`).ok).toBe(false);
    expect(validateCanonicalUrl('/%61bout')).toEqual({ ok: true, value: `${PRODUCTION_CANONICAL_ORIGIN}/about` });
  });

  it('accepts empty values, root-relative public paths, and production origin URLs', () => {
    expect(validateCanonicalUrl('')).toEqual({ ok: true, value: '' });
    expect(validateCanonicalUrl('   ')).toEqual({ ok: true, value: '' });
    expect(validateCanonicalUrl('/about')).toEqual({
      ok: true,
      value: `${PRODUCTION_CANONICAL_ORIGIN}/about`,
    });
    expect(validateCanonicalUrl('/about/')).toEqual({
      ok: true,
      value: `${PRODUCTION_CANONICAL_ORIGIN}/about`,
    });
    expect(validateCanonicalUrl(`${PRODUCTION_CANONICAL_ORIGIN}/services`)).toEqual({
      ok: true,
      value: `${PRODUCTION_CANONICAL_ORIGIN}/services`,
    });
    expect(validateCanonicalUrl(`${PRODUCTION_CANONICAL_ORIGIN}/`)).toEqual({
      ok: true,
      value: `${PRODUCTION_CANONICAL_ORIGIN}/`,
    });
  });

  it.each([
    'https://evil.example/about',
    'https://www.yearbooksurabaya.com/about',
    'https://yearbooksurabaya.com.evil.com/about',
    'http://yearbooksurabaya.com/about',
    'https://yearbooksurabaya.com:8443/about',
    'https://user:pass@yearbooksurabaya.com/about',
    '//evil.example/about',
    'javascript:alert(1)',
    '/about?utm_source=test',
    '/about#section',
    `${PRODUCTION_CANONICAL_ORIGIN}/about?ref=1`,
    '/../admin',
    '/%2e%2e/admin',
    '/admin',
    '/admin/seo',
    '/api/leads',
    '/yearbooks/demo',
    '/_next/static/test',
    `${PRODUCTION_CANONICAL_ORIGIN}/admin/settings`,
    `${PRODUCTION_CANONICAL_ORIGIN}/yearbooks`,
    'about',
  ])('rejects disallowed canonical URL: %s', (input) => {
    expect(validateCanonicalUrl(input).ok).toBe(false);
  });
});

describe('validateSeoImageUrl', () => {
  it('accepts empty values, local public asset paths, production origin images, and allowed remote image hosts', () => {
    stubUploadHosts();
    expect(validateSeoImageUrl('')).toEqual({ ok: true, value: '' });
    for (const value of [
      '/og/satukelas-default.png',
      '/uploads/1766000000000-ab12cd-og.jpg',
      '/uploads/r2/media/3f2b8c1e-9d4a-4f6b-8a2e-1c5d7e9f0a3b.webp',
      '/uploads/foto%20kelas.jpg',
      SUPABASE_UPLOAD,
      R2_UPLOAD,
    ]) {
      expect(validateSeoImageUrl(value)).toEqual({ ok: true, value });
    }
    expect(validateSeoImageUrl(`${PRODUCTION_CANONICAL_ORIGIN}/og/about.png`)).toEqual({
      ok: true,
      value: `${PRODUCTION_CANONICAL_ORIGIN}/og/about.png`,
    });
  });

  it.each([
    'https://evil.example/og.png',
    'http://images.unsplash.com/photo-1',
    'http://yearbooksurabaya.com/og/satukelas-default.png',
    'javascript:alert(1)',
    'data:image/png;base64,AAAA',
    '//images.unsplash.com/photo-1',
    '/og/satukelas-default.png?v=1',
    '/og/satukelas-default.png#hash',
    '/../secret.png',
    '/admin/secret.png',
    '/api/yearbooks/1/assets/a.png',
    '/yearbooks/demo/cover.png',
    `${PRODUCTION_CANONICAL_ORIGIN}/admin/x.png`,
  ])('rejects disallowed OG image URL: %s', (input) => {
    expect(validateSeoImageUrl(input).ok).toBe(false);
  });

  it.each(REJECTED_REMOTE_IMAGES)('rejects %s on save, on read, and when rendered', (url) => {
    stubUploadHosts();
    expect(validateSeoImageUrl(url).ok).toBe(false);
    expect(parsePageSeoMap({ about: { seo_image: url } }).about.seo_image).toBe('');
    const metadata = buildStaticPageMetadata('about', { seo_image: url }, PRODUCTION_CANONICAL_ORIGIN);
    expect(metadata.openGraph?.images).toEqual([
      { url: `${PRODUCTION_CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE}`, width: 1200, height: 630 },
    ]);
    expect(metadata.twitter?.images).toEqual([`${PRODUCTION_CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE}`]);
  });

  it.each(ENCODED_PRIVATE_PATHS)('rejects encoded or malformed image path %s, relative and absolute', (path) => {
    expect(validateSeoImageUrl(path).ok).toBe(false);
    expect(validateSeoImageUrl(`${PRODUCTION_CANONICAL_ORIGIN}${path}`).ok).toBe(false);
  });

  it('rejects every remote upload host when the storage env is not configured', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('R2_PUBLIC_BASE_URL', '');
    expect(validateSeoImageUrl(SUPABASE_UPLOAD).ok).toBe(false);
    expect(validateSeoImageUrl(R2_UPLOAD).ok).toBe(false);
  });
});

describe('validatePageSeoPayload', () => {
  it('requires all six pages so an omitted page is never silently blanked', () => {
    expect(validatePageSeoPayload({}).ok).toBe(false);
    for (const key of STATIC_SEO_PAGE_KEYS) {
      const { [key]: _omitted, ...rest } = fullPayload() as Record<string, unknown>;
      void _omitted;
      const result = validatePageSeoPayload(rest);
      expect(result).toMatchObject({ ok: false, error: expect.stringContaining(`/${key}`) });
    }
  });

  it('accepts a full payload with partial page fields and normalizes values', () => {
    const result = validatePageSeoPayload(fullPayload({
      about: {
        seo_title: '  Tentang Satukelas 2026  ',
        seo_description: '  Studio buku tahunan Surabaya terpercaya.  ',
        seo_keywords: 'tentang, satukelas',
        seo_canonical_url: '/about/',
        seo_image: '/uploads/about-og.png',
        seo_no_index: true,
      },
    }));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.about).toEqual({
      seo_title: 'Tentang Satukelas 2026',
      seo_description: 'Studio buku tahunan Surabaya terpercaya.',
      seo_keywords: 'tentang, satukelas',
      seo_canonical_url: `${PRODUCTION_CANONICAL_ORIGIN}/about`,
      seo_image: '/uploads/about-og.png',
      seo_no_index: true,
    });
    expect(result.data.contact).toEqual(INITIAL_PAGE_SEO.contact);
  });

  it.each([
    null,
    [],
    'invalid',
    { home: { seo_title: 'Nope' } },
    { robots: { seo_title: 'Nope' } },
    { about: 'not-an-object' },
    { about: { robots_txt: 'Disallow: /' } },
    { about: { json_ld: '{}' } },
    { about: { indexnow: 'key' } },
    { about: { seo_title: 123 } },
    { about: { seo_description: ['bad'] } },
    { about: { seo_no_index: 'true' } },
    { about: { seo_title: 'a'.repeat(PAGE_SEO_LIMITS.seo_title + 1) } },
    { about: { seo_description: 'b'.repeat(PAGE_SEO_LIMITS.seo_description + 1) } },
    { about: { seo_keywords: 'k'.repeat(PAGE_SEO_LIMITS.seo_keywords + 1) } },
    { about: { seo_canonical_url: 'https://evil.example/about' } },
    { about: { seo_image: 'https://evil.example/og.png' } },
  ])('rejects invalid payload: %j', (payload) => {
    const isPageMap = payload !== null && typeof payload === 'object' && !Array.isArray(payload);
    expect(validatePageSeoPayload(isPageMap ? fullPayload(payload as Record<string, unknown>) : payload).ok).toBe(false);
  });
});

describe('parsePageSeoMap', () => {
  it('sanitizes malformed or hostile stored values safely', () => {
    const parsed = parsePageSeoMap({
      about: {
        seo_title: 'Valid Title',
        seo_canonical_url: 'https://evil.example/hijack',
        seo_image: 'https://evil.example/og.png',
        seo_no_index: 'yes',
        extra_field: 'ignored',
      },
      unknown_page: { seo_title: 'Ignored' },
    });

    expect(Object.keys(parsed)).toEqual([...STATIC_SEO_PAGE_KEYS]);
    expect(parsed.about).toEqual({
      seo_title: 'Valid Title',
      seo_description: '',
      seo_keywords: '',
      seo_canonical_url: '',
      seo_image: '',
      seo_no_index: false,
    });
  });
});

describe('buildStaticPageMetadata', () => {
  it('mirrors CMS values into openGraph.url and the twitter card', () => {
    const metadata = buildStaticPageMetadata(
      'contact',
      { seo_title: 'Kontak CMS', seo_description: 'Deskripsi CMS.', seo_image: '/uploads/kontak.jpg', seo_canonical_url: '/about' },
      PRODUCTION_CANONICAL_ORIGIN,
    );
    expect(metadata.openGraph).toMatchObject({
      url: `${PRODUCTION_CANONICAL_ORIGIN}/about`, title: 'Kontak CMS', description: 'Deskripsi CMS.',
    });
    expect(metadata.twitter).toEqual({
      card: 'summary_large_image',
      title: 'Kontak CMS',
      description: 'Deskripsi CMS.',
      images: [`${PRODUCTION_CANONICAL_ORIGIN}/uploads/kontak.jpg`],
    });
    expect(buildStaticPageMetadata('contact', {}, PRODUCTION_CANONICAL_ORIGIN).openGraph?.url)
      .toBe(`${PRODUCTION_CANONICAL_ORIGIN}/contact`);
  });

  it.each(STATIC_SEO_PAGE_KEYS)('builds literal fallback metadata for /%s when CMS fields are empty', (key) => {
    const def = STATIC_SEO_PAGES_BY_KEY[key];
    const metadata = buildStaticPageMetadata(key, INITIAL_PAGE_SEO[key], PRODUCTION_CANONICAL_ORIGIN);

    expect(metadata.title).toBe(def.fallback.seo_title);
    expect(metadata.description).toBe(def.fallback.seo_description);
    expect(metadata.alternates?.canonical).toBe(`${PRODUCTION_CANONICAL_ORIGIN}${def.pathname}`);
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(metadata.openGraph?.images).toEqual([
      { url: `${PRODUCTION_CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE}`, width: 1200, height: 630 },
    ]);
  });

  it('applies partial CMS overrides while keeping literal fallbacks for empty fields', () => {
    const metadata = buildStaticPageMetadata(
      'services',
      {
        seo_title: 'Layanan Yearbook Custom | Satukelas',
        seo_description: '',
        seo_canonical_url: '/services',
        seo_image: '/uploads/services-og.jpg',
        seo_no_index: true,
      },
      PRODUCTION_CANONICAL_ORIGIN,
    );

    expect(metadata.title).toBe('Layanan Yearbook Custom | Satukelas');
    expect(metadata.description).toBe(STATIC_SEO_PAGES_BY_KEY.services.fallback.seo_description);
    expect(metadata.alternates?.canonical).toBe(`${PRODUCTION_CANONICAL_ORIGIN}/services`);
    expect(metadata.openGraph?.images).toEqual([
      { url: `${PRODUCTION_CANONICAL_ORIGIN}/uploads/services-og.jpg` },
    ]);
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
