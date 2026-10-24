// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { PartnerItem } from '@/types';
import PartnersPage from '@/app/admin/(protected)/partners/page';

const feedback = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('./AdminFeedback', () => ({ useAdminFeedback: () => feedback }));

const endpoint = '/api/admin/catalog/partners';
const partner: PartnerItem = {
  id: 'partner-satu', name: 'Studio Satu', description: 'Fotografi sekolah',
  logo_url: 'https://example.com/logo.png', website_url: 'https://example.com',
};
const fetchMock = vi.fn<typeof fetch>();
function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}
function button(name: string) { return screen.getByRole('button', { name }) as HTMLButtonElement; }

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('standalone Mitra manager', () => {
  it('creates with a UUID once, preserves the pending list, and reads the saved server item', async () => {
    let completeWrite!: (value: Response) => void;
    const pendingWrite = new Promise<Response>((resolve) => { completeWrite = resolve; });
    fetchMock.mockResolvedValueOnce(response([])).mockReturnValueOnce(pendingWrite)
      .mockResolvedValueOnce(response([{ ...partner, name: 'Nama dari server' }]));
    render(<PartnersPage />);
    await screen.findByText('Belum ada mitra. Tambahkan mitra pertama.');
    fireEvent.click(button('Tambah mitra'));
    expect(document.activeElement).toBe(screen.getByLabelText('Nama mitra'));
    fireEvent.change(screen.getByLabelText('Nama mitra'), { target: { value: '  Mitra baru  ' } });
    fireEvent.change(screen.getByLabelText('Deskripsi'), { target: { value: '  Dummy  ' } });
    const form = screen.getByRole('form', { name: 'Tambah mitra' });
    fireEvent.submit(form);
    fireEvent.submit(form);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [, options] = fetchMock.mock.calls[1];
    expect(options?.method).toBe('POST');
    expect(options?.headers).toEqual({ 'Content-Type': 'application/json' });
    const saved = JSON.parse(options?.body as string);
    expect(saved).toEqual({ id: expect.stringMatching(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i), name: 'Mitra baru', description: 'Dummy', logo_url: '', website_url: '' });
    expect(button('Menyimpan...').disabled).toBe(true);
    expect(screen.queryByRole('heading', { name: 'Mitra baru' })).toBeNull();
    completeWrite(response({ ok: true }));
    await screen.findByRole('heading', { name: 'Nama dari server' });
    expect(screen.queryByRole('form', { name: 'Tambah mitra' })).toBeNull();
    expect(feedback.success).toHaveBeenCalled();
    expect(fetchMock.mock.calls[2]).toEqual([endpoint, expect.objectContaining({ cache: 'no-store' })]);
    expect(document.activeElement).toBe(button('Tambah mitra'));
  });
  it.each([
    ['Nama mitra', '   '], ['Nama mitra', 'n'.repeat(161)],
    ['Deskripsi', 'd'.repeat(241)], ['Website mitra', 'javascript:alert(1)'],
    ['Logo mitra', 'data:image/png;base64,abc'],
  ])('blocks invalid %s without sending writes', async (label, value) => {
    fetchMock.mockResolvedValue(response([]));
    render(<PartnersPage />);
    await screen.findByText('Belum ada mitra. Tambahkan mitra pertama.');
    fireEvent.click(button('Tambah mitra'));
    fireEvent.change(screen.getByLabelText('Nama mitra'), { target: { value: 'Mitra valid' } });
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.submit(screen.getByRole('form', { name: 'Tambah mitra' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((screen.getByLabelText(label) as HTMLInputElement).value).toBe(value);
    expect((screen.getByLabelText('Nama mitra') as HTMLInputElement).maxLength).toBe(160);
    expect((screen.getByLabelText('Deskripsi') as HTMLTextAreaElement).maxLength).toBe(240);
  });
  it.each([
    ['HTTP failure', () => response({ error: 'Sesi berakhir. Masuk kembali.' }, 401)],
    ['invalid server list', () => response({ unexpected: true })],
  ])('disables writes after %s and retries the initial load', async (_label, result) => {
    fetchMock.mockResolvedValueOnce(result()).mockResolvedValueOnce(response([]));
    render(<PartnersPage />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(/muat|Sesi/i);
    expect(button('Tambah mitra').disabled).toBe(true);
    fireEvent.click(button('Coba lagi'));
    await screen.findByText('Belum ada mitra. Tambahkan mitra pertama.');
    expect(button('Tambah mitra').disabled).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('loads the standalone page without caching and searches the server list', async () => {
    fetchMock.mockResolvedValue(response([partner, { ...partner, id: 'partner-dua', name: 'Percetakan Dua', description: 'Cetak buku', website_url: '' }]));
    render(<PartnersPage />);
    await screen.findByRole('heading', { name: 'Studio Satu' });
    expect(fetchMock).toHaveBeenCalledWith(endpoint, expect.objectContaining({ cache: 'no-store' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Mitra' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Logo Studio Satu' }).getAttribute('src')).toBe(partner.logo_url);
    expect(screen.getByRole('link', { name: 'https://example.com' }).getAttribute('href')).toBe(partner.website_url);
    expect(screen.getByText(partner.description)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Cari mitra'), { target: { value: 'CETAK BUKU' } });
    expect(screen.queryByRole('heading', { name: 'Studio Satu' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Percetakan Dua' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Cari mitra'), { target: { value: 'tidak ditemukan' } });
    expect(screen.getByText('Tidak ada mitra yang cocok.')).toBeTruthy();
    expect(button('Tambah mitra').disabled).toBe(false);
  });
  it('updates an existing partner via PUT and clears the optional logo', async () => {
    fetchMock.mockResolvedValueOnce(response([partner]))
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(response([{ ...partner, name: 'Studio Dua', logo_url: '' }]));

    render(<PartnersPage />);
    await screen.findByRole('heading', { name: 'Studio Satu' });

    fireEvent.click(screen.getByRole('button', { name: 'Edit Studio Satu' }));
    const form = screen.getByRole('form', { name: 'Edit mitra' });
    expect(screen.getByRole('heading', { name: 'Edit mitra' })).toBeTruthy();
    expect((screen.getByLabelText('Nama mitra') as HTMLInputElement).value).toBe('Studio Satu');
    expect((screen.getByLabelText('Deskripsi') as HTMLTextAreaElement).value).toBe('Fotografi sekolah');
    expect((screen.getByLabelText('Website mitra') as HTMLInputElement).value).toBe('https://example.com');
    expect((screen.getByLabelText('Logo mitra') as HTMLInputElement).value).toBe('https://example.com/logo.png');

    // Clear optional logo
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Logo mitra' }));
    expect((screen.getByLabelText('Logo mitra') as HTMLInputElement).value).toBe('');

    fireEvent.change(screen.getByLabelText('Nama mitra'), { target: { value: 'Studio Dua' } });
    fireEvent.submit(form);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [, options] = fetchMock.mock.calls[1];
    expect(options?.method).toBe('PUT');
    expect(JSON.parse(options?.body as string)).toEqual({
      id: 'partner-satu',
      name: 'Studio Dua',
      description: 'Fotografi sekolah',
      logo_url: '',
      website_url: 'https://example.com',
    });

    await screen.findByRole('heading', { name: 'Studio Dua' });
    expect(screen.queryByRole('form', { name: 'Edit mitra' })).toBeNull();
    expect(feedback.success).toHaveBeenCalled();
  });

  it('retains form input and shows alert without mutating list when save fails on server', async () => {
    fetchMock.mockResolvedValueOnce(response([partner]))
      .mockResolvedValueOnce(response({ error: 'Nama mitra sudah terdaftar.' }, 409));

    render(<PartnersPage />);
    await screen.findByRole('heading', { name: 'Studio Satu' });

    fireEvent.click(button('Tambah mitra'));
    fireEvent.change(screen.getByLabelText('Nama mitra'), { target: { value: 'Studio Duplikat' } });
    fireEvent.change(screen.getByLabelText('Deskripsi'), { target: { value: 'Dummy mitra' } });

    fireEvent.submit(screen.getByRole('form', { name: 'Tambah mitra' }));

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Nama mitra sudah terdaftar.');
    expect(feedback.error).toHaveBeenCalled();

    // Form retains inputs and remains open
    expect((screen.getByLabelText('Nama mitra') as HTMLInputElement).value).toBe('Studio Duplikat');
    expect((screen.getByLabelText('Deskripsi') as HTMLTextAreaElement).value).toBe('Dummy mitra');
    expect(screen.getByRole('form', { name: 'Tambah mitra' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Studio Duplikat' })).toBeNull();
  });

  it('requires delete confirmation, can be cancelled, and deletes on confirmation', async () => {
    fetchMock.mockResolvedValueOnce(response([partner]))
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(response([]));

    render(<PartnersPage />);
    await screen.findByRole('heading', { name: 'Studio Satu' });

    fireEvent.click(screen.getByRole('button', { name: 'Hapus Studio Satu' }));
    expect(screen.getByText('Apakah Anda yakin ingin menghapus mitra Studio Satu?')).toBeTruthy();

    // Cancel deletion
    fireEvent.click(button('Batal'));
    expect(screen.queryByText('Apakah Anda yakin ingin menghapus mitra Studio Satu?')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Confirm deletion
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Studio Satu' }));
    fireEvent.click(button('Ya, hapus'));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [, options] = fetchMock.mock.calls[1];
    expect(options?.method).toBe('DELETE');
    expect(JSON.parse(options?.body as string)).toEqual({ id: 'partner-satu' });

    await screen.findByText('Belum ada mitra. Tambahkan mitra pertama.');
    expect(feedback.success).toHaveBeenCalled();
  });

  it('does not remove the partner when deletion fails on server', async () => {
    fetchMock.mockResolvedValueOnce(response([partner]))
      .mockResolvedValueOnce(response({ error: 'Gagal menghapus mitra.' }, 500));

    render(<PartnersPage />);
    await screen.findByRole('heading', { name: 'Studio Satu' });

    fireEvent.click(screen.getByRole('button', { name: 'Hapus Studio Satu' }));
    fireEvent.click(button('Ya, hapus'));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(feedback.error).toHaveBeenCalled();
    // Item is preserved on failure
    expect(screen.getByRole('heading', { name: 'Studio Satu' })).toBeTruthy();
  });
});