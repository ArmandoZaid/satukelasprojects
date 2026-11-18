import { describe, expect, it, vi } from 'vitest';
import type { Metadata } from 'next';

// Halaman di bawah ini hanya diimpor untuk membaca `metadata` statisnya.
vi.mock('@/lib/server-content', () => ({}));

const pages: Record<string, () => Promise<{ metadata: Metadata }>> = {
  '/': () => import('./page'),
  '/services': () => import('./services/page'),
  '/portfolio': () => import('./portfolio/page'),
  '/about': () => import('./about/page'),
  '/contact': () => import('./contact/page'),
  '/articles': () => import('./articles/page'),
  '/ar-demo': () => import('./ar-demo/page'),
};

describe('public page metadata', () => {
  it.each(Object.keys(pages))('%s has title <= 60 and description between 120 and 160 chars', async (path) => {
    const { metadata } = await pages[path]();
    const title = String(metadata.title);
    const description = String(metadata.description);
    expect(title.length, title).toBeLessThanOrEqual(60);
    expect(title.endsWith('…'), title).toBe(false);
    expect(description.length, description).toBeLessThanOrEqual(160);
    expect(description.length, description).toBeGreaterThanOrEqual(120);
    expect(description.endsWith('…'), description).toBe(false);
    expect(metadata.alternates?.canonical).toMatch(new RegExp(`${path === '/' ? '/' : path}$`));
    expect(JSON.stringify(metadata.openGraph?.images)).not.toContain('satukelas-logo.png');
  });
});
