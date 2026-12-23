import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { readLocalContent, writeLocalContent } from '@/lib/local-content-store';
import {
  INITIAL_HOMEPAGE_CONTENT,
  INITIAL_PORTFOLIO,
  INITIAL_LOGOS,
  INITIAL_TESTIMONIALS,
  INITIAL_PORTFOLIO_CATEGORIES,
} from '@/lib/data/mock-data';
import { createAdminServiceClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { mutationAffectedExpectedRows } from '@/lib/supabase-mutation-result';
import { parsePartners, validPartnerInput } from '@/lib/partners';
import { aboutImageMergeError, validateAboutImageInput } from '@/lib/about-studio-image';
import { isArticlesListIndexable } from '@/lib/articles-admin';
import {
  buildPageSeoIndexNowUrls,
  buildPortfolioIndexNowUrls,
  buildPublicPagesIndexNowUrls,
  hasDeepEqualJson,
  notifyIndexNow,
  shouldInspectBeforeForIndexNow,
  type PortfolioIndexSnapshot,
} from '@/lib/indexnow';
import { revalidateAfterMutation, withPrivateNoStore } from '@/lib/public-revalidation';
import { PortfolioAdminError, withLocalPortfolio } from '@/lib/portfolio-admin';
import { withMaterializedVisibility } from '@/lib/portfolio-visibility';
import { INITIAL_PAGE_SEO, parsePageSeoMap, validatePageSeoPayload } from '@/lib/page-seo';
import { parseStoredPageSeo, readPageSeoStrict } from '@/lib/page-seo-store';
import type { PortfolioItem, SeoFields } from '@/types';

const fallbacks = {
  portfolio: INITIAL_PORTFOLIO,
  portfolio_categories: INITIAL_PORTFOLIO_CATEGORIES,
  homepage: INITIAL_HOMEPAGE_CONTENT,
  page_seo: INITIAL_PAGE_SEO,
  logos: INITIAL_LOGOS,
  testimonials: INITIAL_TESTIMONIALS,
} as const;

type ResourceName = keyof typeof fallbacks;

/**
 * URL IndexNow untuk simpan homepage: `/` (bila indexable) plus `/about` bila
 * foto atau alt bagian studio di halaman Tentang berubah.
 */
function homepageIndexNowUrls(before: object, after: object): string[] {
  const prev = before as Record<string, unknown>;
  const next = after as Record<string, unknown>;
  const aboutChanged =
    !hasDeepEqualJson(prev.about_image_url, next.about_image_url) ||
    !hasDeepEqualJson(prev.about_image_alt, next.about_image_alt);
  return buildPublicPagesIndexNowUrls(aboutChanged ? ['/', '/about'] : ['/'], {
    beforeHomepageSeo: before as SeoFields,
    homepageSeo: after as SeoFields,
  });
}

function notifyPageSeoChange(before: unknown, after: unknown): void {
  notifyIndexNow(async () =>
    buildPageSeoIndexNowUrls({
      before: parseStoredPageSeo(before),
      after,
      articlesListIndexable: await isArticlesListIndexable().catch(() => false),
    }),
    { staticPagesVerified: true },
  );
}

function isResourceName(value: string): value is ResourceName {
  return value in fallbacks;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function validPortfolioRows(resource: 'portfolio' | 'portfolio_categories', data: unknown): boolean {
  if (!Array.isArray(data)) return false;
  const ids = new Set<string>();
  return data.every((row: unknown) => {
    if (!isRecord(row) || typeof row.id !== 'string' || !row.id.trim() || ids.has(row.id)) return false;
    ids.add(row.id);
    if (resource === 'portfolio_categories') {
      return typeof row.label === 'string' && Boolean(row.label.trim()) &&
        (row.description === undefined || typeof row.description === 'string') &&
        (row.is_default === undefined || typeof row.is_default === 'boolean');
    }
    return ['title', 'slug', 'school_name', 'category', 'created_at'].every((key) => typeof row[key] === 'string' && Boolean(row[key].trim())) &&
      typeof row.description === 'string' && typeof row.cover_image === 'string' &&
      Number.isInteger(row.year) && typeof row.has_ar === 'boolean' && typeof row.featured === 'boolean' &&
      (row.is_hidden === undefined || typeof row.is_hidden === 'boolean') &&
      Array.isArray(row.gallery_images) && row.gallery_images.every((image) => typeof image === 'string');
  });
}

function withoutHiddenFlag(row: Record<string, unknown>): Record<string, unknown> {
  const { is_hidden: _ignored, ...rest } = row;
  void _ignored;
  return rest;
}

/**
 * Mode lokal: gabungkan snapshot lama per-ID alih-alih mengganti seluruh berkas.
 * `is_hidden` tersimpan dipertahankan (nilai kiriman diabaikan) dan baris yang
 * tidak ada di snapshot basi (dibuat tab lain) tidak hilang. Hapus tetap lewat DELETE.
 */
function mergeLegacyPortfolioSnapshot(stored: PortfolioItem[], incoming: Record<string, unknown>[]): unknown[] {
  const storedById = new Map(stored.map((row) => [row.id, row]));
  const incomingIds = new Set(incoming.map((row) => row.id as string));
  const merged = incoming.map((row) => {
    const next = withoutHiddenFlag(row);
    const previous = storedById.get(row.id as string);
    return previous?.is_hidden === undefined ? next : { ...next, is_hidden: previous.is_hidden };
  });
  return [...merged, ...stored.filter((row) => !incomingIds.has(row.id))];
}

async function authorize(resource: string): Promise<
  { error: NextResponse } | { resource: ResourceName; cloud: boolean }
> {
  if (!isResourceName(resource)) {
    return { error: NextResponse.json({ error: 'Resource tidak ditemukan.' }, { status: 404 }) };
  }
  if (!(await getAdminIdentity())) {
    return { error: NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 }) };
  }
  const cloud = isServerSupabaseConfigured();
  if (cloud && resource !== 'portfolio_categories' && resource !== 'portfolio' && resource !== 'homepage' && resource !== 'page_seo') {
    return { error: NextResponse.json({ error: 'Penyimpanan lokal nonaktif saat Supabase terhubung.' }, { status: 409 }) };
  }
  return { resource, cloud };
}

