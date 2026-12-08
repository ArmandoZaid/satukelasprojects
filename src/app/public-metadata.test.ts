import { describe, expect, it, vi } from 'vitest';
import type { Metadata } from 'next';
import { generateMetadata as getHomepageMetadata } from './page';

const { getHomepage } = vi.hoisted(() => ({
  getHomepage: vi.fn().mockResolvedValue({}),
}));
vi.mock('@/lib/server-content', () => ({ getServerHomepageContent: getHomepage }));
vi.mock('@/components/home/HomePageClient', () => ({ default: () => null }));

const pages: Record<string, () => Promise<{ metadata: Metadata }>> = {
  '/': async () => ({ metadata: await getHomepageMetadata() }),
  '/services': () => import('./services/page'),
  '/portfolio': () => import('./portfolio/page'),
  '/about': () => import('./about/page'),
  '/contact': () => import('./contact/page'),
  '/articles': () => import('./articles/page'),
  '/ar-demo': () => import('./ar-demo/page'),
};

describe('public page metadata', () => {
  it('renders homepage SEO from the CMS', async () => {
    getHomepage.mockResolvedValueOnce({
      seo_title: 'Buku Tahunan dari CMS',
      seo_description: 'Deskripsi dari CMS.',
      seo_canonical_url: '/beranda-utama',
      seo_image: '/sampul.jpg',
      seo_no_index: true,
    });
    const { metadata } = await pages['/']();
    expect(metadata).toMatchObject({
      title: 'Buku Tahunan dari CMS',
      description: 'Deskripsi dari CMS.',
      alternates: { canonical: expect.stringMatching(/\/beranda-utama$/) },
      openGraph: { images: [{ url: expect.stringMatching(/\/sampul.jpg$/) }] },
      robots: { index: false, follow: false },
    });
  });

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
