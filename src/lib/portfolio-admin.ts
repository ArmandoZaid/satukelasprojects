import 'server-only';
import { randomUUID } from 'node:crypto';
import { INITIAL_PORTFOLIO } from './data/mock-data';
import {
  hasDeepEqualJson,
  shouldInspectBeforeForIndexNow,
  type PortfolioIndexSnapshot,
} from './indexnow';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { withMaterializedVisibility } from './portfolio-visibility';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import type { PortfolioItem } from '@/types';

// Mutasi portofolio per-ID untuk Admin CMS (dipanggil route `/api/admin/portfolio/**`
// setelah sesi admin diverifikasi). Setiap operasi hanya menyentuh satu baris dan
// hanya kolom yang dikirim, sehingga edit dari tab lama tidak menimpa `is_hidden`
// atau baris lain. `is_hidden` hanya diubah lewat aksi visibilitas eksplisit dan
// hanya diberi default `false` saat insert.

export class PortfolioAdminError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'PortfolioAdminError';
  }
}

type FieldKind = 'required-string' | 'string' | 'integer' | 'boolean' | 'string-array';

const EDITABLE_FIELDS = {
  title: 'required-string',
  slug: 'required-string',
  school_name: 'required-string',
  category: 'required-string',
  year: 'integer',
  description: 'string',
  cover_image: 'string',
  gallery_images: 'string-array',
  video_url: 'string',
  has_ar: 'boolean',
  featured: 'boolean',
  client_feedback: 'string',
  seo_title: 'string',
  seo_description: 'string',
  seo_keywords: 'string',
  seo_canonical_url: 'string',
  seo_image: 'string',
  seo_no_index: 'boolean',
} as const satisfies Record<string, FieldKind>;

type EditableField = keyof typeof EDITABLE_FIELDS;
export type PortfolioPatch = Partial<Pick<PortfolioItem, EditableField>>;

