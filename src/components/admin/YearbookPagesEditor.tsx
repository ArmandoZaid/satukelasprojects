'use client';

import { useId, useState } from 'react';
import type { DemoYearbook, YearbookPage, YearbookPageKind, YearbookPageLayout } from '@/features/yearbooks/yearbook-data';
import { YearbookPageView } from '@/features/yearbooks/YearbookPageView';
import {
  addPage, duplicatePage, movePage, removePage, updatePage, parsePageItems,
  addPagePhoto, updatePagePhoto, removePagePhoto, movePagePhoto, isCoverPage,
  MAX_PAGE_PHOTOS, MAX_YEARBOOK_PAGES,
} from '@/features/yearbooks/page-editor';

const fieldClass = 'mt-1 min-h-11 w-full rounded-[3px] border-2 border-black bg-white p-2 text-sm font-medium text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';
const buttonClass = 'min-h-11 min-w-11 rounded-[3px] border-2 border-black bg-white px-3 py-2 text-xs font-black text-black shadow-[2px_2px_0px_#000] hover:bg-[#F8F6EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-50';

const layouts: { value: YearbookPageLayout; label: string }[] = [
  { value: 'cover', label: 'Sampul' }, { value: 'statement', label: 'Sambutan / cerita' },
  { value: 'contents', label: 'Daftar isi' }, { value: 'portrait-grid', label: 'Potret siswa' },
  { value: 'photo-grid', label: 'Galeri foto' }, { value: 'quote', label: 'Kutipan' },
  { value: 'credits', label: 'Kredit' },
];
const kinds: { value: YearbookPageKind; label: string }[] = [
  { value: 'front-cover', label: 'Sampul depan' }, { value: 'inside-cover', label: 'Dalam sampul' },
  { value: 'title', label: 'Judul' }, { value: 'contents', label: 'Daftar isi' },
  { value: 'class', label: 'Kelas' }, { value: 'gallery', label: 'Galeri' },
  { value: 'message', label: 'Pesan' }, { value: 'credits', label: 'Kredit' },
  { value: 'back-cover', label: 'Sampul belakang' },
];

export async function uploadYearbookAsset(yearbookId: string, file: File): Promise<string> {
  if (!yearbookId) throw new Error('Simpan draf buku terlebih dahulu sebelum mengunggah foto.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Gunakan foto JPEG, PNG, atau WebP.');
  if (file.size > 3 * 1024 * 1024) throw new Error('Ukuran foto maksimal 3 MiB.');
  const body = new FormData();
  body.append('file', file);
  const response = await fetch(`/api/admin/yearbooks/${encodeURIComponent(yearbookId)}/assets`, { method: 'POST', body });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || 'Gagal mengunggah foto. Periksa koneksi lalu coba lagi.');
  const prefix = `/api/yearbooks/${encodeURIComponent(yearbookId)}/assets/`;
  const filename = typeof data?.url === 'string' && data.url.startsWith(prefix) ? data.url.slice(prefix.length) : '';
  if (!/^[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(filename)) {
    throw new Error('URL foto tidak valid. Silakan unggah ulang.');
  }
  return data.url;
}

interface UploadProps {
  yearbookId?: string;
  label: string;
  disabled?: boolean;
  onUploaded: (url: string) => void;
  onBusyChange?: (busy: boolean) => void;
}

export function YearbookAssetUpload({ yearbookId, label, disabled, onUploaded, onBusyChange }: UploadProps) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  if (!yearbookId) return <p className="border-2 border-black bg-white p-3 text-xs font-semibold">Simpan draf buku terlebih dahulu, lalu buka kembali untuk mengunggah foto.</p>;

  return (
    <div aria-busy={busy} className="space-y-2">
      <label htmlFor={inputId} className="block text-xs font-black">{label}</label>
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled || busy}
        aria-describedby={`${inputId}-help ${inputId}-status`}
        className={`${fieldClass} file:mr-3 file:min-h-11 file:border-2 file:border-black file:bg-[#FD5392] file:px-3 file:font-bold`}
        onChange={async (event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (!file) return;
          setError('');
          setStatus('');
          setBusy(true);
          onBusyChange?.(true);
          try {
            const url = await uploadYearbookAsset(yearbookId, file);
            onUploaded(url);
            setStatus('Foto diunggah. Simpan perubahan buku untuk menggunakannya.');
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Gagal mengunggah foto. Coba lagi.');
          } finally {
            setBusy(false);
            onBusyChange?.(false);
          }
        }}
      />
      <p id={`${inputId}-help`} className="text-xs font-medium">JPEG, PNG, atau WebP. Maksimal 3 MiB per foto. Akses foto mengikuti izin buku.</p>
      <p id={`${inputId}-status`} role="status" className="text-xs font-bold">{busy ? 'Mengunggah foto…' : status}</p>
      {error && <p role="alert" className="border-2 border-black bg-[#F8F6EF] p-3 text-xs font-bold">{error}</p>}
    </div>
  );
}

