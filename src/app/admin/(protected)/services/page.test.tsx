// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_SERVICES } from '@/lib/data/mock-data';
import AdminServicesPage from './page';

const mocks = vi.hoisted(() => ({
  getAdminServices: vi.fn(),
  addServiceItem: vi.fn(),
  updateServiceItem: vi.fn(),
  deleteServiceItem: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@/lib/data-service', () => ({
  getAdminServices: mocks.getAdminServices,
  addServiceItem: mocks.addServiceItem,
  updateServiceItem: mocks.updateServiceItem,
  deleteServiceItem: mocks.deleteServiceItem,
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
  mocks.getAdminServices.mockResolvedValue([INITIAL_SERVICES[0]]);
  mocks.updateServiceItem.mockResolvedValue(true);
  mocks.addServiceItem.mockResolvedValue({ ...INITIAL_SERVICES[0], id: 'srv-created' });
  mocks.deleteServiceItem.mockResolvedValue(true);
});

describe('AdminServicesPage starting_price management', () => {
  it('loads services with starting_price via getAdminServices and lets admin edit starting_price', async () => {
    render(<AdminServicesPage />);

    await screen.findByText(INITIAL_SERVICES[0].title);
    expect(mocks.getAdminServices).toHaveBeenCalled();
    expect(screen.getByText(/250\.000/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Edit Layanan/i }));

    const priceInput = screen.getByDisplayValue('250000') as HTMLInputElement;
    fireEvent.change(priceInput, { target: { value: '350000' } });
    fireEvent.submit(priceInput.closest('form')!);

    await waitFor(() =>
      expect(mocks.updateServiceItem).toHaveBeenCalledWith(
        INITIAL_SERVICES[0].id,
        expect.objectContaining({ starting_price: 350000 }),
      ),
    );
  });
});
