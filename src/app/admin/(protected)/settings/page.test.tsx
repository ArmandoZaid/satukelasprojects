// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_SETTINGS } from '@/lib/data/mock-data';
import AdminSettingsPage from './page';

const mocks = vi.hoisted(() => ({
  getAdminSiteSettings: vi.fn(),
  saveSiteSettings: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@/lib/data-service', () => ({
  getAdminSiteSettings: mocks.getAdminSiteSettings,
  saveSiteSettings: mocks.saveSiteSettings,
}));

vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error }),
}));

vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));
vi.mock('@/components/admin/SeoFieldsEditor', () => ({ SeoFieldsEditor: () => null }));
vi.mock('@/components/admin/AdminImageInput', () => ({ AdminImageInput: () => null }));

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getAdminSiteSettings.mockResolvedValue(INITIAL_SETTINGS);
  mocks.saveSiteSettings.mockImplementation(async (patch) => ({ ...INITIAL_SETTINGS, ...patch }));
});

describe('AdminSettingsPage server persistence & dirty tracking', () => {
  it('loads settings via getAdminSiteSettings and forwards API error messages on save failure', async () => {
    mocks.saveSiteSettings.mockRejectedValueOnce(new Error('Format email resmi tidak valid.'));
    render(<AdminSettingsPage />);

    const whatsappInput = await screen.findByDisplayValue(INITIAL_SETTINGS.whatsapp_number);
    expect(mocks.getAdminSiteSettings).toHaveBeenCalledTimes(1);

    fireEvent.change(whatsappInput, { target: { value: '6289911223344' } });
    fireEvent.submit(whatsappInput.closest('form')!);

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith({
        title: 'Pengaturan gagal disimpan',
        message: 'Format email resmi tidak valid.',
      }),
    );
    expect(mocks.success).not.toHaveBeenCalled();
  });

  it('sends ONLY dirty fields on submit and syncs form state & snapshot from server response', async () => {
    const initialSnapshot = {
      ...INITIAL_SETTINGS,
      whatsapp_number: '6281111111111',
      city: 'Surabaya',
      logo_url: '/brand/old-logo.png',
    };
    const serverSynced = {
      ...initialSnapshot,
      whatsapp_number: '6289999999999',
      logo_url: '/uploads/updated-from-branding.png',
    };
    mocks.getAdminSiteSettings.mockResolvedValueOnce(initialSnapshot);
    mocks.saveSiteSettings
      .mockResolvedValueOnce(serverSynced)
      .mockResolvedValueOnce({ ...serverSynced, city: 'Bandung' });

    render(<AdminSettingsPage />);

    const whatsappInput = await screen.findByDisplayValue('6281111111111');
    const cityInput = screen.getByDisplayValue('Surabaya');

    fireEvent.change(whatsappInput, { target: { value: '6289999999999' } });
    fireEvent.submit(whatsappInput.closest('form')!);

    await waitFor(() =>
      expect(mocks.saveSiteSettings).toHaveBeenCalledWith({
        whatsapp_number: '6289999999999',
      }),
    );
    expect(mocks.success).toHaveBeenCalledTimes(1);

    // Next edit should only send the newly edited field, and NOT re-send whatsapp_number or stale logo_url
    fireEvent.change(cityInput, { target: { value: 'Bandung' } });
    fireEvent.submit(cityInput.closest('form')!);

    await waitFor(() =>
      expect(mocks.saveSiteSettings).toHaveBeenNthCalledWith(2, {
        city: 'Bandung',
      }),
    );
  });

  it('does not call saveSiteSettings when submitting without any edited field', async () => {
    render(<AdminSettingsPage />);

    const whatsappInput = await screen.findByDisplayValue(INITIAL_SETTINGS.whatsapp_number);
    fireEvent.submit(whatsappInput.closest('form')!);

    await waitFor(() => expect(mocks.success).toHaveBeenCalled());
    expect(mocks.saveSiteSettings).not.toHaveBeenCalled();
  });

  it('shows error state when initial settings load fails', async () => {
    mocks.getAdminSiteSettings.mockRejectedValueOnce(new Error('Sesi admin tidak valid.'));
    render(<AdminSettingsPage />);

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      expect.stringContaining('Sesi admin tidak valid.'),
    );
  });
});
