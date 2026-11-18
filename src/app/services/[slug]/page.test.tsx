// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { INITIAL_SERVICES, INITIAL_SETTINGS } from '@/lib/data/mock-data';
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
  it.each(['yearbook-berteknologi-ar', 'buku-tahunan-sekolah-ar'])('shows yearbook questions and answers for %s', async (slug) => {
    mocks.service.mockResolvedValue({ ...INITIAL_SERVICES[0], slug });
    await renderPage(slug);
    const question = screen.getByRole('button', { name: /Bagaimana cara siswa menikmati fitur AR/ });
    expect(screen.getByText(/Rata-rata 2 hingga 3 bulan/)).toBeTruthy();
    fireEvent.click(question);
    expect(screen.getByText(/Cukup scan penanda foto/)).toBeTruthy();
    expect(screen.getAllByTestId('character').some((node) => node.textContent === 'thoughtful')).toBe(true);
    expect(screen.queryByRole('button', { name: /Apakah peralatan studio dibawa/ })).toBeNull();
  });

  it('retains general guidance for other services', async () => {
    mocks.service.mockResolvedValue(INITIAL_SERVICES[1]);
    await renderPage(INITIAL_SERVICES[1].slug);
    expect(screen.getByRole('button', { name: /Apakah peralatan studio dibawa/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Bagaimana cara siswa menikmati fitur AR/ })).toBeNull();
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

  it('calls notFound() for an unknown slug', async () => {
    mocks.service.mockResolvedValue(undefined);
    await expect(ServiceDetailPage({ params: Promise.resolve({ slug: 'tidak-ada' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mocks.notFound).toHaveBeenCalled();
  });
});
