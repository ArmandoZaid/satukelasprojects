// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { INITIAL_PORTFOLIO } from '@/lib/data/mock-data';
import PortfolioClient from './PortfolioClient';

vi.mock('next/image', () => ({ default: ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={alt} />
) }));
vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));

afterEach(cleanup);

const filterNames = () => screen.queryAllByRole('button').map((b) => b.textContent);

describe('PortfolioClient category filter', () => {
  it('never falls back to hardcoded categories that have no published project', () => {
    render(<PortfolioClient portfolio={[{ ...INITIAL_PORTFOLIO[0], category: 'yearbook' }]} portfolioCategories={[]} />);
    const names = filterNames();
    expect(names).toEqual(['Semua']);
    expect(names).not.toContain('Video Profile');
    expect(names).not.toContain('Wisuda');
  });

  it('renders only the given public categories', () => {
    render(<PortfolioClient portfolio={[{ ...INITIAL_PORTFOLIO[0], category: 'yearbook' }]} portfolioCategories={[{ id: 'yearbook', label: 'Buku Tahunan' }]} />);
    const names = filterNames();
    expect(names).toEqual(['Semua', 'Buku Tahunan']);
  });
});

describe('PortfolioClient category badge', () => {
  it('labels an unregistered multi-word slug with every word capitalized', () => {
    render(<PortfolioClient portfolio={[{ ...INITIAL_PORTFOLIO[0], has_ar: false, category: 'pentas-seni-tari' as never }]} portfolioCategories={[]} />);
    expect(screen.getByText('Pentas Seni Tari')).toBeTruthy();
  });
});
