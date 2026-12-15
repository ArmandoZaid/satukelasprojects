// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_HOMEPAGE_CONTENT } from '@/lib/data/mock-data';
import AdminHomepagePage from './page';

// Sengaja TIDAK me-mock AdminImageInput: tes ini memakai input gambar asli.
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

const IMAGE_LABEL = /Foto Catatan dari Studio/;
const ALT_LABEL = 'Teks alt foto studio';
const BOTTOM_SAVE = /Simpan Semua Perubahan Homepage/;

async function renderLoaded(extra: Record<string, unknown> = {}) {
  mocks.getHomepageContent.mockResolvedValue({ ...INITIAL_HOMEPAGE_CONTENT, ...extra });
  render(<AdminHomepagePage />);
  return (await screen.findByLabelText(IMAGE_LABEL, { selector: 'input' })) as HTMLInputElement;
}

describe('admin homepage with the real AdminImageInput', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.saveHomepageContent.mockResolvedValue(true);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('submits relative upload paths through the bottom save button', async () => {
    const input = await renderLoaded();
    fireEvent.change(input, { target: { value: '/uploads/r2/media/foto.jpg' } });
    fireEvent.change(screen.getByLabelText(ALT_LABEL), { target: { value: 'Kru memotret siswa' } });
    const button = screen.getByRole('button', { name: BOTTOM_SAVE }) as HTMLButtonElement;
    expect(button.form?.checkValidity()).toBe(true);
    fireEvent.click(button);
    await waitFor(() => expect(mocks.saveHomepageContent).toHaveBeenCalledOnce());
    expect(mocks.saveHomepageContent.mock.calls[0][0]).toMatchObject({
      about_image_url: '/uploads/r2/media/foto.jpg', about_image_alt: 'Kru memotret siswa',
    });
  });

  it('opts only the about-photo card into relative paths; other image fields keep type="url"', async () => {
    const aboutInput = await renderLoaded();
    expect(aboutInput.type).toBe('text');
    const others = Array.from(document.querySelectorAll<HTMLInputElement>('input[inputmode="url"], input[type="url"]'))
      .filter((input) => input !== aboutInput);
    expect(others.length).toBeGreaterThan(0);
    for (const input of others) expect(input.type).toBe('url');
  });

  it('clears the alt text too when the image X button is used', async () => {
    await renderLoaded({ about_image_url: '/uploads/a.jpg', about_image_alt: 'Lama' });
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Foto Catatan dari Studio' }));
    expect((screen.getByLabelText(ALT_LABEL) as HTMLInputElement).value).toBe('');
    fireEvent.click(screen.getByRole('button', { name: BOTTOM_SAVE }));
    await waitFor(() => expect(mocks.saveHomepageContent).toHaveBeenCalledOnce());
    expect(mocks.saveHomepageContent.mock.calls[0][0]).toMatchObject({ about_image_url: '', about_image_alt: '' });
  });

  it('Reset Default restores the bundled studio photo fields', async () => {
    vi.stubGlobal('confirm', vi.fn(() => true));
    await renderLoaded({ about_image_url: '/uploads/a.jpg', about_image_alt: 'Lama', hero_title: 'Diubah' });
    fireEvent.click(screen.getByRole('button', { name: /Reset Default/ }));
    expect((screen.getByLabelText(ALT_LABEL) as HTMLInputElement).value).toBe('');
    fireEvent.click(screen.getByRole('button', { name: BOTTOM_SAVE }));
    await waitFor(() => expect(mocks.saveHomepageContent).toHaveBeenCalledOnce());
    expect(mocks.saveHomepageContent.mock.calls[0][0]).toMatchObject({
      about_image_url: '', about_image_alt: '', hero_title: INITIAL_HOMEPAGE_CONTENT.hero_title,
    });
  });

  it('shows the API validation message in the admin toast', async () => {
    mocks.saveHomepageContent.mockRejectedValue(new Error('URL foto studio harus berupa media unggahan Satukelas.'));
    await renderLoaded();
    fireEvent.click(screen.getByRole('button', { name: BOTTOM_SAVE }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(expect.objectContaining({
      message: 'URL foto studio harus berupa media unggahan Satukelas.',
    })));
  });

  it('does not show the misleading "baris data" message when saving fails without detail', async () => {
    mocks.saveHomepageContent.mockResolvedValue(false);
    await renderLoaded();
    fireEvent.click(screen.getByRole('button', { name: BOTTOM_SAVE }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect(mocks.error.mock.calls[0][0].message).not.toMatch(/baris data/);
  });
});
