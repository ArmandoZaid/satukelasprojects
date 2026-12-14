// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO } from '@/lib/data/mock-data';
import HomePageClient from './HomePageClient';

vi.mock('next/image', () => ({ default: ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={alt} />
) }));
vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/public/PublicPartnersSection', () => ({ PublicPartnersSection: () => null }));
vi.mock('@/components/home/PublicImpactConceptShowcase', () => ({ PublicImpactConceptShowcase: () => null }));

afterEach(cleanup);

describe('HomePageClient portfolio category filter', () => {
  it('shows only categories passed from the server (those with a published project)', () => {
    render(
      <HomePageClient
        settings={null}
        services={[]}
        testimonials={[]}
        homepage={INITIAL_HOMEPAGE_CONTENT}
        portfolio={[{ ...INITIAL_PORTFOLIO[0], category: 'yearbook' }]}
        portfolioCategories={[{ id: 'yearbook', label: 'Buku Tahunan' }]}
      />,
    );
    const group = screen.getByLabelText('Filter kategori portofolio');
    const names = within(group).getAllByRole('button').map((b) => b.textContent);
    expect(names).toEqual(['Semua', 'Buku Tahunan']);
  });

  it('renders only "Semua" when the server passes no categories, labelling items from their slug', () => {
    render(
      <HomePageClient
        settings={null}
        services={[]}
        testimonials={[]}
        homepage={INITIAL_HOMEPAGE_CONTENT}
        portfolio={[{ ...INITIAL_PORTFOLIO[0], category: 'pentas-seni-tari' as never }]}
        portfolioCategories={[]}
      />,
    );
    const group = screen.getByLabelText('Filter kategori portofolio');
    expect(within(group).getAllByRole('button').map((b) => b.textContent)).toEqual(['Semua']);
    expect(screen.getByText('Pentas Seni Tari')).toBeTruthy();
  });

  it('filters by a custom multi-word category and shows its label', () => {
    render(
      <HomePageClient
        settings={null}
        services={[]}
        testimonials={[]}
        homepage={INITIAL_HOMEPAGE_CONTENT}
        portfolio={[
          { ...INITIAL_PORTFOLIO[0], id: 'p-yearbook', title: 'Proyek Yearbook', category: 'yearbook' },
          { ...INITIAL_PORTFOLIO[1], id: 'p-custom', title: 'Proyek Pentas', category: 'pentas-seni-tari' as never },
        ]}
        portfolioCategories={[
          { id: 'yearbook', label: 'Buku Tahunan' },
          { id: 'pentas-seni-tari', label: 'Pentas Seni Tari' },
        ]}
      />,
    );
    const group = screen.getByLabelText('Filter kategori portofolio');
    expect(within(group).getAllByRole('button').map((b) => b.textContent)).toEqual(['Semua', 'Buku Tahunan', 'Pentas Seni Tari']);
    fireEvent.click(within(group).getByRole('button', { name: 'Pentas Seni Tari' }));
    expect(screen.queryByText('Proyek Yearbook')).toBeNull();
    expect(screen.getByText('Proyek Pentas')).toBeTruthy();
  });
});
