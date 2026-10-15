import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { YearbookAssetUpload, YearbookPagesEditor, uploadYearbookAsset } from './YearbookPagesEditor';
import { DEMO_YEARBOOKS, type YearbookPage } from '@/features/yearbooks/yearbook-data';

const photo = { src: '/api/yearbooks/book-1/assets/11111111-1111-4111-8111-111111111111.jpg', alt: 'Kelas XII', caption: 'Hari terakhir' };
const page: YearbookPage = { number: 0, kind: 'gallery', layout: 'photo-grid', title: 'Kenangan', kicker: 'Angkatan', photos: [photo] };
const book = { ...DEMO_YEARBOOKS[0], id: 'book-1', pages: [page] };

afterEach(() => vi.unstubAllGlobals());

describe('yearbook page editor controls', () => {
  it('renders editable page content, photo controls and the actual reader preview', () => {
    const markup = renderToStaticMarkup(<YearbookPagesEditor yearbookId="book-1" pages={[page]} yearbook={book} onChange={() => {}} />);
    for (const label of ['Layout halaman', 'Jenis halaman', 'Judul halaman', 'Label atas', 'Isi halaman', 'Kutipan', 'Daftar isi / nama (satu per baris)', 'Warna halaman', 'Teks alternatif foto 1', 'Keterangan foto 1']) {
      expect(markup).toContain(label);
    }
    for (const action of ['Tambah halaman', 'Duplikat halaman', 'Hapus halaman', 'Naikkan halaman', 'Turunkan halaman', 'Hapus foto 1', 'Naikkan foto 1', 'Turunkan foto 1']) {
      expect(markup).toContain(action);
    }
    expect(markup).toContain('Pratinjau halaman 1');
    expect(markup).toContain('aria-label="Angkatan: Kenangan"');
    expect(markup).toContain(`src="${photo.src}"`);
    expect(markup).not.toContain('type="url"');
    expect(markup).not.toContain('/api/admin/upload');
  });

  it('matches server field limits and never offers a cover layout for interior pages', () => {
    const markup = renderToStaticMarkup(<YearbookPagesEditor yearbookId="book-1" pages={[page]} yearbook={book} onChange={() => {}} />);
    const layoutOptions = markup.match(/<select[^>]*>[\s\S]*?<\/select>/g)?.find((select) => select.includes('value="photo-grid"') && select.includes('value="statement"'));
    expect(layoutOptions).not.toContain('value="cover"');
    expect(markup).toMatch(/<input[^>]*value="Kenangan"[^>]*maxLength="300"|<input[^>]*maxLength="300"[^>]*value="Kenangan"/);
    expect(markup).toMatch(/<input[^>]*value="Angkatan"[^>]*maxLength="300"|<input[^>]*maxLength="300"[^>]*value="Angkatan"/);
    expect(markup).toMatch(/<input[^>]*value="Kelas XII"[^>]*required=""|<input[^>]*required=""[^>]*value="Kelas XII"/);
    expect(markup).not.toContain('boleh kosong');
    expect(markup).toContain('Maksimal 100 baris, masing-masing 1.000 karakter.');
  });

  it('explains draft-first uploads for new books and renders the empty editor', () => {
    const markup = renderToStaticMarkup(<YearbookPagesEditor pages={[]} yearbook={{ ...book, pages: [] }} onChange={() => {}} />);
    expect(markup).toContain('Simpan draf buku terlebih dahulu');
    expect(markup).toContain('Buat sampul depan &amp; belakang');
    expect(markup).not.toContain('type="file"');
  });

  it('locks required front/back covers in place while keeping their content editable', () => {
    const cover = { ...page, kind: 'front-cover' as const, layout: 'cover' as const };
    const markup = renderToStaticMarkup(<YearbookPagesEditor yearbookId="book-1" pages={[cover]} yearbook={{ ...book, pages: [cover] }} onChange={() => {}} />);
    expect(markup).toContain('Sampul wajib tetap di awal dan akhir buku.');
    expect(markup).toMatch(/aria-label="Hapus halaman" disabled=""/);
    expect(markup).toContain('value="Kenangan"');
  });

  it('offers only supported file uploads and shows a save-first message without a book id', () => {
    const saved = renderToStaticMarkup(<YearbookAssetUpload yearbookId="book-1" label="Unggah sampul" onUploaded={() => {}} />);
    expect(saved).toContain('type="file"');
    expect(saved).toContain('accept="image/jpeg,image/png,image/webp"');
    expect(saved).toContain('3 MiB');
    const unsaved = renderToStaticMarkup(<YearbookAssetUpload label="Unggah sampul" onUploaded={() => {}} />);
    expect(unsaved).not.toContain('type="file"');
    expect(unsaved).toContain('Simpan draf buku terlebih dahulu');
  });
});

describe('private book asset upload client', () => {
  it('posts multipart file to the book-specific endpoint and returns the canonical URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ url: photo.src }), { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    const file = new File(['jpeg'], 'kelas.jpg', { type: 'image/jpeg' });
    expect(await uploadYearbookAsset('book-1', file)).toBe(photo.src);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/admin/yearbooks/book-1/assets');
    expect(init.method).toBe('POST');
    expect(init.body).toBeInstanceOf(FormData);
    expect(init.body.get('file')).toBe(file);
    expect(init.headers).toBeUndefined();
  });

  it('rejects missing book id, unsupported format and files over 3 MiB before networking', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(uploadYearbookAsset('', new File(['x'], 'photo.jpg', { type: 'image/jpeg' }))).rejects.toThrow('Simpan draf');
    await expect(uploadYearbookAsset('book-1', new File(['x'], 'photo.svg', { type: 'image/svg+xml' }))).rejects.toThrow('JPEG, PNG, atau WebP');
    await expect(uploadYearbookAsset('book-1', new File([new Uint8Array(3 * 1024 * 1024 + 1)], 'photo.png', { type: 'image/png' }))).rejects.toThrow('3 MiB');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('surfaces server failures and rejects external or other-book URLs', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ error: 'Sesi berakhir' }), { status: 401 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: 'https://example.com/photo.jpg' }), { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: '/api/yearbooks/another-book/assets/11111111-1111-4111-8111-111111111111.jpg' }), { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    const file = new File(['jpeg'], 'kelas.jpg', { type: 'image/jpeg' });
    await expect(uploadYearbookAsset('book-1', file)).rejects.toThrow('Sesi berakhir');
    await expect(uploadYearbookAsset('book-1', file)).rejects.toThrow('URL foto tidak valid');
    await expect(uploadYearbookAsset('book-1', file)).rejects.toThrow('URL foto tidak valid');
  });
});
