'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminImageInput } from './AdminImageInput';
import { useAdminFeedback } from './AdminFeedback';
import type { PartnerItem } from '@/types';
import { parsePartners, safePartnerUrl, validPartnerInput } from '@/lib/partners';

const endpoint = '/api/admin/catalog/partners';
const control =
  'min-h-11 border-2 border-black px-4 py-2 font-bold rounded-[3px] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black disabled:opacity-50 disabled:cursor-not-allowed';

async function readPartners(): Promise<PartnerItem[]> {
  const result = await fetch(endpoint, { cache: 'no-store' });
  const data = await result.json();
  if (!result.ok) throw new Error(data?.error || 'Gagal memuat mitra. Periksa koneksi atau masuk kembali.');
  if (!validPartnerInput(data)) throw new Error('Gagal memuat mitra: respons server tidak valid.');
  return parsePartners(data);
}

function validatePartnerDraft(draft: PartnerItem): string | null {
  const name = draft.name.trim();
  if (!name) return 'Nama mitra wajib diisi.';
  if (name.length > 160) return 'Nama mitra maksimal 160 karakter.';
  if (draft.description.length > 240) return 'Deskripsi maksimal 240 karakter.';
  if (draft.website_url.trim() && !safePartnerUrl(draft.website_url)) {
    return 'URL website harus berupa alamat HTTP atau HTTPS yang valid.';
  }
  if (draft.logo_url.trim() && !safePartnerUrl(draft.logo_url, true)) {
    return 'URL logo harus berupa alamat HTTP/HTTPS atau path upload yang valid.';
  }
  return null;
}

