// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_SERVICES } from '@/lib/data/mock-data';
import AdminServicesPage from './page';

const mocks = vi.hoisted(() => ({
  getAdminServicesWithDefaults: vi.fn(),
  addServiceItem: vi.fn(),
  updateServiceItem: vi.fn(),
  deleteServiceItem: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@/lib/data-service', () => ({
  addServiceItem: mocks.addServiceItem,
  updateServiceItem: mocks.updateServiceItem,
  deleteServiceItem: mocks.deleteServiceItem,
}));

vi.mock('@/lib/admin-services-client', () => ({
  getAdminServicesWithDefaults: mocks.getAdminServicesWithDefaults,
}));

vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error }),
}));

vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));
vi.mock('@/components/admin/SeoFieldsEditor', () => ({ SeoFieldsEditor: () => null }));
vi.mock('@/components/admin/AdminImageInput', () => ({ AdminImageInput: () => null }));

const ADMIN_SERVICE_FIXTURE = { ...INITIAL_SERVICES[0], starting_price: 250000 };

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getAdminServicesWithDefaults.mockResolvedValue({
    services: [ADMIN_SERVICE_FIXTURE],
    defaults: { starting_price: 175000 },
  });
  mocks.updateServiceItem.mockResolvedValue(true);
  mocks.addServiceItem.mockResolvedValue({ ...ADMIN_SERVICE_FIXTURE, id: 'srv-created' });
  mocks.deleteServiceItem.mockResolvedValue(true);
});

describe('AdminServicesPage starting_price management', () => {
  it('loads services and default starting_price from server and lets admin edit starting_price', async () => {
    render(<AdminServicesPage />);

    await screen.findByText(ADMIN_SERVICE_FIXTURE.title);
    expect(mocks.getAdminServicesWithDefaults).toHaveBeenCalled();
    expect(screen.getByText(/250\.000/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Tambah Paket Layanan/i }));
    expect((screen.getByDisplayValue('175000') as HTMLInputElement).value).toBe('175000');
    fireEvent.click(screen.getByRole('button', { name: /Batal/i }));

    fireEvent.click(screen.getByRole('button', { name: /Edit Layanan/i }));

    const priceInput = screen.getByDisplayValue('250000') as HTMLInputElement;
    fireEvent.change(priceInput, { target: { value: '350000' } });
    fireEvent.submit(priceInput.closest('form')!);

    await waitFor(() =>
      expect(mocks.updateServiceItem).toHaveBeenCalledWith(
        ADMIN_SERVICE_FIXTURE.id,
        expect.objectContaining({ starting_price: 350000 }),
      ),
    );
  });

  it('displays API error messages when updateServiceItem or deleteServiceItem rejects', async () => {
    mocks.updateServiceItem.mockRejectedValue(new Error('URL gambar harus berupa http(s) atau path relatif.'));
    mocks.deleteServiceItem.mockRejectedValue(new Error('Layanan tidak ditemukan di database.'));
    vi.stubGlobal('confirm', vi.fn(() => true));

    render(<AdminServicesPage />);
    await screen.findByText(ADMIN_SERVICE_FIXTURE.title);

    fireEvent.click(screen.getByRole('button', { name: /Edit Layanan/i }));
    const priceInput = screen.getByDisplayValue('250000') as HTMLInputElement;
    fireEvent.submit(priceInput.closest('form')!);

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith({
        title: 'Layanan gagal disimpan',
        message: 'URL gambar harus berupa http(s) atau path relatif.',
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: /^Hapus$/i }));
    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith({
        title: 'Layanan gagal dihapus',
        message: 'Layanan tidak ditemukan di database.',
      }),
    );
  });
});
