// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { INITIAL_PAGE_SEO, PRODUCTION_CANONICAL_ORIGIN, STATIC_SEO_PAGES } from '@/lib/page-seo';
import AdminSeoPage from './page';

const mocks = vi.hoisted(() => ({
  getAdminPageSeo: vi.fn(),
  saveAdminPageSeo: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
}));

vi.mock('@/lib/admin-page-seo-client', () => ({
  getAdminPageSeo: mocks.getAdminPageSeo,
  saveAdminPageSeo: mocks.saveAdminPageSeo,
}));

vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error, info: mocks.info }),
}));

afterEach(cleanup);

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getAdminPageSeo.mockResolvedValue(structuredClone(INITIAL_PAGE_SEO));
  mocks.saveAdminPageSeo.mockImplementation(async (payload) => ({ data: payload }));
});

describe('AdminSeoPage', () => {
  it('renders all 6 static pages with SeoFieldsEditor and length indicators, and saves changes', async () => {
    render(<AdminSeoPage />);

    await screen.findByText(/Kelola Metadata SEO 6 Halaman Utama/i);
    for (const page of STATIC_SEO_PAGES) {
      expect(screen.getAllByText(page.pathname).length).toBeGreaterThanOrEqual(1);
    }

    const aboutTitleInput = document.getElementById('seo-about-title') as HTMLInputElement;
    expect(aboutTitleInput).toBeTruthy();
    fireEvent.change(aboutTitleInput, { target: { value: 'Tentang Satukelas 2026' } });
    expect(screen.getByText(/22\/70 karakter/)).toBeTruthy();

    const aboutNoIndex = document.getElementById('seo-about-noindex') as HTMLInputElement;
    fireEvent.click(aboutNoIndex);

    const saveButton = screen.getByRole('button', { name: /Simpan Semua SEO Halaman/i });
    fireEvent.submit(saveButton.closest('form')!);

    await waitFor(() =>
      expect(mocks.saveAdminPageSeo).toHaveBeenCalledWith(
        expect.objectContaining({
          about: expect.objectContaining({
            seo_title: 'Tentang Satukelas 2026',
            seo_no_index: true,
          }),
        }),
      ),
    );
    expect(mocks.success).toHaveBeenCalled();
    expect(await screen.findByRole('status')).toBeTruthy();
  });

  it('blocks foreign canonical host with a clear validation error without calling save API', async () => {
    render(<AdminSeoPage />);
    await screen.findByText(/Kelola Metadata SEO 6 Halaman Utama/i);

    const contactCanonical = document.getElementById('seo-contact-canonical') as HTMLInputElement;
    fireEvent.change(contactCanonical, { target: { value: 'https://evil.example/contact' } });

    const saveButton = screen.getByRole('button', { name: /Simpan Semua SEO Halaman/i });
    fireEvent.submit(saveButton.closest('form')!);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain(PRODUCTION_CANONICAL_ORIGIN);
    expect(mocks.saveAdminPageSeo).not.toHaveBeenCalled();
    expect(mocks.error).toHaveBeenCalled();
  });

  it('displays server error feedback when saving fails', async () => {
    mocks.saveAdminPageSeo.mockRejectedValueOnce(new Error('Sesi admin tidak valid.'));

    render(<AdminSeoPage />);
    await screen.findByText(/Kelola Metadata SEO 6 Halaman Utama/i);

    const saveButton = screen.getByRole('button', { name: /Simpan Semua SEO Halaman/i });
    fireEvent.submit(saveButton.closest('form')!);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Sesi admin tidak valid.');
    expect(mocks.error).toHaveBeenCalledWith({
      title: 'SEO Halaman Gagal Disimpan',
      message: 'Sesi admin tidak valid.',
    });
  });

  it('blocks saving after a failed load so stored SEO is not replaced by blanks', async () => {
    mocks.getAdminPageSeo.mockRejectedValueOnce(new Error('Konten gagal dibaca.'));
    render(<AdminSeoPage />);
    await screen.findByText('Konten gagal dibaca.');
    const saveButton = screen.getByRole('button', { name: /Simpan Semua SEO Halaman/i }) as HTMLButtonElement;
    expect(saveButton.disabled).toBe(true);
    fireEvent.submit(saveButton.closest('form')!);
    expect(mocks.saveAdminPageSeo).not.toHaveBeenCalled();
  });

  it('leaves the OG image host check to the server, which alone knows the R2 domain', async () => {
    const image = 'https://cdn.contoh.test/media/og.webp';
    mocks.getAdminPageSeo.mockResolvedValue({ ...structuredClone(INITIAL_PAGE_SEO), about: { seo_image: image } });
    render(<AdminSeoPage />);
    const saveButton = await screen.findByRole('button', { name: /Simpan Semua SEO Halaman/i });
    fireEvent.submit(saveButton.closest('form')!);
    await waitFor(() => expect(mocks.saveAdminPageSeo).toHaveBeenCalledWith(
      expect.objectContaining({ about: expect.objectContaining({ seo_image: image }) }),
    ));
  });

  it('reports a failed public cache refresh instead of claiming it succeeded', async () => {
    mocks.saveAdminPageSeo.mockResolvedValueOnce({ data: INITIAL_PAGE_SEO, warning: 'Cache publik gagal.' });
    render(<AdminSeoPage />);
    const saveButton = await screen.findByRole('button', { name: /Simpan Semua SEO Halaman/i });
    fireEvent.submit(saveButton.closest('form')!);
    expect((await screen.findByRole('status')).textContent).toContain('Cache publik gagal.');
    expect(screen.getByRole('status').textContent).not.toContain('telah direvalidasi');
  });

  it('announces the loading state', () => {
    mocks.getAdminPageSeo.mockReturnValueOnce(new Promise(() => {}));
    render(<AdminSeoPage />);
    expect(screen.getByRole('status').textContent).toContain('Memuat');
  });

  it('ignores a second submit and locks the fields while saving', async () => {
    let finish!: (value: unknown) => void;
    mocks.saveAdminPageSeo.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    render(<AdminSeoPage />);
    const form = (await screen.findByRole('button', { name: /Simpan Semua SEO Halaman/i })).closest('form')!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(mocks.saveAdminPageSeo).toHaveBeenCalledTimes(1);
    expect(document.getElementById('seo-about-title')!.matches(':disabled') ||
      Boolean(document.getElementById('seo-about-title')!.closest('fieldset[disabled]'))).toBe(true);
    finish({ data: INITIAL_PAGE_SEO });
    await waitFor(() => expect(mocks.success).toHaveBeenCalledTimes(1));
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.saveAdminPageSeo).toHaveBeenCalledTimes(2));
  });

  it('shows a revalidation warning as a warning, not as a success', async () => {
    mocks.saveAdminPageSeo.mockResolvedValueOnce({ data: INITIAL_PAGE_SEO, warning: 'Cache publik gagal.' });
    render(<AdminSeoPage />);
    const saveButton = await screen.findByRole('button', { name: /Simpan Semua SEO Halaman/i });
    fireEvent.submit(saveButton.closest('form')!);
    const status = await screen.findByRole('status');
    expect(status.dataset.status).toBe('warning');
    expect(status.className).not.toContain('#E7F9F5');
    expect(mocks.success).not.toHaveBeenCalled();
    expect(mocks.info).toHaveBeenCalledWith(expect.objectContaining({ message: 'Cache publik gagal.' }));
  });

  it('Reset Default blanks only that page and saves the blanks', async () => {
    mocks.getAdminPageSeo.mockResolvedValue({
      ...structuredClone(INITIAL_PAGE_SEO),
      about: { ...INITIAL_PAGE_SEO.about, seo_title: 'Judul Tentang', seo_no_index: true },
      contact: { ...INITIAL_PAGE_SEO.contact, seo_title: 'Judul Kontak' },
    });
    render(<AdminSeoPage />);
    await screen.findByDisplayValue('Judul Tentang');
    const resets = screen.getAllByRole('button', { name: /Reset Default/i });
    expect(resets).toHaveLength(2);
    fireEvent.click(resets[0]);
    expect((document.getElementById('seo-about-title') as HTMLInputElement).value).toBe('');
    expect(screen.getAllByRole('button', { name: /Reset Default/i })).toHaveLength(1);
    fireEvent.submit(screen.getByRole('button', { name: /Simpan Semua SEO Halaman/i }).closest('form')!);
    await waitFor(() => expect(mocks.saveAdminPageSeo).toHaveBeenCalledWith(expect.objectContaining({
      about: INITIAL_PAGE_SEO.about,
      contact: expect.objectContaining({ seo_title: 'Judul Kontak' }),
    })));
  });

  it('opens public pages safely and shows a real canonical path example', async () => {
    render(<AdminSeoPage />);
    const links = await screen.findAllByRole('link', { name: /^Buka/ });
    expect(links).toHaveLength(6);
    for (const link of links) expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    for (const page of STATIC_SEO_PAGES) {
      const help = document.getElementById(`seo-${page.key}-canonical`)!.parentElement!.textContent;
      expect(help).toContain(`"${page.pathname}"`);
    }
  });
});
