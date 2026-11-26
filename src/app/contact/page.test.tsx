// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_SERVICES, INITIAL_SETTINGS } from '@/lib/data/mock-data';
import ContactPage from './page';

const mocks = vi.hoisted(() => ({
  serverServices: vi.fn(),
  serverSettings: vi.fn(),
  browserServices: vi.fn(),
  browserSettings: vi.fn(),
  submit: vi.fn(),
}));

vi.mock('@/lib/server-content', () => ({
  getServerServices: mocks.serverServices,
  getServerSiteSettings: mocks.serverSettings,
}));
vi.mock('@/lib/data-service', () => ({
  getServices: mocks.browserServices,
  getSiteSettings: mocks.browserSettings,
  submitLead: mocks.submit,
}));
vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));

const publicCatalog = INITIAL_SERVICES.map(({ starting_price: _price, ...service }) => {
  void _price;
  return service;
});

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.serverSettings.mockResolvedValue(INITIAL_SETTINGS);
  mocks.browserSettings.mockResolvedValue(INITIAL_SETTINGS);
  mocks.browserServices.mockResolvedValue(publicCatalog);
  mocks.submit.mockResolvedValue(undefined);
});

async function renderContactPage() {
  const element = await ContactPage();
  return render(element);
}

describe('contact page server data and price protection', () => {
  it('loads services from server-content instead of calling browser getServices()', async () => {
    mocks.serverServices.mockResolvedValue(publicCatalog);
    const { container } = await renderContactPage();

    await screen.findByRole('option', { name: publicCatalog[0].title });
    expect(mocks.serverServices).toHaveBeenCalledTimes(1);
    expect(mocks.serverSettings).toHaveBeenCalledTimes(1);
    expect(mocks.browserServices).not.toHaveBeenCalled();
    expect(mocks.browserSettings).not.toHaveBeenCalled();
    expect(container.textContent).not.toContain('starting_price');
    expect(container.textContent).not.toContain('250000');
  });

  it('never leaks starting_price into ContactClient props or DOM even if upstream returns it', async () => {
    const leakedCatalog = [{ ...publicCatalog[0], starting_price: 987654321 }];
    mocks.serverServices.mockResolvedValue(leakedCatalog);

    const element = await ContactPage();
    expect(JSON.stringify(element.props)).not.toContain('starting_price');
    expect(JSON.stringify(element.props)).not.toContain('987654321');

    const { container } = render(element);
    expect(container.innerHTML).not.toContain('987654321');
    expect(container.innerHTML).not.toContain('starting_price');
  });
});

describe('contact service selection', () => {
  it.each([
    { catalog: publicCatalog, expected: publicCatalog[0].slug, scenario: 'the renamed yearbook catalog' },
    { catalog: [publicCatalog[1]], expected: publicCatalog[1].slug, scenario: 'a catalog without yearbooks' },
    { catalog: [publicCatalog[0], { ...publicCatalog[0], id: 'legacy', title: 'Legacy yearbook', slug: 'buku-tahunan-sekolah-ar' }], expected: 'buku-tahunan-sekolah-ar', scenario: 'a still-valid legacy selection' },
  ])('submits the visible service from $scenario', async ({ catalog, expected }) => {
    mocks.serverServices.mockResolvedValue(catalog);
    await renderContactPage();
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
    mocks.serverServices.mockResolvedValue(publicCatalog);
    await renderContactPage();
    await screen.findByRole('option', { name: publicCatalog[0].title });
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
