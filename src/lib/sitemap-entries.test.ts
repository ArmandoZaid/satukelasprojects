import { describe, expect, it } from 'vitest';
import { INITIAL_PORTFOLIO, INITIAL_SERVICES } from './data/mock-data';
import type { Article } from '@/types';
import { buildSitemapEntries, resolveLastModified } from './sitemap-entries';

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
});
