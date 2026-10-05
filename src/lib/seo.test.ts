import { describe, expect, it } from 'vitest';
import { buildSeoMetadata, normalizeSeoFields } from './seo';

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