async function handleGET(
  _request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const authorization = await authorize(resource);
  if ('error' in authorization) return authorization.error;

  if (authorization.cloud) {
    try {
      const supabase = createAdminServiceClient();
      if (!supabase) return NextResponse.json({ error: 'Penyimpanan cloud tidak tersedia.' }, { status: 503 });
      if (authorization.resource === 'portfolio') {
        const { data, error } = await supabase.from('portfolio').select('*').order('year', { ascending: false });
        if (error) return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
        return NextResponse.json(data ?? []);
      }
      const { data, error } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
      if (error) return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
      if (authorization.resource === 'page_seo') {
        return NextResponse.json(parsePageSeoMap(data?.content?.page_seo));
      }
      return NextResponse.json(authorization.resource === 'homepage'
        ? data?.content ?? INITIAL_HOMEPAGE_CONTENT
        : data?.content?.portfolio_categories ?? INITIAL_PORTFOLIO_CATEGORIES);
    } catch {
      return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
    }
  }
  const fallback = fallbacks[authorization.resource];
  const data = await readLocalContent(authorization.resource, fallback);
  return NextResponse.json(authorization.resource === 'page_seo' ? parsePageSeoMap(data) : data);
}

async function handlePUT(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const authorization = await authorize(resource);
  if ('error' in authorization) return authorization.error;

  let data: unknown;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  if ((authorization.resource === 'portfolio' || authorization.resource === 'portfolio_categories') &&
    !validPortfolioRows(authorization.resource, data)) {
    return NextResponse.json({ error: 'Format data portofolio tidak valid.' }, { status: 400 });
  }

  if (authorization.resource === 'page_seo') {
    const validation = validatePageSeoPayload(data);
    if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 400 });
    data = validation.data;
  } else if (authorization.resource === 'homepage') {
    if (!data || Array.isArray(data) || typeof data !== 'object') {
      return NextResponse.json({ error: 'Format data konten tidak valid.' }, { status: 400 });
    }
  } else if (!Array.isArray(data)) {
    return NextResponse.json({ error: 'Format daftar konten tidak valid.' }, { status: 400 });
  }

  if (authorization.resource === 'homepage' && isRecord(data)) {
    if ('partners' in data && !validPartnerInput(data.partners)) {
      return NextResponse.json({ error: 'Daftar mitra tidak valid. Periksa nama dan URL mitra.' }, { status: 400 });
    }
    // Separate catalog and page SEO editors own these fields, including labels rewritten by category renames.
    const { portfolio_categories, concept_categories, concepts, page_seo, ...homepage } = data;
    void portfolio_categories;
    void concept_categories;
    void concepts;
    void page_seo;
    const aboutImage = validateAboutImageInput(homepage);
    if (!aboutImage.ok) return NextResponse.json({ error: aboutImage.error }, { status: 400 });
    // Tolak lebih awal bila payload sendiri sudah tidak lengkap; gabungan dengan
    // baris tersimpan diperiksa lagi tepat sebelum menulis.
    const payloadError = 'about_image_alt' in aboutImage.value ? aboutImageMergeError(aboutImage.value) : null;
    if (payloadError) return NextResponse.json({ error: payloadError }, { status: 400 });
    const normalized = { ...homepage, ...aboutImage.value };
    data = 'partners' in normalized ? { ...normalized, partners: parsePartners(normalized.partners) } : normalized;
  }

  if (authorization.cloud) {
    try {
      const supabase = createAdminServiceClient();
      if (!supabase) return NextResponse.json({ error: 'Penyimpanan cloud tidak tersedia.' }, { status: 503 });
      if (authorization.resource === 'portfolio') {
        // Kompatibilitas pemanggil lama (snapshot katalog penuh, mis. tab admin versi lama):
        // `is_hidden` TIDAK pernah ditulis lewat jalur ini. Baris yang ada mempertahankan
        // status sembunyi di DB; baris baru mendapat default kolom (false). Visibilitas
        // hanya diubah lewat `PUT /api/admin/portfolio/[id]/visibility`.
        const rows = (data as Record<string, unknown>[]).map(withoutHiddenFlag);
        const ids = (data as { id: string }[]).map(({ id }) => id);
        let previousById: Map<string, Record<string, unknown>> | null = null;
        if (shouldInspectBeforeForIndexNow()) {
          try {
            const { data: beforeRows, error: beforeError } = await supabase
              .from('portfolio')
              .select('*')
              .in('id', ids);
            if (!beforeError && Array.isArray(beforeRows)) {
              previousById = new Map(
                beforeRows
                  .filter((row): row is Record<string, unknown> => isRecord(row) && typeof row.id === 'string')
                  .map((row) => [row.id as string, row]),
              );
            }
          } catch {
            previousById = null;
          }
        }
        const result = await supabase
          .from('portfolio')
          .upsert(rows)
          .select('*');
        if (!mutationAffectedExpectedRows(result.data, result.error, ids)) {
          return NextResponse.json({ error: 'Konten gagal disimpan.' }, { status: 502 });
        }
        const returnedRows = Array.isArray(result.data) ? (result.data as Record<string, unknown>[]) : [];
        const inputById = new Map((data as Record<string, unknown>[]).map((row) => [row.id, row]));
        const urls = Array.from(
          new Set(
            returnedRows.flatMap((returned) => {
              const id = typeof returned.id === 'string' ? returned.id : '';
              const previous = previousById && id ? previousById.get(id) : undefined;
              const fallback = inputById.get(returned.id);
              // Jalur kompatibilitas ini tidak pernah menulis `is_hidden` dan tidak atomik
              // terhadap aksi visibilitas, jadi status hanya terbukti dari baris RETURNING.
              // Slug lama (dari SELECT sebelum mutasi) TIDAK pernah dikirim: memasangkannya
              // dengan flag RETURNING bisa menarik slug yang tidak pernah publik. Penarikan
              // slug lama ditangani jalur per-ID (PATCH/visibility/DELETE) yang atomik.
              const provenHidden = typeof returned.is_hidden === 'boolean' ? returned.is_hidden : undefined;
              const afterComparable =
                typeof returned.slug === 'string'
                  ? returned
                  : previous && fallback
                    ? { ...previous, ...withoutHiddenFlag(fallback) }
                    : null;
              if (
                previous &&
                afterComparable &&
                hasDeepEqualJson(withoutHiddenFlag(previous), withoutHiddenFlag(afterComparable))
              ) {
                return [];
              }
              if (provenHidden === undefined) return [];
              const afterSnapshot: Partial<PortfolioIndexSnapshot> = {
                slug: typeof returned.slug === 'string'
                  ? returned.slug
                  : typeof fallback?.slug === 'string'
                    ? fallback.slug
                    : undefined,
                is_hidden: provenHidden,
                seo_no_index: typeof returned.seo_no_index === 'boolean'
                  ? returned.seo_no_index
                  : typeof fallback?.seo_no_index === 'boolean'
                    ? fallback.seo_no_index
                    : undefined,
                seo_canonical_url: typeof returned.seo_canonical_url === 'string'
                  ? returned.seo_canonical_url
                  : typeof fallback?.seo_canonical_url === 'string'
                    ? fallback.seo_canonical_url
                    : undefined,
              };
              return buildPortfolioIndexNowUrls({ before: null, after: afterSnapshot });
            }),
          ),
        );
        notifyIndexNow(urls);
        return NextResponse.json({ ok: true });
      }
      const { data: existing, error } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
      if (error) return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
      const content = existing?.content ?? INITIAL_HOMEPAGE_CONTENT;
      const updated = authorization.resource === 'homepage'
        ? { ...content, ...(data as Record<string, unknown>) }
        : { ...content, [authorization.resource]: data };
      const mergeError = authorization.resource === 'homepage' ? aboutImageMergeError(updated) : null;
      if (mergeError) return NextResponse.json({ error: mergeError }, { status: 400 });
      const result = await supabase.from('homepage_content').upsert({
        id: 'default', content: updated, updated_at: new Date().toISOString(),
      }).select('id');
      if (!mutationAffectedExpectedRows(result.data, result.error, ['default'])) {
        return NextResponse.json({ error: 'Konten gagal disimpan.' }, { status: 502 });
      }
      if (!hasDeepEqualJson(content, updated)) {
        if (authorization.resource === 'homepage') {
          notifyIndexNow(homepageIndexNowUrls(content, updated));
        } else if (authorization.resource === 'page_seo') {
          notifyPageSeoChange(content.page_seo, data);
        } else {
          notifyIndexNow(buildPublicPagesIndexNowUrls(['/portfolio']));
        }
      }
      return NextResponse.json(authorization.resource === 'page_seo' ? { ok: true, data } : { ok: true });
    } catch {
      return NextResponse.json({ error: 'Konten gagal disimpan.' }, { status: 502 });
    }
  }

  if (authorization.resource === 'homepage') {
    const existing = await readLocalContent('homepage', INITIAL_HOMEPAGE_CONTENT);
    const merged = { ...existing, ...(data as Record<string, unknown>) };
    const mergeError = aboutImageMergeError(merged);
    if (mergeError) return NextResponse.json({ error: mergeError }, { status: 400 });
    await writeLocalContent(authorization.resource, merged);
    if (!hasDeepEqualJson(existing, merged)) {
      notifyIndexNow(homepageIndexNowUrls(existing, merged));
    }
    return NextResponse.json({ ok: true });
  }
  if (authorization.resource === 'portfolio') {
    // Baca-gabung-tulis di dalam antrean mutasi lokal yang sama dengan route per-ID,
    // agar snapshot lama tidak menimpa hide/edit/hapus per-ID yang berjalan bersamaan.
    const incoming = data as Record<string, unknown>[];
    const changedUrls = await withLocalPortfolio((rows) => {
      const merged = mergeLegacyPortfolioSnapshot(rows, incoming) as PortfolioItem[];
      const prevById = new Map(rows.map((row) => [row.id, row]));
      const urls = new Set<string>();
      for (const next of merged) {
        const prev = prevById.get(next.id);
        if (!prev || !hasDeepEqualJson(prev, next)) {
          for (const url of buildPortfolioIndexNowUrls({
            before: prev ? withMaterializedVisibility(prev) : null,
            after: withMaterializedVisibility(next),
          })) {
            urls.add(url);
          }
        }
      }
      return {
        rows: merged,
        result: Array.from(urls),
      };
    });
    notifyIndexNow(changedUrls);
    return NextResponse.json({ ok: true });
  }
  if (authorization.resource === 'page_seo') {
    // Nilai lama yang tidak terbaca berarti perubahan tidak terbukti: tanpa notifikasi.
    const previous = shouldInspectBeforeForIndexNow()
      ? await readPageSeoStrict().catch(() => null)
      : null;
    await writeLocalContent('page_seo', data);
    if (previous) notifyPageSeoChange(previous, data);
    return NextResponse.json({ ok: true, data });
  }
  let previousLocal: unknown;
  let hasPreviousLocal = false;
  if (
    shouldInspectBeforeForIndexNow() &&
    (authorization.resource === 'portfolio_categories' || authorization.resource === 'testimonials')
  ) {
    try {
      previousLocal = await readLocalContent(
        authorization.resource,
        fallbacks[authorization.resource],
      );
      hasPreviousLocal = true;
    } catch {
      hasPreviousLocal = false;
    }
  }
  await writeLocalContent(authorization.resource, data);
  const localChanged = !hasPreviousLocal || !hasDeepEqualJson(previousLocal, data);
  if (localChanged) {
    if (authorization.resource === 'portfolio_categories') {
      notifyIndexNow(buildPublicPagesIndexNowUrls(['/portfolio']));
    } else if (authorization.resource === 'testimonials') {
      notifyIndexNow(buildPublicPagesIndexNowUrls(['/']));
    }
    // `logos` sengaja tidak memicu IndexNow: halaman publik merender logo dari
    // `settings.logo_url` (`/api/admin/settings`), bukan dari arsip lokal `logos`.
  }
  return NextResponse.json({ ok: true });
}