export function PartnersManager() {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState<PartnerItem | null>(null);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const locked = useRef(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (!busy && !draft && restoreFocus.current) {
      addButton.current?.focus();
      restoreFocus.current = false;
    }
  }, [busy, draft]);

  const focusName = useCallback((input: HTMLInputElement | null) => input?.focus(), []);
  const feedback = useAdminFeedback();

  useEffect(() => {
    let active = true;
    readPartners()
      .then((data) => {
        if (active) setPartners(data);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Gagal memuat mitra. Periksa koneksi lalu coba lagi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [revision]);

  const isEditing = Boolean(draft && partners.some((item) => item.id === draft.id));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || locked.current || loading || loadError) return;

    setFormError('');
    const validationError = validatePartnerDraft(draft);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    locked.current = true;
    setBusy(true);
    try {
      const item: PartnerItem = {
        ...draft,
        name: draft.name.trim(),
        description: draft.description.trim(),
        website_url: draft.website_url.trim(),
        logo_url: draft.logo_url.trim(),
      };
      const method = isEditing ? 'PUT' : 'POST';
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.ok) {
        const message = data?.error || (isEditing ? 'Gagal memperbarui mitra.' : 'Gagal menambahkan mitra.');
        setFormError(message);
        feedback.error({ title: message });
        return;
      }

      setPartners(await readPartners());
      restoreFocus.current = true;
      setDraft(null);
      feedback.success({ title: isEditing ? 'Mitra berhasil diperbarui' : 'Mitra berhasil ditambahkan' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan sistem.';
      setFormError(message);
      feedback.error({ title: message });
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function deletePartner(id: string) {
    if (locked.current || busy || loading || loadError) return;
    locked.current = true;
    setBusy(true);
    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.ok) {
        const message = data?.error || 'Gagal menghapus mitra.';
        feedback.error({ title: message });
        return;
      }

      setPartners(await readPartners());
      setDeletingId(null);
      feedback.success({ title: 'Mitra berhasil dihapus' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan sistem.';
      feedback.error({ title: message });
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const filtered = partners.filter((item) =>
    `${item.name} ${item.description} ${item.website_url}`.toLocaleLowerCase('id').includes(query.trim().toLocaleLowerCase('id'))
  );

  return (
    <div className="space-y-6 pb-16 text-black">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-black pb-6">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">Mitra</h1>
          <p className="mt-2 max-w-2xl text-sm font-medium">Kelola mitra yang tampil di Beranda dan Tentang Kami.</p>
        </div>
        <button
          ref={addButton}
          type="button"
          onClick={() => {
            setDraft({ id: crypto.randomUUID(), name: '', description: '', logo_url: '', website_url: '' });
            setFormError('');
          }}
          disabled={loading || busy || Boolean(loadError)}
          className={`${control} bg-[#FD5392] shadow-[3px_3px_0_0_#000]`}
        >
          Tambah mitra
        </button>
      </header>

      {draft && (
        <form
          aria-label={isEditing ? 'Edit mitra' : 'Tambah mitra'}
          onSubmit={save}
          className="space-y-4 border-2 border-black bg-white p-5 shadow-[4px_4px_0_0_#000]"
        >
          <h2 className="text-xl font-black">{isEditing ? 'Edit mitra' : 'Tambah mitra'}</h2>

          {formError && (
            <div role="alert" className="border-2 border-black bg-[#FFEFEF] p-3 text-sm font-bold text-[#D0021B] shadow-[2px_2px_0_0_#000]">
              {formError}
            </div>
          )}

          <fieldset disabled={busy} className="space-y-4">
            <div>
              <label htmlFor="partner-name" className="mb-2 block font-bold">
                Nama mitra
              </label>
              <input
                ref={focusName}
                id="partner-name"
                required
                maxLength={160}
                value={draft.name}
                onChange={(event) => {
                  setDraft({ ...draft, name: event.target.value });
                  setFormError('');
                }}
                className={`${control} w-full bg-white`}
              />
            </div>
            <div>
              <label htmlFor="partner-description" className="mb-2 block font-bold">
                Deskripsi
              </label>
              <textarea
                id="partner-description"
                maxLength={240}
                value={draft.description}
                onChange={(event) => {
                  setDraft({ ...draft, description: event.target.value });
                  setFormError('');
                }}
                className={`${control} w-full bg-white`}
              />
            </div>
            <div>
              <label htmlFor="partner-website" className="mb-2 block font-bold">
                Website mitra
              </label>
              <input
                id="partner-website"
                type="url"
                placeholder="https://example.com"
                value={draft.website_url}
                onChange={(event) => {
                  setDraft({ ...draft, website_url: event.target.value });
                  setFormError('');
                }}
                className={`${control} w-full bg-white`}
              />
            </div>
            <div>
              <label htmlFor="partner-logo" className="mb-2 block font-bold">
                Logo mitra
              </label>
              <AdminImageInput
                id="partner-logo"
                label="Logo mitra"
                value={draft.logo_url}
                onChange={(url) => {
                  setDraft({ ...draft, logo_url: url });
                  setFormError('');
                }}
                disabled={busy}
                aspectRatio="square"
              />
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setDraft(null);
                setFormError('');
                addButton.current?.focus();
              }}
              className={`${control} bg-white`}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busy || loading || Boolean(loadError)}
              className={`${control} bg-[#FD5392] shadow-[3px_3px_0_0_#000]`}
            >
              {busy ? 'Menyimpan...' : isEditing ? 'Simpan perubahan' : 'Simpan mitra'}
            </button>
          </div>
        </form>
      )}

      <div>
        <label htmlFor="partner-search" className="mb-2 block font-bold">
          Cari mitra
        </label>
        <input
          id="partner-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={`${control} w-full bg-white`}
        />
      </div>

      {loadError && (
        <div className="space-y-3 border-2 border-black bg-white p-4 shadow-[3px_3px_0_0_#000]">
          <p role="alert">{loadError} Muat ulang data sebelum melakukan perubahan.</p>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              setLoadError('');
              setRevision((value) => value + 1);
            }}
            className={`${control} bg-white`}
          >
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <p role="status">Memuat mitra...</p>
      ) : loadError ? null : filtered.length === 0 ? (
        <p>{query ? 'Tidak ada mitra yang cocok.' : 'Belum ada mitra. Tambahkan mitra pertama.'}</p>
      ) : (
        <ul aria-label="Daftar mitra" className="space-y-4">
          {filtered.map((item) => (
            <li key={item.id} className="space-y-4 border-2 border-black bg-white p-5 shadow-[3px_3px_0_0_#000]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap items-start gap-4">
                  {item.logo_url && (
                    // CMS logos can be uploaded or hosted on external domains.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.logo_url}
                      alt={`Logo ${item.name}`}
                      width={64}
                      height={64}
                      className="size-16 shrink-0 border-2 border-black object-contain"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-2 break-words">
                    <h2 className="text-lg font-black">{item.name}</h2>
                    {item.description && <p className="text-sm">{item.description}</p>}
                    {item.website_url && (
                      <a
                        href={item.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-sm font-bold underline focus-visible:outline-4"
                      >
                        {item.website_url}
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy || Boolean(draft)}
                    onClick={() => {
                      setDraft({ ...item });
                      setFormError('');
                    }}
                    aria-label={`Edit ${item.name}`}
                    className={`${control} bg-white`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy || Boolean(draft)}
                    onClick={() => setDeletingId(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className={`${control} bg-white text-[#D0021B]`}
                  >
                    Hapus
                  </button>
                </div>
              </div>

              {deletingId === item.id && (
                <div
                  role="region"
                  aria-label={`Konfirmasi hapus ${item.name}`}
                  className="space-y-3 border-2 border-black bg-[#FFEFEF] p-4 shadow-[2px_2px_0_0_#000]"
                >
                  <p className="font-bold">Apakah Anda yakin ingin menghapus mitra {item.name}?</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeletingId(null)}
                      className={`${control} bg-white`}
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deletePartner(item.id)}
                      className={`${control} bg-[#F86F64] text-black shadow-[2px_2px_0_0_#000]`}
                    >
                      {busy ? 'Menghapus...' : 'Ya, hapus'}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
