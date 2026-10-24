// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CONCEPT_ITEMS, DEFAULT_CONCEPT_CATEGORIES } from '../home/impact-concept-data';
import { ConceptsManager } from './ConceptsManager';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });
const stubCatalog = (fetcher: ReturnType<typeof vi.fn>) => vi.stubGlobal('fetch', (url: string, init?: RequestInit) =>
  url.endsWith('/concept_categories') ? Promise.resolve(json(DEFAULT_CONCEPT_CATEGORIES)) : fetcher(url, init));

describe('ConceptsManager', () => {
  it('creates a category and makes it available in the concept form and filter', async () => {
    let categories = [...DEFAULT_CONCEPT_CATEGORIES];
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
      if (!url.endsWith('/concept_categories')) return json([CONCEPT_ITEMS[0]]);
      if (init?.method === 'POST') {
        const item = { ...JSON.parse(init.body as string), is_default: false };
        categories = [...categories, item];
        return json({ ok: true, item });
      }
      return json(categories);
    });
    vi.stubGlobal('fetch', fetcher);
    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });
    fireEvent.click(screen.getByRole('button', { name: 'Kelola kategori' }));
    fireEvent.change(screen.getByLabelText('ID kategori'), { target: { value: 'streetwear' } });
    fireEvent.change(screen.getByLabelText('Nama kategori'), { target: { value: 'Streetwear Vibe' } });
    fireEvent.change(screen.getByLabelText('Deskripsi kategori'), { target: { value: 'Gaya kasual' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan kategori' }));
    await screen.findByText('Kategori berhasil ditambahkan.');
    expect(screen.getByLabelText('Filter kategori').querySelector('option[value="streetwear"]')?.textContent).toBe('Streetwear Vibe');
    fireEvent.click(screen.getByRole('button', { name: 'Tambah konsep' }));
    expect(screen.getByLabelText('Kategori').querySelector('option[value="streetwear"]')?.textContent).toBe('Streetwear Vibe');
    expect(fetcher).toHaveBeenCalledWith('/api/admin/catalog/concept_categories', expect.objectContaining({ method: 'POST' }));
  });

  it('edits category labels on cards and protects defaults and categories in use', async () => {
    const categories = [...DEFAULT_CONCEPT_CATEGORIES, { id: 'custom', label: 'Custom', is_default: false }];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (!url.endsWith('/concept_categories')) return json([{ ...CONCEPT_ITEMS[0], category: 'custom', categoryLabel: 'Custom' }]);
      if (init?.method === 'PUT') return json({ ok: true, item: { ...JSON.parse(init.body as string), is_default: false } });
      return json(categories);
    }));
    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });
    fireEvent.click(screen.getByRole('button', { name: 'Kelola kategori' }));
    expect(screen.getByRole('button', { name: 'Hapus kategori Editorial Studio' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'Hapus kategori Custom' }).hasAttribute('disabled')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Edit kategori Custom' }));
    expect(screen.getByLabelText('ID kategori').hasAttribute('readonly')).toBe(true);
    fireEvent.change(screen.getByLabelText('Nama kategori'), { target: { value: 'Nama baru' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan kategori' }));
    await screen.findByText('Kategori berhasil diperbarui.');
    expect(screen.getAllByText('Nama baru').length).toBeGreaterThan(1);
    expect(screen.getByLabelText('Filter kategori').querySelector('option[value="custom"]')?.textContent).toBe('Nama baru');
  });

  it('deletes an unused category only after confirmation and resets its active filter', async () => {
    const categories = [...DEFAULT_CONCEPT_CATEGORIES, { id: 'unused', label: 'Unused', is_default: false }];
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
      if (!url.endsWith('/concept_categories')) return json([CONCEPT_ITEMS[0]]);
      return init?.method === 'DELETE' ? json({ ok: true }) : json(categories);
    });
    vi.stubGlobal('fetch', fetcher);
    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });
    fireEvent.change(screen.getByLabelText('Filter kategori'), { target: { value: 'unused' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kelola kategori' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hapus kategori Unused' }));
    expect(fetcher.mock.calls.filter(([, init]) => init?.method === 'DELETE')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Batal hapus kategori' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hapus kategori Unused' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ya, hapus kategori' }));
    await screen.findByText('Kategori berhasil dihapus.');
    expect((screen.getByLabelText('Filter kategori') as HTMLSelectElement).value).toBe('all');
    expect(screen.queryByRole('button', { name: 'Hapus kategori Unused' })).toBeNull();
  });

  it('keeps category input and list unchanged after save failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (!url.endsWith('/concept_categories')) return json([]);
      return init?.method === 'POST' ? json({ error: 'ID sudah digunakan.' }, 400) : json(DEFAULT_CONCEPT_CATEGORIES);
    }));
    render(<ConceptsManager />);
    await screen.findByText('Belum ada konsep. Tambahkan konsep pertama.');
    fireEvent.click(screen.getByRole('button', { name: 'Kelola kategori' }));
    fireEvent.change(screen.getByLabelText('ID kategori'), { target: { value: 'editorial' } });
    fireEvent.change(screen.getByLabelText('Nama kategori'), { target: { value: 'Duplikat' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan kategori' }));
    expect((await screen.findByRole('alert')).textContent).toContain('ID sudah digunakan.');
    expect((screen.getByLabelText('Nama kategori') as HTMLInputElement).value).toBe('Duplikat');
    expect(screen.getByText('Daftar kategori (4)')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Simpan kategori' }).hasAttribute('disabled')).toBe(false);
  });

  it.each(['network', 'http', 'invalid'])('offers retry without fixture fallback on %s load failure', async (failure) => {
    const fetcher = vi.fn();
    if (failure === 'network') fetcher.mockRejectedValueOnce(new Error('offline'));
    if (failure === 'http') fetcher.mockResolvedValueOnce(json({ error: 'Tidak dapat membaca katalog' }, 500));
    if (failure === 'invalid') fetcher.mockResolvedValueOnce(json({ items: [] }));
    fetcher.mockResolvedValueOnce(json([]));
    stubCatalog(fetcher);
    render(<ConceptsManager />);
    await screen.findByRole('alert');
    expect(screen.queryByRole('heading', { name: CONCEPT_ITEMS[0].title })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));
    await screen.findByText('Belum ada konsep. Tambahkan konsep pertama.');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it('loads authoritative concepts and filters by title and category', async () => {
    const fetcher = vi.fn().mockResolvedValue(json(CONCEPT_ITEMS));
    stubCatalog(fetcher);
    render(<ConceptsManager />);
    expect(screen.getByRole('status').textContent).toContain('Memuat');
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });
    expect(fetcher).toHaveBeenCalledWith('/api/admin/catalog/concepts', expect.objectContaining({ cache: 'no-store' }));
    fireEvent.change(screen.getByLabelText('Cari konsep'), { target: { value: CONCEPT_ITEMS[0].title.toUpperCase() } });
    expect(screen.queryByRole('heading', { name: CONCEPT_ITEMS[1].title })).toBeNull();
    fireEvent.change(screen.getByLabelText('Filter kategori'), { target: { value: 'outdoor' } });
    expect(screen.getByText('Tidak ada konsep yang cocok.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Cari konsep'), { target: { value: '' } });
    expect(screen.getByRole('heading', { name: CONCEPT_ITEMS.find((item) => item.category === 'outdoor')!.title })).toBeTruthy();
  });

  it('creates a new concept with crypto.randomUUID and reloads the catalog on success', async () => {
    let currentCatalog = [CONCEPT_ITEMS[0]];
    const fetcher = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        const body = JSON.parse(init.body as string);
        currentCatalog = [...currentCatalog, body];
        return json({ ok: true });
      }
      return json(currentCatalog);
    });
    stubCatalog(fetcher);

    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });

    fireEvent.click(screen.getByRole('button', { name: 'Tambah konsep' }));
    expect(screen.getByRole('heading', { name: 'Tambah Konsep Baru' })).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Judul konsep'), { target: { value: 'Neo Cyberpunk' } });
    fireEvent.change(screen.getByLabelText('Kategori'), { target: { value: 'creative' } });
    fireEvent.change(screen.getByLabelText('Tagline'), { target: { value: 'Visual futuristik neon' } });
    fireEvent.change(screen.getByLabelText('Deskripsi'), { target: { value: 'Konsep dengan pencahayaan neon kontras tinggi.' } });
    fireEvent.change(screen.getByLabelText('Rekomendasi set atau lokasi'), { target: { value: 'Studio Gelap & Koridor Gedung' } });
    fireEvent.change(screen.getByLabelText('Panduan wardrobe'), { target: { value: 'Jaket kulit, boots, aksen metalik' } });
    fireEvent.change(screen.getByLabelText('Badge teks'), { target: { value: 'Populer' } });

    // Palette fields
    fireEvent.change(screen.getByLabelText('Nama warna 1'), { target: { value: 'Neon Pink' } });
    fireEvent.change(screen.getByLabelText('Kode hex 1'), { target: { value: '#FD5392' } });

    // Photo fields (using input)
    fireEvent.change(screen.getByLabelText('URL foto 1'), { target: { value: 'https://images.unsplash.com/photo-cyber' } });
    fireEvent.change(screen.getByLabelText('Keterangan foto 1'), { target: { value: 'Potret Cyberpunk Utama' } });

    const submitBtn = screen.getByRole('button', { name: 'Simpan konsep' });
    fireEvent.click(submitBtn);

    await screen.findByRole('heading', { name: 'Neo Cyberpunk' });

    // Verify POST was called with full payload including uuid
    const postCall = fetcher.mock.calls.find((c) => c[1]?.method === 'POST');
    expect(postCall).toBeTruthy();
    const payload = JSON.parse(postCall![1].body as string);
    expect(payload.title).toBe('Neo Cyberpunk');
    expect(payload.category).toBe('creative');
    expect(payload.categoryLabel).toBe('Creative Pop');
    expect(payload.colorPalette).toEqual([{ hex: '#FD5392', name: 'Neon Pink' }]);
    expect(payload.photos).toEqual([{ url: 'https://images.unsplash.com/photo-cyber', caption: 'Potret Cyberpunk Utama' }]);
    expect(typeof payload.id).toBe('string');
    expect(payload.id.length).toBeGreaterThan(0);
  });

  it('updates an existing concept via PUT and reloads the catalog', async () => {
    let currentCatalog = [CONCEPT_ITEMS[0]];
    const fetcher = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (init?.method === 'PUT') {
        const body = JSON.parse(init.body as string);
        currentCatalog = currentCatalog.map((item) => (item.id === body.id ? body : item));
        return json({ ok: true });
      }
      return json(currentCatalog);
    });
    stubCatalog(fetcher);

    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });

    fireEvent.click(screen.getByRole('button', { name: `Edit ${CONCEPT_ITEMS[0].title}` }));
    expect(screen.getByRole('heading', { name: 'Edit Konsep' })).toBeTruthy();

    const titleInput = screen.getByLabelText('Judul konsep');
    expect((titleInput as HTMLInputElement).value).toBe(CONCEPT_ITEMS[0].title);

    fireEvent.change(titleInput, { target: { value: 'The High-School Editorial Revisi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan konsep' }));

    await screen.findByRole('heading', { name: 'The High-School Editorial Revisi' });

    const putCall = fetcher.mock.calls.find((c) => c[1]?.method === 'PUT');
    expect(putCall).toBeTruthy();
    const payload = JSON.parse(putCall![1].body as string);
    expect(payload.id).toBe(CONCEPT_ITEMS[0].id);
    expect(payload.title).toBe('The High-School Editorial Revisi');
  });

  it('deletes a concept with confirmation dialog and reloads catalog', async () => {
    let currentCatalog = [CONCEPT_ITEMS[0], CONCEPT_ITEMS[1]];
    const fetcher = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (init?.method === 'DELETE') {
        const body = JSON.parse(init.body as string);
        currentCatalog = currentCatalog.filter((item) => item.id !== body.id);
        return json({ ok: true });
      }
      return json(currentCatalog);
    });
    stubCatalog(fetcher);

    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[1].title });

    // Open delete confirmation
    fireEvent.click(screen.getByRole('button', { name: `Hapus ${CONCEPT_ITEMS[0].title}` }));
    const dialog = screen.getByRole('dialog', { name: 'Konfirmasi Hapus Konsep' });
    expect(dialog).toBeTruthy();
    expect(dialog.textContent).toContain(CONCEPT_ITEMS[0].title);

    // Cancel first
    fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
    expect(screen.queryByRole('dialog', { name: 'Konfirmasi Hapus Konsep' })).toBeNull();

    // Open again and confirm
    fireEvent.click(screen.getByRole('button', { name: `Hapus ${CONCEPT_ITEMS[0].title}` }));
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Hapus' }));

    // Concept 0 is removed, Concept 1 remains
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[1].title });
    expect(screen.queryByRole('heading', { name: CONCEPT_ITEMS[0].title })).toBeNull();

    const deleteCall = fetcher.mock.calls.find((c) => c[1]?.method === 'DELETE');
    expect(deleteCall).toBeTruthy();
    expect(JSON.parse(deleteCall![1].body as string)).toEqual({ id: CONCEPT_ITEMS[0].id });
  });

  it('shows error message if deletion fails', async () => {
    const fetcher = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (init?.method === 'DELETE') {
        return json({ ok: false, error: 'Database terkunci' }, 500);
      }
      return json([CONCEPT_ITEMS[0]]);
    });
    stubCatalog(fetcher);

    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });

    fireEvent.click(screen.getByRole('button', { name: `Hapus ${CONCEPT_ITEMS[0].title}` }));
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Hapus' }));

    await screen.findByRole('alert');
    expect(screen.getByRole('alert').textContent).toContain('Database terkunci');
  });

  it('validates required fields and dynamic palette/photo additions', async () => {
    const fetcher = vi.fn().mockResolvedValue(json([CONCEPT_ITEMS[0]]));
    stubCatalog(fetcher);

    render(<ConceptsManager />);
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[0].title });

    fireEvent.click(screen.getByRole('button', { name: 'Tambah konsep' }));

    // Add color palette
    expect(screen.getAllByLabelText(/Nama warna/)).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: '+ Tambah Warna' }));
    expect(screen.getAllByLabelText(/Nama warna/)).toHaveLength(2);

    // Remove color palette
    fireEvent.click(screen.getByRole('button', { name: 'Hapus warna 2' }));
    expect(screen.getAllByLabelText(/Nama warna/)).toHaveLength(1);

    // Add photo
    expect(screen.getAllByLabelText(/URL foto/)).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: '+ Tambah Foto' }));
    expect(screen.getAllByLabelText(/URL foto/)).toHaveLength(2);

    // Remove photo
    fireEvent.click(screen.getByRole('button', { name: 'Hapus foto 2' }));
    expect(screen.getAllByLabelText(/URL foto/)).toHaveLength(1);

    // Missing required fields validation error
    const form = screen.getByRole('dialog', { name: 'Tambah Konsep Baru' }).querySelector('form')!;
    fireEvent.submit(form);
    await screen.findByRole('alert');
    expect(screen.getByRole('alert').textContent).toContain('Harap lengkapi');
    // POST should NOT be called
    expect(fetcher.mock.calls.some((c) => c[1]?.method === 'POST')).toBe(false);
  });
});
