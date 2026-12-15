// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { INITIAL_SERVICES, INITIAL_SETTINGS } from '@/lib/data/mock-data';
import { renderToStaticMarkup } from 'react-dom/server';
import { getServiceFaqs } from '@/lib/service-faq';
import ServiceDetailPage from './page';

const mocks = vi.hoisted(() => ({
  service: vi.fn(),
  settings: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('@/lib/server-content', () => ({ getServerServiceBySlug: mocks.service, getServerSiteSettings: mocks.settings }));
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }));
vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: ({ variant }: { variant: string }) => <span data-testid="character">{variant}</span> }));

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.settings.mockResolvedValue(INITIAL_SETTINGS);
});

async function renderPage(slug: string) {
  const element = await ServiceDetailPage({ params: Promise.resolve({ slug }) });
  return render(element);
}

describe('service detail page (server rendered)', () => {
  it.each(['yearbook-berteknologi-ar', 'buku-tahunan-sekolah-ar'])('shows every yearbook question and answer for %s as native disclosures', async (slug) => {
    mocks.service.mockResolvedValue({ ...INITIAL_SERVICES[0], slug });
    const { container } = await renderPage(slug);
    const disclosures = [...container.querySelectorAll('details')];
    expect(disclosures.map((node) => node.querySelector('summary')?.textContent?.trim())).toEqual(getServiceFaqs(slug).map((faq) => faq.q));
    for (const faq of getServiceFaqs(slug)) expect(screen.getByText(faq.a, { exact: false })).toBeTruthy();
    expect(disclosures[0].open).toBe(true);
    disclosures[1].open = true;
    fireEvent(disclosures[1], new Event('toggle'));
    expect(screen.getAllByTestId('character').some((node) => node.textContent === 'thoughtful')).toBe(true);
    expect(container.textContent).not.toMatch(/Apakah peralatan studio dibawa/);
  });

  it('retains general guidance for other services', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[1]);
    const { container } = await renderPage(INITIAL_SERVICES[1].slug);
    expect(container.textContent).toMatch(/Apakah peralatan studio dibawa/);
    expect(container.textContent).not.toMatch(/Bagaimana cara siswa menikmati fitur AR/);
  });

  it('server-renders all FAQ answers in accessible disclosures that match FAQPage JSON-LD exactly', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[0]);
    const element = await ServiceDetailPage({ params: Promise.resolve({ slug: INITIAL_SERVICES[0].slug }) });
    const html = renderToStaticMarkup(element);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const ssrFaqs = [...doc.querySelectorAll('details')].map((node) => ({
      q: node.querySelector('summary')?.textContent?.trim(),
      a: node.querySelector('[data-faq-answer]')?.textContent?.trim(),
    }));
    const blocks = JSON.parse(doc.querySelector('script[type="application/ld+json"]')?.textContent || '[]') as Array<Record<string, unknown>>;
    const faq = blocks.find((block) => block['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    expect(ssrFaqs).toHaveLength(3);
    expect(ssrFaqs).toEqual(faq.mainEntity.map((entry) => ({ q: entry.name, a: entry.acceptedAnswer.text })));
    // Jawaban bukan konten tersembunyi dari pembaca layar: tiap jawaban di dalam <details> miliknya sendiri.
    for (const node of doc.querySelectorAll('[data-faq-answer]')) {
      expect(node.closest('details')).not.toBeNull();
      expect(node.closest('[aria-hidden="true"]')).toBeNull();
    }
    expect(doc.querySelector('section[aria-labelledby="service-faq-heading"] h2#service-faq-heading')).not.toBeNull();
  });

  it('links WhatsApp CTAs to the normalized CMS number', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[0]);
    mocks.settings.mockResolvedValue({ ...INITIAL_SETTINGS, whatsapp_number: '+62 899-9891-745' });
    const { container } = await renderPage(INITIAL_SERVICES[0].slug);
    const links = [...container.querySelectorAll('a[href*="wa.me"]')].map((node) => node.getAttribute('href'));
    expect(links.length).toBeGreaterThan(0);
    for (const href of links) expect(href).toMatch(/^https:\/\/wa\.me\/628999891745\?text=/);
  });

  it('never renders a wa.me link or placeholder number when the CMS number is empty or a placeholder', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[0]);
    for (const whatsapp_number of ['', '6281234567890']) {
      mocks.settings.mockResolvedValue({ ...INITIAL_SETTINGS, whatsapp_number });
      const element = await ServiceDetailPage({ params: Promise.resolve({ slug: INITIAL_SERVICES[0].slug }) });
      const html = renderToStaticMarkup(element);
      expect(html).not.toContain('wa.me');
      expect(html).not.toContain('6281234567890');
      expect(html).toContain('href="/contact"');
    }
  });

  it('renders the real service title as H1 without a loading state', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[0]);
    const { container } = await renderPage(INITIAL_SERVICES[0].slug);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(INITIAL_SERVICES[0].title);
    expect(container.textContent).not.toMatch(/Menyiapkan rincian layanan/);
    const jsonLd = container.querySelector('script[type="application/ld+json"]')?.textContent || '';
    expect(jsonLd).toContain('"@type":"Service"');
    expect(jsonLd).toContain('"@type":"BreadcrumbList"');
  });

  it('publishes the visible FAQ block as FAQPage and Service areaServed from settings', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[0]);
    mocks.settings.mockResolvedValue({ ...INITIAL_SETTINGS, city: 'Surabaya, Jawa Timur, Indonesia' });
    const { container } = await renderPage(INITIAL_SERVICES[0].slug);
    const blocks = JSON.parse(container.querySelector('script[type="application/ld+json"]')?.textContent || '[]') as Array<Record<string, unknown>>;
    const faq = blocks.find((block) => block['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    expect(faq).toBeDefined();
    const visibleQuestions = [...container.querySelectorAll('details summary')].map((node) => node.textContent?.trim());
    expect(faq.mainEntity.map((entry) => entry.name)).toEqual(visibleQuestions);
    expect(faq.mainEntity[0].acceptedAnswer.text).toMatch(/Rata-rata 2 hingga 3 bulan/);
    const service = blocks.find((block) => block['@type'] === 'Service');
    expect(service?.areaServed).toEqual([
      { '@type': 'City', name: 'Surabaya' },
      { '@type': 'AdministrativeArea', name: 'Jawa Timur' },
    ]);
  });

  it('loads the hero image eagerly with high fetch priority (LCP)', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[0]);
    await renderPage(INITIAL_SERVICES[0].slug);
    const hero = screen.getByRole('img', { name: INITIAL_SERVICES[0].title });
    expect(hero.getAttribute('loading')).not.toBe('lazy');
    expect(hero.getAttribute('fetchpriority')).toBe('high');
  });

  it('calls notFound() for an unknown slug', async () => {
    mocks.service.mockResolvedValue(undefined);
    await expect(ServiceDetailPage({ params: Promise.resolve({ slug: 'tidak-ada' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mocks.notFound).toHaveBeenCalled();
  });
});
