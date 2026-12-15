import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import AboutClient from '@/app/about/AboutClient';
import PortfolioDetailClient from '@/app/portfolio/[slug]/PortfolioDetailClient';
import ServicesClient from '@/app/services/ServicesClient';
import ServiceDetailClient from '@/app/services/[slug]/ServiceDetailClient';
import HomePageClient from '@/components/home/HomePageClient';
import { ImpactConceptShowcase } from '@/components/home/ImpactConceptShowcase';
import { CONCEPT_ITEMS } from '@/components/home/impact-concept-data';
import { INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO, INITIAL_PORTFOLIO_CATEGORIES, INITIAL_SERVICES, INITIAL_SETTINGS, INITIAL_TESTIMONIALS } from '@/lib/data/mock-data';
import type { SiteSettings } from '@/types';

vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));
vi.mock('@/components/public/PublicPartnersSection', () => ({ PublicPartnersSection: () => null }));
vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }));

const withNumber = (whatsapp_number: string): SiteSettings => ({ ...INITIAL_SETTINGS, whatsapp_number });

const pages: Array<[string, (settings: SiteSettings | null) => React.ReactElement]> = [
  ['about', (settings) => <AboutClient settings={settings} />],
  ['services', (settings) => <ServicesClient services={INITIAL_SERVICES} settings={settings} />],
  ['services (empty catalog)', (settings) => <ServicesClient services={[]} settings={settings} />],
  ['service detail', (settings) => <ServiceDetailClient service={INITIAL_SERVICES[0]} settings={settings} />],
  ['portfolio detail', (settings) => <PortfolioDetailClient item={INITIAL_PORTFOLIO[0]} settings={settings} />],
  [
    'home',
    (settings) => (
      <HomePageClient
        settings={settings}
        services={INITIAL_SERVICES}
        portfolio={INITIAL_PORTFOLIO}
        portfolioCategories={INITIAL_PORTFOLIO_CATEGORIES}
        testimonials={INITIAL_TESTIMONIALS}
        homepage={INITIAL_HOMEPAGE_CONTENT}
      />
    ),
  ],
  ['impact concept', (settings) => <ImpactConceptShowcase concepts={CONCEPT_ITEMS} whatsappNumber={settings?.whatsapp_number} />],
];

/** Semua `<a href="/contact">…</a>` di markup. */
const contactLinks = (html: string) => html.match(/<a[^>]*href="\/contact"[^>]*>[\s\S]*?<\/a>/g) ?? [];

describe('CTA copy when the WhatsApp number falls back to /contact', () => {
  it.each(pages)('%s: /contact CTAs never promise WhatsApp', (_label, renderPage) => {
    for (const settings of [null, withNumber(''), withNumber('6281234567890')]) {
      const html = renderToStaticMarkup(renderPage(settings));
      const links = contactLinks(html);
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) expect(link).not.toMatch(/WhatsApp|WA/i);
      expect(html).not.toMatch(/WhatsApp cadangan|melalui WhatsApp\./);
    }
  });

  it.each(pages)('%s: keeps the WhatsApp copy for a valid number', (_label, renderPage) => {
    const html = renderToStaticMarkup(renderPage(withNumber('628999891745')));
    expect(html).toMatch(/<a[^>]*href="https:\/\/wa\.me\/628999891745[^"]*"[^>]*>[\s\S]*?(WhatsApp|Tanya paket)[\s\S]*?<\/a>/);
  });

});
