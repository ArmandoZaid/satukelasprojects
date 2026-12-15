// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { INITIAL_PORTFOLIO, INITIAL_PORTFOLIO_CATEGORIES } from '@/lib/data/mock-data';
import type { PortfolioItem } from '@/types';
import AdminPortfolioPage from './page';

const mocks = vi.hoisted(() => ({
  getAdminPortfolio: vi.fn(), addPortfolioItem: vi.fn(), updatePortfolioItem: vi.fn(),
  deletePortfolioItem: vi.fn(), setPortfolioItemHidden: vi.fn(), getPortfolioCategories: vi.fn(),
  addPortfolioCategory: vi.fn(), deletePortfolioCategory: vi.fn(),
  success: vi.fn(), error: vi.fn(), info: vi.fn(),
}));

vi.mock('@/lib/data-service', () => ({
  getAdminPortfolio: mocks.getAdminPortfolio,
  addPortfolioItem: mocks.addPortfolioItem,
  updatePortfolioItem: mocks.updatePortfolioItem,
  deletePortfolioItem: mocks.deletePortfolioItem,
  setPortfolioItemHidden: mocks.setPortfolioItemHidden,
  getPortfolioCategories: mocks.getPortfolioCategories,
  addPortfolioCategory: mocks.addPortfolioCategory,
  deletePortfolioCategory: mocks.deletePortfolioCategory,
}));
vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error, info: mocks.info }),
}));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));
vi.mock('@/components/admin/SeoFieldsEditor', () => ({ SeoFieldsEditor: () => null }));
vi.mock('@/components/admin/AdminImageInput', () => ({ AdminImageInput: () => null }));
vi.mock('@/components/admin/AdminGalleryUploader', () => ({ AdminGalleryUploader: () => null }));

const visible: PortfolioItem = { ...INITIAL_PORTFOLIO[0], id: 'vis', slug: 'proyek-tampil', title: 'Proyek Tampil', is_hidden: false };
const hidden: PortfolioItem = {
  ...INITIAL_PORTFOLIO[1], id: 'hid', slug: 'proyek-rahasia', title: 'Proyek Rahasia', is_hidden: true, category: 'pentas-seni',
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getAdminPortfolio.mockResolvedValue([visible, hidden]);
  // Daftar kategori tersimpan TIDAK memuat `pentas-seni` (hanya dipakai entri tersembunyi).
  mocks.getPortfolioCategories.mockResolvedValue(INITIAL_PORTFOLIO_CATEGORIES);
  mocks.setPortfolioItemHidden.mockResolvedValue({ ok: true, revalidationFailed: false });
  mocks.updatePortfolioItem.mockResolvedValue({ ok: true, revalidationFailed: false });
  mocks.deletePortfolioItem.mockResolvedValue({ ok: true, revalidationFailed: false });
  vi.stubGlobal('confirm', () => true);
});

