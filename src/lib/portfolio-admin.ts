import 'server-only';
import { randomUUID } from 'node:crypto';
import { INITIAL_PORTFOLIO } from './data/mock-data';
import { readLocalContent, writeLocalContent } from './local-content-store';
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

export async function patchAdminPortfolio(id: string, body: unknown): Promise<PortfolioItem> {
  const patch = parsePortfolioPatch(body);
  if (!isServerSupabaseConfigured()) {
    return withLocalPortfolio((rows) => {
      const index = findIndex(rows, id);
      assertUniqueSlug(rows, patch.slug, id);
      rows[index] = { ...rows[index], ...patch };
      return { rows, result: rows[index] };
    });
  }
  const result = await serviceClient().from('portfolio').update(patch).eq('id', id).select('*');
  return singleRow<PortfolioItem>(result as DbResult, 'Portofolio gagal disimpan.');
}

export async function setAdminPortfolioVisibility(id: string, body: unknown): Promise<Pick<PortfolioItem, 'id' | 'is_hidden'>> {
  const hidden = parseVisibility(body);
  if (!isServerSupabaseConfigured()) {
    return withLocalPortfolio((rows) => {
      const index = findIndex(rows, id);
      rows[index] = { ...rows[index], is_hidden: hidden };
      return { rows, result: { id, is_hidden: hidden } };
    });
  }
  const result = await serviceClient().from('portfolio').update({ is_hidden: hidden }).eq('id', id).select('id, is_hidden');
  return singleRow<Pick<PortfolioItem, 'id' | 'is_hidden'>>(result as DbResult, 'Status portofolio gagal disimpan.');
}

export async function deleteAdminPortfolio(id: string): Promise<void> {
  if (!isServerSupabaseConfigured()) {
    await withLocalPortfolio((rows) => {
      findIndex(rows, id);
      return { rows: rows.filter((row) => row.id !== id), result: undefined };
    });
    return;
  }
  const result = await serviceClient().from('portfolio').delete().eq('id', id).select('id');
  singleRow(result as DbResult, 'Portofolio gagal dihapus.');
}
