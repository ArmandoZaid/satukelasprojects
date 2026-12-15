// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_SETTINGS } from '@/lib/data/mock-data';
import type { LogoAsset, SiteSettings } from '@/types';
import AdminBrandingPage from './page';

const mocks = vi.hoisted(() => ({
  getLogos: vi.fn(),
  getAdminSiteSettings: vi.fn(),
  saveSiteSettings: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@/lib/data-service', () => ({
  getLogos: mocks.getLogos,
  createLogo: vi.fn(),
  updateLogo: vi.fn(),
  deleteLogo: vi.fn(),
  setActiveLogo: vi.fn(),
  getAdminSiteSettings: mocks.getAdminSiteSettings,
  saveSiteSettings: mocks.saveSiteSettings,
}));

vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error }),
}));
vi.mock('@/components/admin/AdminImageInput', () => ({ AdminImageInput: () => null }));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const ACTIVE_LOGO: LogoAsset = {
  id: 'logo-1',
  name: 'Logo Utama',
  image_url: '/uploads/logo-aktif.png',
  type: 'primary',
  is_active: true,
  alt_text: 'Satukelas Projects',
  notes: '',
  created_at: '2026-04-01T00:00:00.000Z',
  updated_at: '2026-04-01T00:00:00.000Z',
} as LogoAsset;

const LOADED: SiteSettings = {
  ...INITIAL_SETTINGS,
  whatsapp_number: '6281111111111',
  email: 'lama@satukelas.test',
  logo_url: '/uploads/logo-aktif.png',
  logo_alt: 'Satukelas Projects',
  logo_height: 40,
  logo_variant: 'logo_only',
};

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getLogos.mockResolvedValue([ACTIVE_LOGO]);
  mocks.getAdminSiteSettings.mockResolvedValue(LOADED);
});

const heightSlider = () => screen.getByRole('slider') as HTMLInputElement;
const variantRadio = (value: string) =>
  document.querySelector(`input[name="headerVariant"][value="${value}"]`) as HTMLInputElement;

describe('AdminBrandingPage header display partial save', () => {
  it('sends only edited display fields and syncs state from the server after contacts changed in another tab', async () => {
    // Tab lain sudah mengubah kontak + varian header setelah halaman branding dimuat.
    const serverAfterFirstSave: SiteSettings = {
      ...LOADED,
      whatsapp_number: '6282222222222',
      email: 'baru@satukelas.test',
      logo_height: 50,
      logo_variant: 'logo_and_text',
    };
    mocks.saveSiteSettings.mockResolvedValueOnce(serverAfterFirstSave);

    render(<AdminBrandingPage />);
    await screen.findByText('Tinggi Logo di Navbar (40 px)');

    fireEvent.change(heightSlider(), { target: { value: '50' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Pengaturan Header' }));

    await waitFor(() => expect(mocks.saveSiteSettings).toHaveBeenCalledTimes(1));
    expect(mocks.saveSiteSettings.mock.calls[0][0]).toEqual({ logo_height: 50 });

    // State form tersinkron dengan respons server (varian berubah di server).
    await waitFor(() => expect(variantRadio('logo_and_text').checked).toBe(true));
    expect(screen.getByText('Tinggi Logo di Navbar (50 px)')).toBeTruthy();

    // Simpan berikutnya memakai baseline server terbaru: hanya varian yang diedit terkirim.
    mocks.saveSiteSettings.mockResolvedValueOnce({ ...serverAfterFirstSave, logo_variant: 'logo_only' });
    fireEvent.click(variantRadio('logo_only'));
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Pengaturan Header' }));
    await waitFor(() => expect(mocks.saveSiteSettings).toHaveBeenCalledTimes(2));
    const secondPayload = mocks.saveSiteSettings.mock.calls[1][0];
    expect(secondPayload).toEqual({ logo_variant: 'logo_only' });
    expect(secondPayload).not.toHaveProperty('whatsapp_number');
    expect(secondPayload).not.toHaveProperty('email');
  });

  it('never writes logo_url/logo_alt from the display save, even when the active logo differs from saved settings', async () => {
    mocks.getAdminSiteSettings.mockResolvedValue({ ...LOADED, logo_url: '/uploads/logo-lama.png', logo_alt: 'Alt lama' });

    render(<AdminBrandingPage />);
    await screen.findByText('Tinggi Logo di Navbar (40 px)');
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Pengaturan Header' }));
    await waitFor(() => expect(mocks.success).toHaveBeenCalled());
    expect(mocks.saveSiteSettings).not.toHaveBeenCalled();

    mocks.saveSiteSettings.mockResolvedValueOnce({ ...LOADED, logo_url: '/uploads/logo-lama.png', logo_height: 44 });
    fireEvent.change(heightSlider(), { target: { value: '44' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Pengaturan Header' }));
    await waitFor(() => expect(mocks.saveSiteSettings).toHaveBeenCalledTimes(1));
    expect(mocks.saveSiteSettings.mock.calls[0][0]).toEqual({ logo_height: 44 });
  });

  it('does not call the API when nothing in the header display changed', async () => {
    render(<AdminBrandingPage />);
    await screen.findByText('Tinggi Logo di Navbar (40 px)');
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Pengaturan Header' }));
    await waitFor(() => expect(mocks.success).toHaveBeenCalled());
    expect(mocks.saveSiteSettings).not.toHaveBeenCalled();
  });
});

describe('AdminBrandingPage initial load', () => {
  it('shows an error and leaves the loading state when admin settings fail to load', async () => {
    mocks.getAdminSiteSettings.mockRejectedValueOnce(new Error('Sesi admin tidak valid.'));
    render(<AdminBrandingPage />);

    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(expect.objectContaining({ title: 'Gagal memuat data branding' })));
    expect(screen.queryByText('Memuat data logo...')).toBeNull();
    expect(mocks.saveSiteSettings).not.toHaveBeenCalled();
  });
});