async function handleDELETE(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const authorization = await authorize(resource);
  if ('error' in authorization) return authorization.error;
  if (authorization.resource !== 'portfolio') {
    return NextResponse.json({ error: 'Metode tidak tersedia.' }, { status: 405 });
  }
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }
  if (!isRecord(payload) || typeof payload.id !== 'string' || !payload.id.trim()) {
    return NextResponse.json({ error: 'ID portofolio tidak valid.' }, { status: 400 });
  }
  const { id } = payload;
  if (!authorization.cloud) {
    let removed: PortfolioItem | undefined;
    try {
      // Antrean mutasi lokal bersama dengan route per-ID (lihat `withLocalPortfolio`).
      removed = await withLocalPortfolio((rows) => {
        const target = rows.find((item) => item.id === id);
        if (!target) throw new PortfolioAdminError('Portofolio tidak ditemukan.', 404);
        return { rows: rows.filter((item) => item.id !== id), result: target };
      });
    } catch (error) {
      if (error instanceof PortfolioAdminError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      return NextResponse.json({ error: 'Portofolio gagal dihapus.' }, { status: 502 });
    }
    notifyIndexNow(buildPortfolioIndexNowUrls({ before: withMaterializedVisibility(removed) }));
    return NextResponse.json({ ok: true });
  }
  try {
    const supabase = createAdminServiceClient();
    if (!supabase) return NextResponse.json({ error: 'Penyimpanan cloud tidak tersedia.' }, { status: 503 });
    const result = await supabase
      .from('portfolio')
      .delete()
      .eq('id', id)
      .select('id, slug, is_hidden, seo_no_index, seo_canonical_url');
    if (!mutationAffectedExpectedRows(result.data, result.error, [id])) {
      return NextResponse.json({ error: 'Portofolio gagal dihapus.' }, { status: 502 });
    }
    const deletedRow: Record<string, unknown> =
      Array.isArray(result.data) && isRecord(result.data[0]) ? result.data[0] : {};
    notifyIndexNow(
      buildPortfolioIndexNowUrls({
        before: {
          slug: typeof deletedRow.slug === 'string' ? deletedRow.slug : undefined,
          is_hidden: typeof deletedRow.is_hidden === 'boolean' ? deletedRow.is_hidden : undefined,
          seo_no_index: typeof deletedRow.seo_no_index === 'boolean' ? deletedRow.seo_no_index : undefined,
          seo_canonical_url: typeof deletedRow.seo_canonical_url === 'string' ? deletedRow.seo_canonical_url : undefined,
        },
      }),
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Portofolio gagal dihapus.' }, { status: 502 });
  }
}

// Respons admin tidak pernah boleh di-cache (private, no-store), termasuk error.
export const GET = withPrivateNoStore(handleGET);
export const PUT = withPrivateNoStore(revalidateAfterMutation(handlePUT));
export const DELETE = withPrivateNoStore(revalidateAfterMutation(handleDELETE));
