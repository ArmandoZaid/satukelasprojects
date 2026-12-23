import { describe, expect, it } from 'vitest';
import { INITIAL_PORTFOLIO, INITIAL_SERVICES } from './data/mock-data';
import type { Article } from '@/types';
import { buildSitemapEntries, hasPublishedArticles, resolveLastModified } from './sitemap-entries';

const ARTICLE: Article = {
  id: 'a1', slug: 'artikel', title: 'Judul', excerpt: 'Ringkasan', content: 'Isi', cover_image: '',
  status: 'published', created_at: '2025-01-01T00:00:00Z', updated_at: '',
};

describe('resolveLastModified', () => {
  it('prefers updated_at, then published_at, then created_at', () => {
    expect(resolveLastModified({ updated_at: '2026-03-01T00:00:00Z', created_at: '2025-01-01T00:00:00Z' })?.toISOString()).toBe('2026-03-01T00:00:00.000Z');
    expect(resolveLastModified({ updated_at: 'bukan tanggal', published_at: '2026-02-01T00:00:00Z' })?.toISOString()).toBe('2026-02-01T00:00:00.000Z');
    expect(resolveLastModified({ created_at: '2025-05-05T00:00:00Z' })?.toISOString()).toBe('2025-05-05T00:00:00.000Z');
    expect(resolveLastModified({})).toBeUndefined();
  });
});

