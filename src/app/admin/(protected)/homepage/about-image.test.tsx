// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_HOMEPAGE_CONTENT } from '@/lib/data/mock-data';
import AdminHomepagePage from './page';

const mocks = vi.hoisted(() => ({
  getHomepageContent: vi.fn(), saveHomepageContent: vi.fn(), success: vi.fn(), error: vi.fn(),
}));
vi.mock('@/lib/data-service', () => ({
  getHomepageContent: mocks.getHomepageContent,
  saveHomepageContent: mocks.saveHomepageContent,
}));
vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error }),
}));
vi.mock('@/components/admin/PartnersEditor', () => ({ PartnersEditor: () => null }));
vi.mock('@/components/admin/SeoFieldsEditor', () => ({ SeoFieldsEditor: () => null }));
vi.mock('@/components/admin/AdminImageInput', () => ({
  AdminImageInput: ({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) => (
    <input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} />
  ),
}));

const IMAGE_LABEL = 'Foto Catatan dari Studio';
const ALT_LABEL = 'Teks alt foto studio';

async function renderLoaded(extra: Record<string, unknown> = {}) {
  mocks.getHomepageContent.mockResolvedValue({ ...INITIAL_HOMEPAGE_CONTENT, ...extra });
  render(<AdminHomepagePage />);
  await screen.findByLabelText(IMAGE_LABEL);
}

describe('admin homepage: about studio image', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.saveHomepageContent.mockResolvedValue(true);
  });
  afterEach(cleanup);

  it('saves an uploaded image and alt for the /about studio note', async () => {
    await renderLoaded();
    fireEvent.change(screen.getByLabelText(IMAGE_LABEL), { target: { value: '/uploads/r2/media/foto.jpg' } });
    fireEvent.change(screen.getByLabelText(ALT_LABEL), { target: { value: 'Kru memotret siswa' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Konten/ }));
    await waitFor(() => expect(mocks.saveHomepageContent).toHaveBeenCalledOnce());
    expect(mocks.saveHomepageContent.mock.calls[0][0]).toMatchObject({
      about_image_url: '/uploads/r2/media/foto.jpg', about_image_alt: 'Kru memotret siswa',
    });
  });

  it('restores the bundled photo by clearing both fields', async () => {
    await renderLoaded({ about_image_url: '/uploads/a.jpg', about_image_alt: 'Lama' });
    expect((screen.getByLabelText(ALT_LABEL) as HTMLInputElement).value).toBe('Lama');
    fireEvent.click(screen.getByRole('button', { name: /Kembalikan foto bawaan/ }));
    fireEvent.click(screen.getByRole('button', { name: /Simpan Konten/ }));
    await waitFor(() => expect(mocks.saveHomepageContent).toHaveBeenCalledOnce());
    expect(mocks.saveHomepageContent.mock.calls[0][0]).toMatchObject({ about_image_url: '', about_image_alt: '' });
  });

  it('blocks saving a custom image without alt text', async () => {
    await renderLoaded();
    fireEvent.change(screen.getByLabelText(IMAGE_LABEL), { target: { value: '/uploads/a.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Konten/ }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect(mocks.saveHomepageContent).not.toHaveBeenCalled();
  });
});