interface EditorProps {
  yearbookId?: string;
  pages: YearbookPage[];
  yearbook: DemoYearbook;
  onChange: (pages: YearbookPage[]) => void;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
}

export function YearbookPagesEditor({ yearbookId, pages, yearbook, onChange, disabled, onBusyChange }: EditorProps) {
  const [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const id = useId();
  const index = Math.min(selected, Math.max(0, pages.length - 1));
  const page = pages[index];
  const locked = disabled || busy;
  const cover = page && isCoverPage(page);
  const selectPage = (nextIndex: number) => {
    setSelected(nextIndex);
    setRevision((value) => value + 1);
  };
  const patch = (changes: Partial<Omit<YearbookPage, 'number'>>) => onChange(updatePage(pages, index, changes));
  const photoChange = (nextPage: YearbookPage) => patch({ photos: nextPage.photos });
  const uploadBusy = (value: boolean) => {
    setBusy(value);
    onBusyChange?.(value);
  };

  return (
    <section className="space-y-5" aria-label="Editor halaman buku">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-black">Susunan halaman ({pages.length}/{MAX_YEARBOOK_PAGES})</p>
        <button type="button" className={`${buttonClass} bg-[#FD5392]`} disabled={locked || pages.length >= MAX_YEARBOOK_PAGES} onClick={() => {
          const next = addPage(pages);
          onChange(next);
          selectPage(pages.length === 0 ? 0 : next.length - (next.at(-1)?.kind === 'back-cover' ? 2 : 1));
        }}>{pages.length ? 'Tambah halaman' : 'Buat sampul depan & belakang'}</button>
      </div>
      <p className="text-xs font-semibold">Sampul wajib tetap di awal dan akhir buku. Perubahan halaman dan foto disimpan melalui tombol Simpan Perubahan.</p>
      {!yearbookId && <p className="border-2 border-black bg-white p-3 text-xs font-semibold">Simpan draf buku terlebih dahulu agar foto dapat diunggah.</p>}
      {page ? (
        <>
          <label className="block text-xs font-black" htmlFor={`${id}-page`}>Halaman yang disunting</label>
          <select id={`${id}-page`} className={fieldClass} value={index} disabled={locked} onChange={(event) => selectPage(Number(event.target.value))}>
            {pages.map((item, i) => <option key={i} value={i}>{i + 1}. {item.title || 'Tanpa judul'}</option>)}
          </select>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-label="Naikkan halaman" className={buttonClass} disabled={locked || cover || index === 0 || isCoverPage(pages[index - 1])} onClick={() => { onChange(movePage(pages, index, -1)); selectPage(index - 1); }}>Naikkan halaman</button>
            <button type="button" aria-label="Turunkan halaman" className={buttonClass} disabled={locked || cover || index === pages.length - 1 || isCoverPage(pages[index + 1])} onClick={() => { onChange(movePage(pages, index, 1)); selectPage(index + 1); }}>Turunkan halaman</button>
            <button type="button" className={buttonClass} disabled={locked || cover || pages.length >= MAX_YEARBOOK_PAGES} onClick={() => { onChange(duplicatePage(pages, index)); selectPage(index + 1); }}>Duplikat halaman</button>
            <button type="button" aria-label="Hapus halaman" disabled={locked || cover} className={buttonClass} onClick={() => {
              if (window.confirm(`Hapus halaman “${page.title}”? Perubahan baru permanen setelah buku disimpan.`)) {
                onChange(removePage(pages, index));
                selectPage(Math.max(0, index - 1));
              }
            }}>Hapus halaman</button>
          </div>
          <fieldset disabled={locked} className="min-w-0 space-y-4" key={revision}>
            <legend className="sr-only">Isi halaman {index + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-black">Layout halaman
                <select className={fieldClass} value={page.layout} disabled={cover} onChange={(event) => patch({ layout: event.target.value as YearbookPageLayout })}>
                  {layouts.filter((layout) => cover ? layout.value === 'cover' : layout.value !== 'cover').map((layout) => <option key={layout.value} value={layout.value}>{layout.label}</option>)}
                </select>
              </label>
              <label className="text-xs font-black">Jenis halaman
                <select className={fieldClass} value={page.kind} disabled={cover} onChange={(event) => patch({ kind: event.target.value as YearbookPageKind })}>
                  {kinds.filter((kind) => cover ? kind.value === page.kind : !['front-cover', 'back-cover'].includes(kind.value)).map((kind) => <option key={kind.value} value={kind.value}>{kind.label}</option>)}
                </select>
              </label>
            </div>
            <label className="block text-xs font-black">Judul halaman
              <input className={fieldClass} value={page.title} required maxLength={300} onChange={(event) => patch({ title: event.target.value })} />
            </label>
            <label className="block text-xs font-black">Label atas
              <input className={fieldClass} value={page.kicker} maxLength={300} onChange={(event) => patch({ kicker: event.target.value })} />
            </label>
            <label className="block text-xs font-black">Isi halaman
              <textarea rows={4} className={fieldClass} value={page.body || ''} maxLength={10000} onChange={(event) => patch({ body: event.target.value })} />
            </label>
            <label className="block text-xs font-black">Kutipan
              <textarea rows={2} className={fieldClass} value={page.quote || ''} maxLength={2000} onChange={(event) => patch({ quote: event.target.value })} />
            </label>
            <label className="block text-xs font-black">Daftar isi / nama (satu per baris)
              <textarea rows={4} className={fieldClass} defaultValue={page.items?.join('\n') || ''} aria-describedby={`${id}-items-help`} onChange={(event) => patch({ items: parsePageItems(event.target.value) })} />
            </label>
            <p id={`${id}-items-help`} className="text-xs font-medium">Maksimal 100 baris, masing-masing 1.000 karakter.</p>
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-xs font-black">Warna halaman
                <input type="color" className={`${fieldClass} w-24`} value={page.accent || yearbook.paper} onChange={(event) => patch({ accent: event.target.value })} />
              </label>
              <button type="button" className={buttonClass} onClick={() => patch({ accent: undefined })}>Ikuti warna kertas buku</button>
            </div>
            <div className="space-y-4 border-t-2 border-black pt-4">
              <h3 className="text-sm font-black">Foto halaman ({page.photos?.length || 0}/{MAX_PAGE_PHOTOS})</h3>
              <p className="text-xs font-medium">Foto tampil pada galeri, potret, dan sampul. Layout sampul memakai foto pertama. Layout teks tetap menyimpan foto tanpa menampilkannya.</p>
              {page.photos?.map((photo, photoIndex) => (
                <div key={`${photo.src}-${photoIndex}`} className="space-y-3 border-2 border-black bg-white p-3">
                  {/* Private cookie-bound images must bypass the Next.js optimizer. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt={photo.alt} className="max-h-48 w-full border-2 border-black object-contain" />
                  <label className="block text-xs font-black">Teks alternatif foto {photoIndex + 1}
                    <input className={fieldClass} value={photo.alt} required maxLength={500} onChange={(event) => photoChange(updatePagePhoto(page, photoIndex, { alt: event.target.value }))} />
                  </label>
                  <label className="block text-xs font-black">Keterangan foto {photoIndex + 1}
                    <input className={fieldClass} value={photo.caption || ''} maxLength={1000} onChange={(event) => photoChange(updatePagePhoto(page, photoIndex, { caption: event.target.value }))} />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={buttonClass} aria-label={`Naikkan foto ${photoIndex + 1}`} disabled={photoIndex === 0} onClick={() => photoChange(movePagePhoto(page, photoIndex, -1))}>Naikkan foto {photoIndex + 1}</button>
                    <button type="button" className={buttonClass} aria-label={`Turunkan foto ${photoIndex + 1}`} disabled={photoIndex === (page.photos?.length || 0) - 1} onClick={() => photoChange(movePagePhoto(page, photoIndex, 1))}>Turunkan foto {photoIndex + 1}</button>
                    <button type="button" className={buttonClass} aria-label={`Hapus foto ${photoIndex + 1}`} onClick={() => photoChange(removePagePhoto(page, photoIndex))}>Hapus foto {photoIndex + 1}</button>
                  </div>
                </div>
              ))}
              {!page.photos?.length && <p className="text-xs font-medium">Belum ada foto pada halaman ini.</p>}
              <YearbookAssetUpload yearbookId={yearbookId} label="Tambah foto halaman" disabled={(page.photos?.length || 0) >= MAX_PAGE_PHOTOS} onBusyChange={uploadBusy} onUploaded={(url) => photoChange(addPagePhoto(page, { src: url, alt: '' }))} />
              <p className="text-xs font-medium">Teks alternatif wajib diisi. Jelaskan isi setiap foto agar dapat dipahami pembaca layar.</p>
            </div>
          </fieldset>
          <div className="space-y-3 border-t-2 border-black pt-4" role="region" aria-label={`Pratinjau halaman ${index + 1}`}>
            <h3 className="text-sm font-black">Pratinjau halaman {index + 1}</h3>
            <div className="mx-auto aspect-[3/4] w-full max-w-[32rem] overflow-hidden border-2 border-black shadow-[4px_4px_0px_#000]">
              <YearbookPageView page={page} yearbook={{ ...yearbook, pages }} />
            </div>
          </div>
        </>
      ) : <p className="border-2 border-black bg-white p-4 text-sm font-medium">Belum ada halaman. Buat sampul depan dan belakang, lalu tambahkan halaman isi.</p>}
    </section>
  );
}
