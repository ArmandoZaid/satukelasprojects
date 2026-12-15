import { describe, it, expect } from 'vitest';
import robots from './robots';
import sitemap from './sitemap';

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
});
