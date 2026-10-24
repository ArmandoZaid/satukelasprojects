'use client';

import { useState } from 'react';
import type { ConceptCategory, ConceptItem } from '@/components/home/impact-concept-data';

export const conceptCategoryEndpoint = '/api/admin/catalog/concept_categories';
const field = 'mt-1 min-h-11 w-full border-2 border-black bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2';
const button = 'min-h-11 border-2 border-black px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';
const blank = { id: '', label: '', description: '' };

interface Props {
  categories: ConceptCategory[];
  concepts: ConceptItem[];
  onChange: (categories: ConceptCategory[]) => void;
}

export function ConceptCategoryManager({ categories, concepts, onChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(blank);
  const [pendingDelete, setPendingDelete] = useState<ConceptCategory | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const reset = () => { setEditing(false); setForm(blank); setError(''); };

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const payload = { id: form.id.trim(), label: form.label.trim(), description: form.description.trim() };
    if (!payload.id || !/^[a-z0-9_-]+$/.test(payload.id) || payload.id === 'all' || !payload.label) {
      setError('Isi nama dan ID kategori. ID memakai huruf kecil, angka, tanda hubung, atau garis bawah; bukan "all".');
      return;
    }
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(conceptCategoryEndpoint, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.ok || !data.item) throw new Error(data.error || 'Gagal menyimpan kategori.');
      onChange(editing ? categories.map((category) => category.id === payload.id ? data.item : category) : [...categories, data.item]);
      setMessage(editing ? 'Kategori berhasil diperbarui.' : 'Kategori berhasil ditambahkan.');
      reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal menyimpan kategori. Coba lagi.');
    } finally { setBusy(false); }
  }

  async function remove() {
    if (!pendingDelete || busy) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(conceptCategoryEndpoint, {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: pendingDelete.id }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'Gagal menghapus kategori.');
      onChange(categories.filter((category) => category.id !== pendingDelete.id));
      if (form.id === pendingDelete.id) reset();
      setPendingDelete(null); setMessage('Kategori berhasil dihapus.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal menghapus kategori. Coba lagi.');
    } finally { setBusy(false); }
  }

  return (
    <section id="concept-category-manager" aria-labelledby="category-manager-title" className="border-2 border-black bg-white p-5 shadow-[4px_4px_0_#000]">
      <h2 id="category-manager-title" className="text-xl font-black">Kategori katalog konsep</h2>
      <p className="mt-1 text-sm text-neutral-700">Kategori baru langsung tersedia pada form dan filter konsep. Pindahkan konsep ke kategori lain sebelum menghapus kategorinya.</p>
      {error && <p role="alert" className="mt-4 border-2 border-black bg-[#F86F64] p-3 text-sm font-bold">{error}</p>}
      {message && <p role="status" className="mt-4 border-2 border-black bg-[#F6BF75] p-3 text-sm font-bold">{message}</p>}
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <form onSubmit={save} className="min-w-0 space-y-4">
          <h3 className="font-black">{editing ? 'Edit kategori' : 'Tambah kategori'}</h3>
          <fieldset disabled={busy || Boolean(pendingDelete)} className="space-y-4 disabled:opacity-60">
            <label className="block text-sm font-bold">ID kategori
              <input value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} required maxLength={80} pattern="[a-z0-9_-]+" readOnly={editing} aria-describedby="category-id-help" className={`${field} read-only:bg-neutral-100`} />
            </label>
            <p id="category-id-help" className="text-xs text-neutral-600">Contoh: streetwear. ID harus unik, bukan “all”, dan tidak dapat diubah setelah dibuat.</p>
            <label className="block text-sm font-bold">Nama kategori
              <input value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} required maxLength={80} className={field} />
            </label>
            <label className="block text-sm font-bold">Deskripsi kategori
              <textarea aria-label="Deskripsi kategori" aria-describedby="category-description-help" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={500} rows={3} className={field} />
              <span id="category-description-help" className="mt-1 block text-xs font-normal text-neutral-600">Opsional, maksimal 500 karakter.</span>
            </label>
            <div className="flex flex-wrap gap-3">
              <button type="submit" className={`${button} bg-[#FD5392] shadow-[3px_3px_0_#000]`}>{busy ? 'Menyimpan...' : 'Simpan kategori'}</button>
              {editing && <button type="button" onClick={reset} className={`${button} bg-white`}>Batal edit</button>}
            </div>
          </fieldset>
        </form>
        <div className="min-w-0 space-y-3">
          <h3 className="font-black">Daftar kategori ({categories.length})</h3>
          {categories.length === 0 && <p className="text-sm">Belum ada kategori. Tambahkan kategori pertama.</p>}
          <ul className="divide-y-2 divide-black border-2 border-black">
            {categories.map((category) => {
              const count = concepts.filter((concept) => concept.category === category.id).length;
              const reason = category.is_default ? 'Kategori bawaan tidak dapat dihapus.' : count > 0 ? 'Masih digunakan. Pindahkan konsep terlebih dahulu.' : '';
              return (
                <li key={category.id} className="space-y-2 p-3">
                  <p className="break-words font-bold">{category.label}</p>
                  <p className="break-all text-xs text-neutral-600">{category.id} · {count} konsep{category.is_default ? ' · Bawaan' : ''}</p>
                  {category.description && <p className="break-words text-sm text-neutral-700">{category.description}</p>}
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy || Boolean(pendingDelete)} aria-label={`Edit kategori ${category.label}`} className={`${button} bg-white`} onClick={() => {
                      setEditing(true); setForm({ id: category.id, label: category.label, description: category.description || '' }); setError(''); setMessage('');
                      document.getElementById('concept-category-manager')?.querySelector<HTMLInputElement>('input:not([readonly])')?.focus();
                    }}>Edit</button>
                    <button type="button" disabled={busy || Boolean(pendingDelete) || Boolean(reason)} aria-label={`Hapus kategori ${category.label}`} aria-describedby={reason ? `category-protection-${category.id}` : undefined} className={`${button} bg-[#F86F64]`} onClick={() => { setPendingDelete(category); setError(''); setMessage(''); }}>Hapus</button>
                  </div>
                  {reason && <p id={`category-protection-${category.id}`} className="text-xs text-neutral-600">{reason}</p>}
                </li>
              );
            })}
          </ul>
          {pendingDelete && (
            <div role="group" aria-label="Konfirmasi hapus kategori" className="border-2 border-black bg-[#F6BF75] p-4">
              <p className="break-words text-sm">Hapus kategori <strong>{pendingDelete.label}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" disabled={busy} className={`${button} bg-white`} onClick={() => { setPendingDelete(null); setError(''); }}>Batal hapus kategori</button>
                <button type="button" disabled={busy} className={`${button} bg-[#F86F64]`} onClick={() => void remove()}>{busy ? 'Menghapus...' : 'Ya, hapus kategori'}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
