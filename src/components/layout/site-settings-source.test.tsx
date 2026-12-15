import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_SETTINGS } from '@/lib/data/mock-data';
import type { SiteSettings } from '@/types';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

const mocks = vi.hoisted(() => ({ serverSettings: vi.fn(), clientSettings: vi.fn() }));
vi.mock('@/lib/server-content', () => ({ getServerSiteSettings: mocks.serverSettings }));
vi.mock('@/lib/data-service', () => ({ getSiteSettings: mocks.clientSettings }));
vi.mock('next/font/google', () => ({ Geist: () => ({ variable: 'font-geist' }) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

const settings: SiteSettings = {
  ...INITIAL_SETTINGS,
  address: 'Jl. Raya Darmo No. 1, Tegalsari',
  city: 'Surabaya, Jawa Timur, Indonesia',
  logo_url: '/brand/satukelas-logo-tight.png',
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.serverSettings.mockResolvedValue(settings);
  mocks.clientSettings.mockResolvedValue({ ...settings, address: 'Alamat dari klien' });
});

describe('public layout settings source', () => {
  it('renders the footer address and the LocalBusiness schema from the same server settings', async () => {
    const { default: RootLayout } = await import('@/app/layout');
    const html = renderToStaticMarkup(await RootLayout({ children: <Footer /> }));

    const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] || '{}');
    expect(jsonLd.address.streetAddress).toBe('Jl. Raya Darmo No. 1, Tegalsari');
    expect(html).toContain('Jl. Raya Darmo No. 1, Tegalsari, Surabaya, Jawa Timur, Indonesia');
    expect(html).not.toContain('Alamat dari klien');
    expect(mocks.clientSettings).not.toHaveBeenCalled();
  });

  it('server-renders the lightweight default logo in the navbar and footer', async () => {
    const { default: RootLayout } = await import('@/app/layout');
    const html = renderToStaticMarkup(await RootLayout({ children: <><Navbar /><Footer /></> }));
    // JSON-LD `logo` sengaja tetap memakai master resolusi tinggi; yang diuji adalah gambar yang dimuat.
    const markup = html.replace(/<script type="application\/ld\+json">.*?<\/script>/g, '');
    expect(markup.match(/<img[^>]*satukelas-logo-tight\.webp/g)).toHaveLength(2);
    expect(markup).not.toContain('satukelas-logo-tight.png');
  });

  it('does not preload or prioritize the header/footer logo ahead of the page hero', async () => {
    const { default: RootLayout } = await import('@/app/layout');
    const html = renderToStaticMarkup(await RootLayout({ children: <><Navbar /><Footer /></> }));
    expect(html).not.toMatch(/<link[^>]*rel="preload"[^>]*satukelas-logo/);
    const logos = html.match(/<img[^>]*satukelas-logo-tight\.webp[^>]*>/g) ?? [];
    expect(logos).toHaveLength(2);
    for (const img of logos) expect(img).not.toContain('fetchPriority="high"');
    expect(logos.join('')).not.toMatch(/fetchpriority="high"/i);
  });
});

const OFFICIAL_ADDRESS = 'Jl. Sukosemolo XII No.C-20, Semolowaru, Kec. Sukolilo, Surabaya, Jawa Timur 60119';

async function renderPublicShell(overrides: Partial<SiteSettings>) {
  mocks.serverSettings.mockResolvedValue({ ...INITIAL_SETTINGS, ...overrides });
  const { default: RootLayout } = await import('@/app/layout');
  return renderToStaticMarkup(await RootLayout({ children: <><Navbar /><Footer /></> }));
}

describe('public contact in navbar, footer and LocalBusiness schema', () => {
  it('uses the normalized CMS number for wa.me and the official display number', async () => {
    const html = await renderPublicShell({ whatsapp_number: '0899-9891-745', whatsapp_display: '', address: OFFICIAL_ADDRESS, city: 'Surabaya' });
    const waLinks = html.match(/href="https:\/\/wa\.me\/[^"]*"/g) ?? [];
    expect(waLinks.length).toBeGreaterThanOrEqual(3);
    for (const link of waLinks) expect(link).toMatch(/^href="https:\/\/wa\.me\/628999891745(\?|")/);
    expect(html).toContain('+62 899-9891-745');
    const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] || '{}');
    expect(jsonLd.telephone).toBe('+628999891745');
  });

  it('prints the official address once, without a duplicated Surabaya, in the footer and schema', async () => {
    const html = await renderPublicShell({ address: OFFICIAL_ADDRESS, city: 'Surabaya' });
    const footerAddress = html.match(/<address[\s\S]*?<\/address>/)?.[0] ?? '';
    expect(footerAddress).toContain(OFFICIAL_ADDRESS);
    expect(footerAddress.match(/Surabaya/g)).toHaveLength(1);
    const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] || '{}');
    expect(jsonLd.address.streetAddress).toBe('Jl. Sukosemolo XII No.C-20, Semolowaru, Kec. Sukolilo');
    expect(jsonLd.address.addressLocality).toBe('Surabaya');
    expect(`${jsonLd.address.streetAddress} ${jsonLd.address.addressLocality}`.match(/Surabaya/g)).toHaveLength(1);
  });

  it.each([
    ['empty', { whatsapp_number: '', whatsapp_display: '', address: '', city: '' }],
    ['placeholder', { whatsapp_number: '6281234567890', whatsapp_display: '+62 812-3456-7890', address: 'Jl. Ahmad Yani No. 88, Wonokromo', city: '' }],
    ['placeholder without district', { whatsapp_number: '0812-3456-7890', whatsapp_display: '0812-3456-7890', address: 'Jl. Ahmad Yani No. 88', city: 'Surabaya' }],
    ['typo placeholder', { whatsapp_number: '', whatsapp_display: '', address: 'Jl. Ahmad Yani No. 88, Wonokromooo', city: 'Surabaya' }],
    ['SQL NULL', { whatsapp_number: null, whatsapp_display: null, address: null, city: null } as unknown as Partial<SiteSettings>],
  ])('leaks no placeholder number/address and builds no wa.me link for %s settings', async (_label, overrides) => {
    const html = await renderPublicShell(overrides);
    expect(html).not.toContain('wa.me');
    expect(html).not.toMatch(/6281234567890|812-3456-7890|Ahmad Yani|Wonokrom/);
    expect(html).not.toMatch(/href="tel:/);
    expect(html).toContain('href="/contact"');
    const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] || '{}');
    expect(JSON.stringify(jsonLd)).not.toMatch(/Ahmad Yani|81234567890|null/);
    // CTA yang jatuh ke /contact tidak boleh menjanjikan WhatsApp.
    for (const link of html.match(/<a[^>]*href="\/contact"[^>]*>[\s\S]*?<\/a>/g) ?? []) expect(link).not.toMatch(/WhatsApp/i);
  });

  it('hides a sample display number even when the main CMS number is valid', async () => {
    const html = await renderPublicShell({ whatsapp_number: '628999891745', whatsapp_display: '+62 812 3456 7890', address: OFFICIAL_ADDRESS, city: 'Surabaya' });
    expect(html).not.toMatch(/812.3456.7890/);
    expect(html).toContain('+62 899-9891-745');
  });
});
