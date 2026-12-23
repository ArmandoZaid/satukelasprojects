'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, ExternalLink, Globe, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import { getAdminPageSeo, saveAdminPageSeo } from '@/lib/admin-page-seo-client';
import {
  createEmptySeoFields,
  hasCustomPageSeo,
  INITIAL_PAGE_SEO,
  PRODUCTION_CANONICAL_ORIGIN,
  STATIC_SEO_PAGES,
  validatePageSeoPayload,
} from '@/lib/page-seo';
import type { PageSeoMap, SeoFields, StaticSeoPageKey } from '@/types';

type SaveStatus =
  | { type: 'idle' }
  | { type: 'success'; message: string }
  | { type: 'warning'; message: string }
  | { type: 'error'; message: string };

export default function AdminSeoPage() {
  const [pageSeo, setPageSeo] = useState<PageSeoMap>(INITIAL_PAGE_SEO);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveStatus>({ type: 'idle' });
  const { success, error, info } = useAdminFeedback();
  // State `saving` baru terbaca setelah render; ref menahan submit ganda di tick yang sama.
  const savingRef = useRef(false);
  const locked = saving || Boolean(loadError);

  useEffect(() => {
    let mounted = true;
    getAdminPageSeo()
      .then((data) => {
        if (mounted) {
          setPageSeo(data);
          setLoadError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          const message = err instanceof Error ? err.message : 'Gagal memuat pengaturan SEO halaman.';
          setLoadError(message);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const updatePageFields = (key: StaticSeoPageKey, nextFields: SeoFields) => {
    setPageSeo((prev) => ({ ...prev, [key]: nextFields }));
    if (status.type !== 'idle') setStatus({ type: 'idle' });
  };

  const resetPageToDefault = (key: StaticSeoPageKey) => {
    setPageSeo((prev) => ({ ...prev, [key]: createEmptySeoFields() }));
    setStatus({ type: 'idle' });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    // Tanpa data tersimpan, form ini kosong; menyimpannya akan menghapus SEO yang ada.
    if (loadError || savingRef.current) return;
    setStatus({ type: 'idle' });

    // Host gambar OG hanya bisa diperiksa server (domain R2 tidak tersedia di browser).
    const validation = validatePageSeoPayload(
      Object.fromEntries(Object.entries(pageSeo).map(([key, fields]) => [key, { ...fields, seo_image: '' }])),
    );
    if (!validation.ok) {
      setStatus({ type: 'error', message: validation.error });
      error({ title: 'Validasi SEO gagal', message: validation.error });
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      const { data, warning } = await saveAdminPageSeo(pageSeo);
      setPageSeo(data);
      if (warning) {
        setStatus({ type: 'warning', message: warning });
        info({ title: 'Tersimpan, halaman publik belum diperbarui', message: warning });
      } else {
        const message = 'Metadata SEO 6 halaman statis tersimpan dan halaman publik telah direvalidasi.';
        setStatus({ type: 'success', message });
        success({ title: 'SEO Halaman Disimpan', message });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan SEO halaman.';
      setStatus({ type: 'error', message });
      error({ title: 'SEO Halaman Gagal Disimpan', message });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="border-2 border-black bg-[#F6BF75] p-6 font-bold shadow-[4px_4px_0px_#000000]">
        Memuat pengaturan SEO halaman statis...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block border border-black bg-[#FFBD12] px-2 py-0.5 text-xs font-black uppercase tracking-wider text-black">
            SEO Halaman Statis
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-black">
            Kelola Metadata SEO 6 Halaman Utama
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
            Atur judul, deskripsi, kata kunci, canonical URL, gambar Open Graph, dan status noindex tanpa deploy ulang. Field kosong otomatis memakai fallback bawaan kode.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleSubmit}
          disabled={locked}
          className="h-11 gap-2 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black text-xs px-5 shadow-[3px_3px_0px_0px_#000] shrink-0"
        >
          <Save className="size-4" />
          {saving ? 'Menyimpan...' : 'Simpan SEO Halaman'}
        </Button>
      </div>

      {/* Guardrail Info Box */}
      <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="size-5 shrink-0 text-emerald-700 mt-0.5" />
          <div className="space-y-1 text-xs font-medium text-neutral-800 leading-relaxed">
            <p className="font-black text-black">Aturan Pengaman SEO Aktif</p>
            <p>
              Host canonical production terkunci ke <strong className="font-mono">{PRODUCTION_CANONICAL_ORIGIN}</strong>.
              Kosongkan canonical untuk memakai URL halaman ini sendiri. Jika <strong>noindex</strong> dicentang, halaman akan diberi meta robots <code>noindex, nofollow</code> dan otomatis dikeluarkan dari <code>/sitemap.xml</code>.
            </p>
          </div>
        </div>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="flex items-start gap-2 border-2 border-black bg-[#FFEFEF] p-4 text-xs font-bold text-[#B42318] shadow-[3px_3px_0px_0px_#000]"
        >
          <AlertCircle className="size-4 shrink-0" />
          <div className="min-w-0 space-y-1 break-words">
            <p>{loadError}</p>
            <p>Penyimpanan dinonaktifkan. Muat ulang halaman untuk mencoba lagi.</p>
          </div>
        </div>
      ) : null}

      {status.type === 'success' || status.type === 'warning' ? (
        <div
          role="status"
          data-status={status.type}
          className={`flex items-start gap-2 border-2 border-black p-4 text-xs font-bold text-black shadow-[3px_3px_0px_0px_#000] ${
            status.type === 'warning' ? 'bg-[#F6BF75]' : 'bg-[#E7F9F5]'
          }`}
        >
          {status.type === 'warning' ? (
            <AlertCircle className="size-4 shrink-0" />
          ) : (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-700" />
          )}
          <span className="min-w-0 break-words">{status.message}</span>
        </div>
      ) : null}

      {status.type === 'error' ? (
        <div
          role="alert"
          className="flex items-start gap-2 border-2 border-black bg-[#FFEFEF] p-4 text-xs font-bold text-[#B42318] shadow-[3px_3px_0px_0px_#000]"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span className="min-w-0 break-words">{status.message}</span>
        </div>
      ) : null}

      {/* Quick Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {STATIC_SEO_PAGES.map((page) => {
          const entry = pageSeo[page.key];
          const custom = hasCustomPageSeo(entry);
          const noIndex = Boolean(entry?.seo_no_index);
          return (
            <a
              key={page.key}
              href={`#page-seo-${page.key}`}
              className="block rounded-[4px] border-2 border-black bg-white p-3.5 shadow-[2px_2px_0px_0px_#000] hover:bg-[#F8F6EF] transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-black">{page.label}</span>
                <span className="font-mono text-[11px] font-bold text-neutral-700">{page.pathname}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span
                  className={`border border-black px-1.5 py-0.5 text-[10px] font-black uppercase ${
                    custom ? 'bg-[#00C6AE] text-black' : 'bg-[#F8F6EF] text-neutral-700'
                  }`}
                >
                  {custom ? 'Override aktif' : 'Default kode'}
                </span>
                {noIndex ? (
                  <span className="border border-black bg-[#F86F64] px-1.5 py-0.5 text-[10px] font-black uppercase text-black">
                    noindex
                  </span>
                ) : null}
              </div>
            </a>
          );
        })}
      </div>

      {/* 6 Page Editors */}
      <form noValidate onSubmit={handleSubmit}>
        {/* Terkunci saat menyimpan: respons server menggantikan isi form. */}
        <fieldset disabled={locked} className="min-w-0 space-y-6">
        {STATIC_SEO_PAGES.map((page) => {
          const entry = pageSeo[page.key] ?? createEmptySeoFields();
          const custom = hasCustomPageSeo(entry);
          const noIndex = Boolean(entry.seo_no_index);

          return (
            <section
              key={page.key}
              id={`page-seo-${page.key}`}
              className="rounded-[4px] border-2 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b-2 border-black pb-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Globe className="size-4 text-[#FD5392]" />
                    <h2 className="text-base sm:text-lg font-black text-black">{page.label}</h2>
                    <span className="border border-black bg-[#FFBD12] px-2 py-0.5 font-mono text-[11px] font-black text-black">
                      {page.pathname}
                    </span>
                    {noIndex ? (
                      <span className="border border-black bg-[#F86F64] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                        noindex · keluar dari sitemap
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs font-medium text-neutral-600">{page.summary}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {custom ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => resetPageToDefault(page.key)}
                      className="gap-1 border-2 border-black bg-white text-[11px] font-bold text-black hover:bg-neutral-100"
                    >
                      <RotateCcw className="size-3" />
                      Reset Default
                    </Button>
                  ) : null}
                  <Link
                    href={page.pathname}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 rounded-[3px] border-2 border-black bg-[#F8F6EF] px-2.5 text-[11px] font-bold text-black hover:bg-[#FFBD12] transition-colors"
                  >
                    <span>Buka</span>
                    <ExternalLink className="size-3" />
                  </Link>
                </div>
              </div>

              <SeoFieldsEditor
                idPrefix={`seo-${page.key}`}
                value={entry}
                onChange={(next) => updatePageFields(page.key, next)}
                fallbackTitle={page.fallback.seo_title}
                fallbackDescription={page.fallback.seo_description}
                fallbackImage={page.fallback.seo_image}
                canonicalPlaceholder={`${PRODUCTION_CANONICAL_ORIGIN}${page.pathname}`}
                canonicalHelpText={`Kosongkan untuk default (${PRODUCTION_CANONICAL_ORIGIN}${page.pathname}). Isi path seperti "${page.pathname}" atau URL lengkap di ${PRODUCTION_CANONICAL_ORIGIN}.`}
                allowRelativeCanonical
              />
            </section>
          );
        })}

        <div className="flex justify-end border-t-2 border-black pt-4">
          <Button
            type="submit"
            disabled={locked}
            size="lg"
            className="h-12 gap-2 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black text-sm px-8 shadow-[3px_3px_0px_0px_#000]"
          >
            <Save className="size-4" />
            {saving ? 'Menyimpan Perubahan...' : 'Simpan Semua SEO Halaman'}
          </Button>
        </div>
        </fieldset>
      </form>
    </div>
  );
}