describe('buildSitemapEntries', () => {
  const entries = buildSitemapEntries({
    baseUrl: 'https://yearbooksurabaya.com/',
    services: [{ ...INITIAL_SERVICES[0], slug: 'layanan-a' }, { ...INITIAL_SERVICES[1], slug: '' }],
    portfolio: [{ ...INITIAL_PORTFOLIO[0], slug: 'proyek-a', created_at: '2025-06-01T00:00:00Z' }],
    articles: [
      { ...ARTICLE, slug: 'artikel-a', status: 'published', updated_at: '2026-04-01T00:00:00Z' },
      { ...ARTICLE, slug: 'draf', status: 'draft' },
    ],
  });
  const byUrl = new Map(entries.map((entry) => [entry.url, entry]));

  it('includes static routes without a fabricated lastModified', () => {
    for (const path of ['', '/services', '/portfolio', '/ar-demo', '/about', '/articles', '/contact']) {
      const entry = byUrl.get(`https://yearbooksurabaya.com${path}`);
      expect(entry, path).toBeDefined();
      expect(entry).not.toHaveProperty('lastModified');
    }
  });

  it('uses content timestamps for detail pages and skips slugless or draft content', () => {
    expect(byUrl.get('https://yearbooksurabaya.com/portfolio/proyek-a')?.lastModified).toEqual(new Date('2025-06-01T00:00:00Z'));
    expect(byUrl.get('https://yearbooksurabaya.com/articles/artikel-a')?.lastModified).toEqual(new Date('2026-04-01T00:00:00Z'));
    expect(byUrl.get('https://yearbooksurabaya.com/services/layanan-a')).not.toHaveProperty('lastModified');
    expect(byUrl.has('https://yearbooksurabaya.com/articles/draf')).toBe(false);
    expect(entries.some((entry) => entry.url.endsWith('/services/'))).toBe(false);
  });

  it('lists only indexable pages with a canonical matching their own URL', () => {
    const urls = buildSitemapEntries({
      baseUrl: 'https://yearbooksurabaya.com/',
      homepage: { seo_no_index: true },
      services: [
        { ...INITIAL_SERVICES[0], slug: 'tersembunyi', seo_no_index: true },
        { ...INITIAL_SERVICES[0], slug: 'layanan-utama', seo_canonical_url: '/services/layanan-utama' },
      ],
      portfolio: [
        { ...INITIAL_PORTFOLIO[0], slug: 'duplikat', seo_canonical_url: '/portfolio/proyek-utama' },
        { ...INITIAL_PORTFOLIO[0], slug: 'proyek-utama' },
      ],
      articles: [
        { ...ARTICLE, slug: 'sindikasi', seo_canonical_url: 'https://example.org/artikel' },
        { ...ARTICLE, slug: 'tersembunyi', seo_no_index: true },
        { ...ARTICLE, slug: 'artikel-utama', seo_canonical_url: ' https://yearbooksurabaya.com/articles/artikel-utama ' },
      ],
    }).map(({ url }) => new URL(url).pathname);

    expect(urls).toEqual([
      '/services', '/portfolio', '/ar-demo', '/about', '/articles', '/contact',
      '/services/layanan-utama', '/articles/artikel-utama', '/portfolio/proyek-utama',
    ]);
  });

  it('never lists hidden portfolio items even if a caller passes them', () => {
    const urls = buildSitemapEntries({
      baseUrl: 'https://yearbooksurabaya.com/',
      services: [],
      portfolio: [
        { ...INITIAL_PORTFOLIO[0], slug: 'tampil' },
        { ...INITIAL_PORTFOLIO[0], slug: 'disembunyikan', is_hidden: true },
      ],
      articles: [],
    }).map((entry) => entry.url);
    expect(urls).toContain('https://yearbooksurabaya.com/portfolio/tampil');
    expect(urls).not.toContain('https://yearbooksurabaya.com/portfolio/disembunyikan');
  });

  it('drops /articles while no article is published and restores it once one is', () => {
    const urlsFor = (articles: Article[]) => buildSitemapEntries({ baseUrl: 'https://yearbooksurabaya.com', services: [], portfolio: [], articles })
      .map(({ url }) => url);
    expect(urlsFor([])).not.toContain('https://yearbooksurabaya.com/articles');
    expect(urlsFor([{ ...ARTICLE, slug: 'draf', status: 'draft' }])).not.toContain('https://yearbooksurabaya.com/articles');
    expect(urlsFor([{ ...ARTICLE, slug: 'terbit', status: 'published' }])).toContain('https://yearbooksurabaya.com/articles');
    expect(hasPublishedArticles([])).toBe(false);
    expect(hasPublishedArticles([{ ...ARTICLE, status: 'published' }])).toBe(true);
  });

  it('excludes static pages marked with seo_no_index from sitemap entries', () => {
    const filtered = buildSitemapEntries({
      baseUrl: 'https://yearbooksurabaya.com',
      services: [],
      portfolio: [],
      articles: [ARTICLE],
      pageSeo: {
        about: { seo_no_index: true },
        'ar-demo': { seo_no_index: true },
        contact: { seo_no_index: false },
      },
    });
    const urls = filtered.map((entry) => entry.url);
    expect(urls).toContain('https://yearbooksurabaya.com');
    expect(urls).toContain('https://yearbooksurabaya.com/services');
    expect(urls).toContain('https://yearbooksurabaya.com/portfolio');
    expect(urls).toContain('https://yearbooksurabaya.com/articles');
    expect(urls).toContain('https://yearbooksurabaya.com/contact');
    expect(urls).not.toContain('https://yearbooksurabaya.com/about');
    expect(urls).not.toContain('https://yearbooksurabaya.com/ar-demo');
  });

  it('excludes static pages whose CMS canonical points to another page, keeps self-canonical ones', () => {
    const urls = buildSitemapEntries({
      baseUrl: 'https://yearbooksurabaya.com',
      services: [],
      portfolio: [],
      articles: [],
      pageSeo: {
        about: { seo_canonical_url: 'https://yearbooksurabaya.com/services' },
        contact: { seo_canonical_url: 'https://yearbooksurabaya.com/contact' },
      },
    }).map((entry) => entry.url);
    expect(urls).not.toContain('https://yearbooksurabaya.com/about');
    expect(urls).toContain('https://yearbooksurabaya.com/contact');
  });
});