const REQUIRED_ON_CREATE: EditableField[] = [
  'title', 'slug', 'school_name', 'category', 'year', 'description', 'cover_image', 'gallery_images', 'has_ar', 'featured',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function validField(kind: FieldKind, value: unknown): boolean {
  switch (kind) {
    case 'required-string': return typeof value === 'string' && Boolean(value.trim());
    case 'string': return typeof value === 'string';
    case 'integer': return Number.isInteger(value);
    case 'boolean': return typeof value === 'boolean';
    case 'string-array': return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
  }
}

function invalid(message: string): never {
  throw new PortfolioAdminError(message, 400);
}

/** Validasi edit metadata per-field. `is_hidden`, `id`, `created_at`, dan field asing ditolak. */
export function parsePortfolioPatch(body: unknown): PortfolioPatch {
  if (!isRecord(body)) invalid('Format data portofolio tidak valid.');
  if ('is_hidden' in body) invalid('Ubah visibilitas lewat aksi Sembunyikan/Tampilkan, bukan edit metadata.');
  const keys = Object.keys(body);
  if (keys.length === 0) invalid('Tidak ada perubahan untuk disimpan.');
  const patch: Record<string, unknown> = {};
  for (const key of keys) {
    const kind = (EDITABLE_FIELDS as Record<string, FieldKind>)[key];
    if (!kind) invalid(`Field "${key}" tidak dapat diubah.`);
    if (!validField(kind, body[key])) invalid(`Nilai field "${key}" tidak valid.`);
    patch[key] = body[key];
  }
  return patch as PortfolioPatch;
}

/** Validasi data portofolio baru. `is_hidden` opsional (default `false`); id & created_at dibuat server. */
export function parsePortfolioCreate(body: unknown): Omit<PortfolioItem, 'id' | 'created_at'> & { is_hidden: boolean } {
  if (!isRecord(body)) invalid('Format data portofolio tidak valid.');
  const { is_hidden: hidden, ...rest } = body;
  if (hidden !== undefined && typeof hidden !== 'boolean') invalid('Nilai field "is_hidden" tidak valid.');
  const missing = REQUIRED_ON_CREATE.filter((key) => !(key in rest));
  if (missing.length) invalid(`Field wajib belum diisi: ${missing.join(', ')}.`);
  const fields = parsePortfolioPatch(rest);
  return { ...(fields as Omit<PortfolioItem, 'id' | 'created_at'>), is_hidden: hidden === true };
}

export function parseVisibility(body: unknown): boolean {
  if (!isRecord(body) || Object.keys(body).length !== 1 || typeof body.hidden !== 'boolean') {
    invalid('Payload visibilitas harus berupa { "hidden": true | false }.');
  }
  return body.hidden as boolean;
}

// ---------------------------------------------------------------------------
// Penyimpanan
// ---------------------------------------------------------------------------

type DbResult = { data: unknown; error: { code?: string; message?: string } | null };

function serviceClient() {
  const supabase = createAdminServiceClient();
  if (!supabase) throw new PortfolioAdminError('Penyimpanan cloud tidak tersedia.', 503);
  return supabase;
}

function dbError(error: DbResult['error'], fallback: string): never {
  if (error?.code === '23505') throw new PortfolioAdminError('Slug portofolio sudah dipakai.', 409);
  throw new PortfolioAdminError(fallback, 502);
}

function singleRow<T>(result: DbResult, fallback: string): T {
  if (result.error) dbError(result.error, fallback);
  const rows = Array.isArray(result.data) ? result.data : [];
  if (rows.length === 0) throw new PortfolioAdminError('Portofolio tidak ditemukan.', 404);
  if (rows.length !== 1) throw new PortfolioAdminError(fallback, 502);
  return rows[0] as T;
}

// Mode lokal: baca-ubah-tulis berkas JSON diserialkan agar dua mutasi yang
// bersamaan (mis. edit B + sembunyikan A) tidak saling menimpa. Antrean ini adalah
// SATU-SATUNYA jalur tulis `portfolio.json`: route per-ID maupun route kompatibilitas
// `PUT`/`DELETE /api/admin/content/portfolio` wajib memakainya.
let localQueue: Promise<unknown> = Promise.resolve();

export function withLocalPortfolio<T>(mutate: (rows: PortfolioItem[]) => { rows?: PortfolioItem[]; result: T }): Promise<T> {
  const run = localQueue.then(async () => {
    const current = await readLocalContent<PortfolioItem[]>('portfolio', INITIAL_PORTFOLIO);
    const { rows, result } = mutate(current.map((row) => ({ ...row })));
    if (rows) await writeLocalContent('portfolio', rows);
    return result;
  });
  localQueue = run.catch(() => undefined);
  return run;
}

function assertUniqueSlug(rows: PortfolioItem[], slug: string | undefined, exceptId?: string) {
  if (slug !== undefined && rows.some((row) => row.slug === slug && row.id !== exceptId)) {
    throw new PortfolioAdminError('Slug portofolio sudah dipakai.', 409);
  }
}

function findIndex(rows: PortfolioItem[], id: string): number {
  const index = rows.findIndex((row) => row.id === id);
  if (index === -1) throw new PortfolioAdminError('Portofolio tidak ditemukan.', 404);
  return index;
}

export async function listAdminPortfolio(): Promise<PortfolioItem[]> {
  if (!isServerSupabaseConfigured()) return readLocalContent<PortfolioItem[]>('portfolio', INITIAL_PORTFOLIO);
  const { data, error } = await serviceClient().from('portfolio').select('*').order('year', { ascending: false });
  if (error || !Array.isArray(data)) throw new PortfolioAdminError('Portofolio gagal dibaca.', 502);
  return data as PortfolioItem[];
}

export async function createAdminPortfolio(body: unknown): Promise<PortfolioItem> {
  const fields = parsePortfolioCreate(body);
  const item: PortfolioItem = { ...fields, id: `port-${randomUUID()}`, created_at: new Date().toISOString() };
  if (!isServerSupabaseConfigured()) {
    return withLocalPortfolio((rows) => {
      assertUniqueSlug(rows, item.slug);
      return { rows: [item, ...rows], result: item };
    });
  }
  const result = await serviceClient().from('portfolio').insert(item).select('*');
  return singleRow<PortfolioItem>(result as DbResult, 'Portofolio gagal disimpan.');
}

const PORTFOLIO_INDEX_SELECT = 'id, slug, is_hidden, seo_no_index, seo_canonical_url';

/**
 * Snapshot IndexNow dari baris cloud. Status publik harus terbukti: bila
 * `is_hidden` bukan boolean (kolom tidak terbaca), hasilnya `null` agar
 * URL detail tidak pernah dikirim berdasarkan tebakan.
 */
function toPortfolioIndexSnapshot(row: unknown): Partial<PortfolioIndexSnapshot> | null {
  if (!isRecord(row) || typeof row.is_hidden !== 'boolean') return null;
  const snapshot: Partial<PortfolioIndexSnapshot> = {};
  if (typeof row.slug === 'string' && row.slug.trim()) snapshot.slug = row.slug.trim();
  if (typeof row.is_hidden === 'boolean') snapshot.is_hidden = row.is_hidden;
  if (typeof row.seo_no_index === 'boolean') snapshot.seo_no_index = row.seo_no_index;
  if (typeof row.seo_canonical_url === 'string') snapshot.seo_canonical_url = row.seo_canonical_url;
  return Object.keys(snapshot).length > 0 ? snapshot : null;
}

async function readCloudPortfolioBeforeBestEffort(
  id: string,
  columns: string,
): Promise<Record<string, unknown> | null> {
  if (!shouldInspectBeforeForIndexNow()) return null;
  try {
    const { data, error } = await serviceClient()
      .from('portfolio')
      .select(columns)
      .eq('id', id)
      .maybeSingle();
    if (error || !isRecord(data)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function patchAdminPortfolioWithMeta(
  id: string,
  body: unknown,
): Promise<{
  item: PortfolioItem;
  before?: Partial<PortfolioIndexSnapshot> | null;
  after?: Partial<PortfolioIndexSnapshot> | null;
  changed: boolean;
}> {
  const patch = parsePortfolioPatch(body);
  if (!isServerSupabaseConfigured()) {
    return withLocalPortfolio((rows) => {
      const index = findIndex(rows, id);
      assertUniqueSlug(rows, patch.slug, id);
      const before = { ...rows[index] };
      rows[index] = { ...rows[index], ...patch };
      return {
        rows,
        result: {
          item: rows[index],
          before: withMaterializedVisibility(before),
          after: withMaterializedVisibility(rows[index]),
          changed: !hasDeepEqualJson(before, rows[index]),
        },
      };
    });
  }
  const beforeRow = await readCloudPortfolioBeforeBestEffort(id, '*');
  const result = await serviceClient().from('portfolio').update(patch).eq('id', id).select('*');
  const item = singleRow<PortfolioItem>(result as DbResult, 'Portofolio gagal disimpan.');
  const changed = beforeRow ? !hasDeepEqualJson(beforeRow, item) : true;
  return {
    item,
    before: toPortfolioIndexSnapshot(beforeRow),
    after: toPortfolioIndexSnapshot(item),
    changed,
  };
}

export async function patchAdminPortfolio(id: string, body: unknown): Promise<PortfolioItem> {
  return (await patchAdminPortfolioWithMeta(id, body)).item;
}

export async function setAdminPortfolioVisibilityWithMeta(
  id: string,
  body: unknown,
): Promise<{
  item: Pick<PortfolioItem, 'id' | 'is_hidden'>;
  before?: Partial<PortfolioIndexSnapshot> | null;
  after?: Partial<PortfolioIndexSnapshot> | null;
  changed: boolean;
}> {
  const hidden = parseVisibility(body);
  if (!isServerSupabaseConfigured()) {
    return withLocalPortfolio((rows) => {
      const index = findIndex(rows, id);
      const before = { ...rows[index] };
      const changed = (before.is_hidden === true) !== hidden;
      rows[index] = { ...rows[index], is_hidden: hidden };
      return {
        rows,
        result: {
          item: { id, is_hidden: hidden },
          before: withMaterializedVisibility(before),
          after: withMaterializedVisibility(rows[index]),
          changed,
        },
      };
    });
  }
  // Transisi atomik: UPDATE ... WHERE id = :id AND is_hidden = :lama RETURNING.
  // Baris yang kembali membuktikan status lama (= !hidden) pada saat yang sama
  // dengan penulisan, sehingga mutasi konkuren tidak bisa memalsukan `before`.
  // Kolom `is_hidden` NOT NULL (migrasi 20261213_portfolio_visibility).
  const transition = (await serviceClient()
    .from('portfolio')
    .update({ is_hidden: hidden })
    .eq('id', id)
    .eq('is_hidden', !hidden)
    .select(PORTFOLIO_INDEX_SELECT)) as DbResult;
  if (transition.error) dbError(transition.error, 'Status portofolio gagal disimpan.');
  const transitioned = Array.isArray(transition.data) ? transition.data : [];
  if (transitioned.length > 1) throw new PortfolioAdminError('Status portofolio gagal disimpan.', 502);
  if (transitioned.length === 1 && isRecord(transitioned[0])) {
    const row = transitioned[0] as Record<string, unknown> & Pick<PortfolioItem, 'id' | 'is_hidden'>;
    const snapshot = toPortfolioIndexSnapshot(row);
    return {
      item: { id: row.id, is_hidden: hidden },
      before: snapshot ? { ...snapshot, is_hidden: !hidden } : null,
      after: snapshot ? { ...snapshot, is_hidden: hidden } : null,
      changed: true,
    };
  }

  // Tidak ada transisi: baris tidak ada atau sudah berstatus target (no-op).
  const current = (await serviceClient()
    .from('portfolio')
    .select(PORTFOLIO_INDEX_SELECT)
    .eq('id', id)) as DbResult;
  const row = singleRow<Record<string, unknown> & Pick<PortfolioItem, 'id' | 'is_hidden'>>(
    current,
    'Status portofolio gagal disimpan.',
  );
  if (row.is_hidden !== hidden) {
    // Status berubah lagi di antara dua query: jangan menebak, minta ulang.
    throw new PortfolioAdminError('Status portofolio berubah bersamaan. Coba lagi.', 409);
  }
  const snapshot = toPortfolioIndexSnapshot(row);
  return {
    item: { id: row.id, is_hidden: row.is_hidden },
    before: snapshot,
    after: snapshot,
    changed: false,
  };
}

export async function setAdminPortfolioVisibility(
  id: string,
  body: unknown,
): Promise<Pick<PortfolioItem, 'id' | 'is_hidden'>> {
  return (await setAdminPortfolioVisibilityWithMeta(id, body)).item;
}

export async function deleteAdminPortfolioWithMeta(
  id: string,
): Promise<{ removed?: Partial<PortfolioIndexSnapshot> | null }> {
  if (!isServerSupabaseConfigured()) {
    return withLocalPortfolio((rows) => {
      const index = findIndex(rows, id);
      const removed = rows[index];
      return {
        rows: rows.filter((row) => row.id !== id),
        result: { removed: toPortfolioIndexSnapshot(withMaterializedVisibility(removed)) },
      };
    });
  }
  const result = await serviceClient().from('portfolio').delete().eq('id', id).select(PORTFOLIO_INDEX_SELECT);
  const row = singleRow<Record<string, unknown>>(result as DbResult, 'Portofolio gagal dihapus.');
  // Tanpa status terbukti: hanya URL daftar publik, tanpa URL detail.
  return { removed: toPortfolioIndexSnapshot(row) ?? {} };
}

export async function deleteAdminPortfolio(id: string): Promise<void> {
  await deleteAdminPortfolioWithMeta(id);
}
