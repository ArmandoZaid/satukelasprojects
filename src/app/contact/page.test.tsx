// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_SERVICES, INITIAL_SETTINGS } from '@/lib/data/mock-data';
import ContactPage from './page';

const mocks = vi.hoisted(() => ({ services: vi.fn(), settings: vi.fn(), submit: vi.fn() }));
vi.mock('@/lib/data-service', () => ({ getServices: mocks.services, getSiteSettings: mocks.settings, submitLead: mocks.submit }));
vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.settings.mockResolvedValue(INITIAL_SETTINGS);
  mocks.submit.mockResolvedValue(undefined);
});

describe('contact service selection', () => {
  it.each([
    { catalog: INITIAL_SERVICES, expected: INITIAL_SERVICES[0].slug, scenario: 'the renamed yearbook catalog' },
    { catalog: [INITIAL_SERVICES[1]], expected: INITIAL_SERVICES[1].slug, scenario: 'a catalog without yearbooks' },
    { catalog: [INITIAL_SERVICES[0], { ...INITIAL_SERVICES[0], id: 'legacy', title: 'Legacy yearbook', slug: 'buku-tahunan-sekolah-ar' }], expected: 'buku-tahunan-sekolah-ar', scenario: 'a still-valid legacy selection' },
  ])('submits the visible service from $scenario', async ({ catalog, expected }) => {
    mocks.services.mockResolvedValue(catalog);
    render(<ContactPage />);
    await screen.findByRole('option', { name: catalog[0].title });
    const select = screen.getByLabelText('Layanan yang diminati *') as HTMLSelectElement;
    await waitFor(() => expect(select.value).toBe(expected));
    expect(decodeURIComponent(screen.getByRole('link', { name: 'Buka WhatsApp' }).getAttribute('href')!)).toContain(expected);
    fireEvent.change(screen.getByLabelText('Nama lengkap *'), { target: { value: 'Panitia' } });
    fireEvent.change(screen.getByLabelText('Asal sekolah *'), { target: { value: 'Sekolah' } });
    fireEvent.change(screen.getByLabelText('Nomor WhatsApp aktif *'), { target: { value: '08123456789' } });
    fireEvent.submit(select.closest('form')!);
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledWith(expect.objectContaining({ service_interest: expected })));
  });
});

describe('contact form submission', () => {
  async function fillAndSubmit() {
    mocks.services.mockResolvedValue(INITIAL_SERVICES);
    render(<ContactPage />);
    await screen.findByRole('option', { name: INITIAL_SERVICES[0].title });
    fireEvent.change(screen.getByLabelText('Nama lengkap *'), { target: { value: 'Panitia' } });
    fireEvent.change(screen.getByLabelText('Asal sekolah *'), { target: { value: 'Sekolah' } });
    fireEvent.change(screen.getByLabelText('Nomor WhatsApp aktif *'), { target: { value: '08123456789' } });
    fireEvent.submit(screen.getByLabelText('Nama lengkap *').closest('form')!);
  }

  it('shows the error state when the server rejects the lead', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    mocks.submit.mockRejectedValue(new Error('Formulir belum terkirim.'));
    await fillAndSubmit();
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', expect.stringContaining('Formulir belum terkirim'));
  });

  it('sends an empty honeypot field for human visitors', async () => {
    await fillAndSubmit();
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledWith(expect.objectContaining({ website: '' })));
  });
});