describe('AdminPortfolioPage visibility & categories', () => {
  it('keeps categories used only by hidden entries in the filter and edit select', async () => {
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Rahasia');
    expect(screen.getByRole('button', { name: 'Pentas Seni' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Pentas Seni' }));
    expect(screen.queryByText('Proyek Tampil')).toBeNull();
    expect(screen.getByText('Proyek Rahasia')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Proyek Rahasia' }));
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('pentas-seni');
  });

  it('keeps the entry category in the edit select even when the category list does not include it', async () => {
    mocks.getAdminPortfolio.mockResolvedValue([{ ...visible, category: 'kategori-lama' }]);
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Tampil');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Proyek Tampil' }));
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('kategori-lama');
  });

  it('shows the admin list load error with a retry instead of an empty table', async () => {
    mocks.getAdminPortfolio.mockRejectedValueOnce(new Error('Portofolio gagal dibaca.')).mockResolvedValue([visible]);
    render(<AdminPortfolioPage />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(/gagal dimuat/i);
    fireEvent.click(within(alert).getByRole('button', { name: /Muat ulang/i }));
    await screen.findByText('Proyek Tampil');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('distinguishes the restore action from the public detail link, which hidden entries do not get', async () => {
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Rahasia');
    expect(screen.getByRole('link', { name: 'Lihat publik Proyek Tampil' }).getAttribute('href')).toBe('/portfolio/proyek-tampil');
    expect(screen.queryByRole('link', { name: /Proyek Rahasia/ })).toBeNull();
    expect(document.querySelector('a[href="/portfolio/proyek-rahasia"]')).toBeNull();
    expect(screen.getByLabelText('Detail publik tidak tersedia untuk Proyek Rahasia')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tampilkan lagi Proyek Rahasia' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sembunyikan Proyek Tampil' })).toBeTruthy();
  });

  it('blocks repeated toggles, edit and delete on a row while its request is pending', async () => {
    const pending = deferred<{ ok: true; revalidationFailed: false }>();
    mocks.setPortfolioItemHidden.mockReturnValue(pending.promise);
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Tampil');
    const toggle = screen.getByRole('button', { name: 'Sembunyikan Proyek Tampil' });
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(mocks.setPortfolioItemHidden).toHaveBeenCalledTimes(1);
    expect(mocks.setPortfolioItemHidden).toHaveBeenCalledWith('vis', true);
    expect((screen.getByRole('button', { name: 'Edit Proyek Tampil' }) as HTMLButtonElement).disabled).toBe(true);
    const remove = screen.getByRole('button', { name: 'Hapus Proyek Tampil' }) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    fireEvent.click(remove);
    expect(mocks.deletePortfolioItem).not.toHaveBeenCalled();
    // Baris lain tetap bisa dikelola.
    expect((screen.getByRole('button', { name: 'Edit Proyek Rahasia' }) as HTMLButtonElement).disabled).toBe(false);

    await act(async () => { pending.resolve({ ok: true, revalidationFailed: false }); });
    await waitFor(() => expect((screen.getByRole('button', { name: 'Edit Proyek Tampil' }) as HTMLButtonElement).disabled).toBe(false));
  });

  it('saves edits as a per-field patch without is_hidden', async () => {
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Rahasia');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Proyek Rahasia' }));
    fireEvent.change(screen.getByDisplayValue('Proyek Rahasia'), { target: { value: 'Judul Baru' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Portofolio' }));
    await waitFor(() => expect(mocks.updatePortfolioItem).toHaveBeenCalledTimes(1));
    expect(mocks.updatePortfolioItem).toHaveBeenCalledWith('hid', { title: 'Judul Baru' });
  });

  it('renders category badges as one unbroken box', async () => {
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Rahasia');
    const table = screen.getByRole('table');
    const badge = within(table).getByText('Pentas Seni');
    expect(badge.className).toMatch(/\binline-flex\b/);
    expect(badge.className).toMatch(/\bwhitespace-nowrap\b/);
    expect(badge.className).toMatch(/\bshrink-0\b/);
  });

  it('always places the DISEMBUNYIKAN badge on its own line under the slug', async () => {
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Rahasia');
    const slug = screen.getByText('/proyek-rahasia');
    // Slug selalu satu baris sendiri dan dipotong rapi, bukan inline yang kadang berbagi baris dengan badge.
    expect(slug.className).toMatch(/\bblock\b/);
    expect(slug.className).toMatch(/\btruncate\b/);
    const badge = within(slug.parentElement as HTMLElement).getByText('Disembunyikan');
    expect(badge.className).toMatch(/\bwhitespace-nowrap\b/);
    const row = badge.parentElement as HTMLElement;
    expect(row.tagName).toBe('DIV');
    expect(row.className).toMatch(/\bflex\b/);
    expect(row.previousElementSibling).toBe(slug);
  });

  it('surfaces a revalidation failure instead of a plain success', async () => {
    mocks.setPortfolioItemHidden.mockResolvedValue({ ok: true, revalidationFailed: true, warning: 'Invalidasi cache gagal.' });
    render(<AdminPortfolioPage />);
    await screen.findByText('Proyek Tampil');
    fireEvent.click(screen.getByRole('button', { name: 'Sembunyikan Proyek Tampil' }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('Invalidasi cache gagal.') })));
    expect(mocks.success).not.toHaveBeenCalled();
  });
});
