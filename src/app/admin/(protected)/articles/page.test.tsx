// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { Article } from '@/types';
import AdminArticlesPage from './page';

const mocks = vi.hoisted(() => ({
  getArticles: vi.fn(),
  addArticle: vi.fn(),
  updateArticle: vi.fn(),
  deleteArticle: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@/lib/data-service', () => ({
  getArticles: mocks.getArticles,
  addArticle: mocks.addArticle,
  updateArticle: mocks.updateArticle,
  deleteArticle: mocks.deleteArticle,
}));

vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error }),
}));

vi.mock('@/components/admin/SeoFieldsEditor', () => ({ SeoFieldsEditor: () => null }));
vi.mock('@/components/admin/AdminImageInput', () => ({ AdminImageInput: () => null }));

const DRAFT_ARTICLE: Article = {
  id: 'art-draft',
  slug: 'draft-artikel',
  title: 'Draft Artikel',
  excerpt: 'Ringkasan draft',
  content: 'Isi draft.',
  cover_image: '',
  status: 'draft',
  created_at: '2026-04-01T00:00:00.000Z',
  updated_at: '2026-04-01T00:00:00.000Z',
};

afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getArticles.mockResolvedValue([DRAFT_ARTICLE]);
  mocks.updateArticle.mockResolvedValue(true);
  mocks.addArticle.mockResolvedValue({ ...DRAFT_ARTICLE, id: 'art-new' });
  mocks.deleteArticle.mockResolvedValue(true);
  vi.stubGlobal('confirm', vi.fn(() => true));
});

describe('AdminArticlesPage server persistence', () => {
  it('displays draft articles and forwards API error messages when update or delete rejects', async () => {
    mocks.updateArticle.mockRejectedValueOnce(new Error('Slug artikel sudah digunakan.'));
    mocks.deleteArticle.mockRejectedValueOnce(new Error('Artikel tidak ditemukan.'));

    render(<AdminArticlesPage />);
    await screen.findByText('/draft-artikel');

    fireEvent.click(screen.getByRole('button', { name: 'Edit Draft Artikel' }));
    const titleInput = screen.getByLabelText('Judul *');
    fireEvent.change(titleInput, { target: { value: 'Draft Artikel Diedit' } });
    fireEvent.submit(titleInput.closest('form')!);

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith({
        title: 'Artikel gagal disimpan',
        message: 'Slug artikel sudah digunakan.',
      }),
    );
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Tutup dialog' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Draft Artikel' }));

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith({
        title: 'Artikel gagal dihapus',
        message: 'Artikel tidak ditemukan.',
      }),
    );
  });

  it('shows the API load error in an alert and renders no article table when getArticles rejects', async () => {
    mocks.getArticles.mockRejectedValueOnce(new Error('Daftar artikel gagal dibaca dari server.'));

    render(<AdminArticlesPage />);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Daftar artikel gagal dibaca dari server.');
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByText('Belum ada artikel')).toBeNull();
  });

  it('edits from a stale tab send only the edited title, never the snapshot status or published_at', async () => {
    // Snapshot tab lama: artikel masih terbit dengan tanggal presisi mikrodetik.
    const stalePublished: Article = {
      ...DRAFT_ARTICLE,
      id: 'art-pub',
      slug: 'artikel-terbit',
      title: 'Artikel Terbit',
      status: 'published',
      published_at: '2026-04-01T08:30:00.123456+00:00',
      seo_no_index: false,
    };
    mocks.getArticles.mockResolvedValue([stalePublished]);

    render(<AdminArticlesPage />);
    await screen.findByText('/artikel-terbit');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Artikel Terbit' }));
    const titleInput = screen.getByLabelText('Judul *');
    fireEvent.change(titleInput, { target: { value: 'Judul Baru dari Tab Lama' } });
    fireEvent.submit(titleInput.closest('form')!);

    await waitFor(() => expect(mocks.updateArticle).toHaveBeenCalledTimes(1));
    expect(mocks.updateArticle).toHaveBeenCalledWith('art-pub', { title: 'Judul Baru dari Tab Lama' });
  });

  it('sends status only when the user changes it and lets the server stamp the transition date', async () => {
    render(<AdminArticlesPage />);
    await screen.findByText('/draft-artikel');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Draft Artikel' }));
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'published' } });
    fireEvent.submit(screen.getByLabelText('Judul *').closest('form')!);

    await waitFor(() => expect(mocks.updateArticle).toHaveBeenCalledTimes(1));
    const payload = mocks.updateArticle.mock.calls[0][1];
    expect(payload).toMatchObject({ status: 'published' });
    expect(payload).not.toHaveProperty('published_at');
    expect(payload).not.toHaveProperty('title');
  });

  it('does not call the API when an edit changes nothing', async () => {
    render(<AdminArticlesPage />);
    await screen.findByText('/draft-artikel');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Draft Artikel' }));
    fireEvent.submit(screen.getByLabelText('Judul *').closest('form')!);

    await waitFor(() => expect(mocks.success).toHaveBeenCalled());
    expect(mocks.updateArticle).not.toHaveBeenCalled();
  });

  it('creates a published article without a client-side published_at', async () => {
    render(<AdminArticlesPage />);
    await screen.findByText('/draft-artikel');
    fireEvent.click(screen.getByRole('button', { name: /Tulis artikel|Tambah artikel|Artikel baru/i }));
    fireEvent.change(screen.getByLabelText('Judul *'), { target: { value: 'Artikel Baru' } });
    fireEvent.change(screen.getByLabelText('Ringkasan *'), { target: { value: 'Ringkasan baru' } });
    fireEvent.change(screen.getByLabelText('Isi artikel *'), { target: { value: 'Isi baru.' } });
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'published' } });
    fireEvent.submit(screen.getByLabelText('Judul *').closest('form')!);

    await waitFor(() => expect(mocks.addArticle).toHaveBeenCalledTimes(1));
    const payload = mocks.addArticle.mock.calls[0][0];
    expect(payload).toMatchObject({ title: 'Artikel Baru', slug: 'artikel-baru', status: 'published' });
    expect(payload).not.toHaveProperty('published_at');
  });
});
