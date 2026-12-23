import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { writeLocalContent } from '@/lib/local-content-store';
import robots from './robots';
import sitemap from './sitemap';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Dynamic SEO Routes', () => {
  it('generates robots.txt rules correctly', () => {
    const rules = robots();
    expect(rules).toHaveProperty('rules');
    expect(rules).toHaveProperty('sitemap');
    expect(rules.sitemap).toContain('/sitemap.xml');

    const mainRule = Array.isArray(rules.rules) ? rules.rules[0] : rules.rules;
    expect(mainRule.allow).toBe('/');
    expect(mainRule.disallow).toContain('/admin/');
    expect(mainRule.disallow).toContain('/yearbooks/');
    expect(mainRule.disallow).toContain('/api/');
  });

  it('generates sitemap with static and dynamic entries', async () => {
    const map = await sitemap();
    expect(Array.isArray(map)).toBe(true);
    expect(map.length).toBeGreaterThanOrEqual(6);

    const urls = map.map((entry) => entry.url);
    expect(urls.some((u) => u.endsWith('/services'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/portfolio'))).toBe(true);
    // Data lokal bawaan belum punya artikel terbit, jadi /articles belum masuk sitemap.
    expect(urls.some((u) => u.endsWith('/articles'))).toBe(false);
    expect(urls.some((u) => u.endsWith('/about'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/contact'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/ar-demo'))).toBe(true);

    // Verify all entries have valid url and priority
    map.forEach((entry) => {
      expect(entry.url).toMatch(/^https?:\/\//);
      expect(entry.priority).toBeDefined();
    });
  });

  it('omits static pages flagged seo_no_index in CMS page_seo from /sitemap.xml', async () => {
    const dataDir = await mkdtemp(join(tmpdir(), 'seo-routes-'));
    try {
      vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDir);
      await writeLocalContent('page_seo', {
        about: { seo_no_index: true },
        contact: { seo_no_index: true },
      });
      // `/articles` hanya masuk sitemap bila ada artikel terbit.
      await writeLocalContent('articles', [
        { id: 'a', slug: 'terbit', title: 'T', excerpt: '', content: '', cover_image: '', status: 'published', created_at: '2026-01-01T00:00:00Z', updated_at: '' },
      ]);

      const map = await sitemap();
      const urls = map.map((entry) => entry.url);
      expect(urls.some((u) => u.endsWith('/about'))).toBe(false);
      expect(urls.some((u) => u.endsWith('/contact'))).toBe(false);
      expect(urls.some((u) => u.endsWith('/services'))).toBe(true);
      expect(urls.some((u) => u.endsWith('/portfolio'))).toBe(true);
      expect(urls.some((u) => u.endsWith('/articles'))).toBe(true);
      expect(urls.some((u) => u.endsWith('/ar-demo'))).toBe(true);
    } finally {
      await rm(dataDir, { recursive: true, force: true });
    }
  });
});
