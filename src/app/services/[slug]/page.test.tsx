// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { INITIAL_SERVICES, INITIAL_SETTINGS } from '@/lib/data/mock-data';
import ServiceDetailPage from './page';

const mocks = vi.hoisted(() => ({ service: vi.fn(), settings: vi.fn(), slug: '' }));
vi.mock('@/lib/data-service', () => ({ getServiceBySlug: mocks.service, getSiteSettings: mocks.settings }));
vi.mock('@/lib/server-content', () => ({ getServerServiceBySlug: vi.fn() }));
vi.mock('next/navigation', () => ({ useParams: () => ({ slug: mocks.slug }) }));
vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: ({ variant }: { variant: string }) => <span data-testid="character">{variant}</span> }));

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.settings.mockResolvedValue(INITIAL_SETTINGS);
});

describe('service detail production guidance', () => {
  it.each(['yearbook-berteknologi-ar', 'buku-tahunan-sekolah-ar'])('shows yearbook questions and answers for %s', async (slug) => {
    mocks.slug = slug;
    mocks.service.mockResolvedValue({ ...INITIAL_SERVICES[0], slug });
    render(<ServiceDetailPage />);
    const question = await screen.findByRole('button', { name: /Bagaimana cara siswa menikmati fitur AR/ });
    expect(screen.getByText(/Rata-rata 2 hingga 3 bulan/)).toBeTruthy();
    fireEvent.click(question);
    expect(screen.getByText(/Cukup scan penanda foto/)).toBeTruthy();
    expect(screen.getAllByTestId('character').some((node) => node.textContent === 'thoughtful')).toBe(true);
    expect(screen.queryByRole('button', { name: /Apakah peralatan studio dibawa/ })).toBeNull();
  });

  it('retains general guidance for other services', async () => {
    mocks.slug = INITIAL_SERVICES[1].slug;
    mocks.service.mockResolvedValue(INITIAL_SERVICES[1]);
    render(<ServiceDetailPage />);
    expect(await screen.findByRole('button', { name: /Apakah peralatan studio dibawa/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Bagaimana cara siswa menikmati fitur AR/ })).toBeNull();
  });
});
