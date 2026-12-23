import 'server-only';

import type { Article } from '@/types';
import {
  isRecord,
  normalizeOptionalText,
  validateRemoteImageOrRelativeUrl,
  validateSafeUrl,
} from './admin-url-validation';
import { INITIAL_ARTICLES } from './data/mock-data';
import { hasPublishedArticles } from './sitemap-entries';
import {
  hasDeepEqualJson,
  shouldInspectBeforeForIndexNow,
  type ArticleIndexSnapshot,
} from './indexnow';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { withLocalResourceLock } from './local-resource-lock';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

export class ArticleAdminError extends Error {
  constructor(message: string, readonly status: 400 | 404 | 409 = 400) {
    super(message);
    this.name = 'ArticleAdminError';
  }
}

const CLOUD_NOT_CONFIGURED = 'Penyimpanan artikel belum dikonfigurasi dengan aman.';

const createArticleError = (message: string) => new ArticleAdminError(message);

function requireCloudClient() {
  const client = createAdminServiceClient();
  if (!client) throw new Error(CLOUD_NOT_CONFIGURED);
  return client;
}

function isUniqueViolation(error: unknown): error is Record<string, unknown> {
  if (!isRecord(error)) return false;
  if (error.code === '23505') return true;
  return typeof error.message === 'string' && /duplicate key/i.test(error.message);
}

/** Hanya unique violation pada kolom `slug` yang dipetakan ke pesan slug duplikat. */
function isUniqueSlugViolation(error: unknown): boolean {
  if (!isUniqueViolation(error)) return false;
  return ['constraint', 'details', 'message'].some((key) => {
    const value = error[key];
    return typeof value === 'string' && /articles_slug_key|\(slug\)=/i.test(value);
  });
}

function normalizeSlug(raw: unknown, title: string): string {
  if (raw !== undefined && raw !== null && typeof raw !== 'string') {
    throw new ArticleAdminError('Slug artikel harus berupa teks.');
  }
  const candidate = typeof raw === 'string' && raw.trim() ? raw.trim() : title;
  const slug = candidate
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) throw new ArticleAdminError('Slug artikel tidak valid.');
  return slug;
}

function normalizeStatus(value: unknown, fallback: Article['status']): Article['status'] {
  if (value === undefined) return fallback;
  if (value === 'draft' || value === 'published') return value;
  throw new ArticleAdminError('Status artikel harus draft atau published.');
}

function normalizePublishedAt(value: unknown): string | undefined | null {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value !== 'string') {
    throw new ArticleAdminError('Tanggal publikasi tidak valid.');
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new ArticleAdminError('Tanggal publikasi tidak valid.');
  }
  return parsed.toISOString();
}

function normalizeArticlePayload(input: unknown): Article {
  if (!isRecord(input)) throw new ArticleAdminError('Payload harus berupa objek JSON.');

  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (!title) throw new ArticleAdminError('Judul artikel wajib diisi.');

  const content = typeof input.content === 'string' ? input.content.trim() : '';
  if (!content) throw new ArticleAdminError('Isi artikel wajib diisi.');

  const id = `article-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

  const slug = normalizeSlug(input.slug, title);

  let excerpt = '';
  if (input.excerpt !== undefined && input.excerpt !== null) {
    if (typeof input.excerpt !== 'string') {
      throw new ArticleAdminError('Ringkasan artikel harus berupa teks.');
    }
    excerpt = input.excerpt.trim();
  }

  const rawCoverImage = normalizeOptionalText(input.cover_image, 'Gambar cover artikel', createArticleError);
  const cover_image =
    rawCoverImage === undefined
      ? ''
      : validateRemoteImageOrRelativeUrl(rawCoverImage, 'Gambar cover artikel', createArticleError);

  const status = normalizeStatus(input.status, 'draft');
  const parsedPublishedAt = normalizePublishedAt(input.published_at);
  const now = new Date().toISOString();
  const published_at =
    status === 'published'
      ? (parsedPublishedAt ?? now)
      : undefined;

  const seo_title = normalizeOptionalText(input.seo_title, 'SEO title', createArticleError);
  const seo_description = normalizeOptionalText(input.seo_description, 'SEO description', createArticleError);
  const seo_keywords = normalizeOptionalText(input.seo_keywords, 'SEO keywords', createArticleError);
  const rawCanonical = normalizeOptionalText(input.seo_canonical_url, 'SEO canonical URL', createArticleError);
  const seo_canonical_url =
    rawCanonical === undefined
      ? undefined
      : validateSafeUrl(rawCanonical, 'SEO canonical URL', createArticleError, { allowRelative: true });
  const rawSeoImage = normalizeOptionalText(input.seo_image, 'SEO image', createArticleError);
  const seo_image =
    rawSeoImage === undefined
      ? undefined
      : validateSafeUrl(rawSeoImage, 'SEO image', createArticleError, { allowRelative: true });

  const seo_no_index =
    input.seo_no_index === undefined || input.seo_no_index === null
      ? undefined
      : typeof input.seo_no_index === 'boolean'
        ? input.seo_no_index
        : (() => {
            throw new ArticleAdminError('seo_no_index harus berupa boolean.');
          })();

  const created_at =
    typeof input.created_at === 'string' && !Number.isNaN(new Date(input.created_at).getTime())
      ? new Date(input.created_at).toISOString()
      : now;

  const updated_at =
    typeof input.updated_at === 'string' && !Number.isNaN(new Date(input.updated_at).getTime())
      ? new Date(input.updated_at).toISOString()
      : now;

  return {
    id,
    slug,
    title,
    excerpt,
    content,
    cover_image,
    status,
    ...(published_at !== undefined ? { published_at } : {}),
    ...(seo_title !== undefined ? { seo_title } : {}),
    ...(seo_description !== undefined ? { seo_description } : {}),
    ...(seo_keywords !== undefined ? { seo_keywords } : {}),
    ...(seo_canonical_url !== undefined ? { seo_canonical_url } : {}),
    ...(seo_image !== undefined ? { seo_image } : {}),
    ...(seo_no_index !== undefined ? { seo_no_index } : {}),
    created_at,
    updated_at,
  };
}

type ArticleDbUpdates = Omit<Partial<Article>, 'published_at'> & {
  published_at?: string | null;
};

/** Perubahan status/tanggal yang diminta; diterapkan terhadap state artikel saat ini. */
type PublishedAtIntent = { status?: Article['status']; publishedAt: string | null };

const MAX_PUBLISH_CAS_ATTEMPTS = 3;

function normalizeArticleUpdates(input: unknown): {
  updates: ArticleDbUpdates;
  publishedAtIntent?: PublishedAtIntent;
} {
  if (!isRecord(input)) throw new ArticleAdminError('Payload harus berupa objek JSON.');

  const updates: ArticleDbUpdates = {};

  if ('title' in input) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      throw new ArticleAdminError('Judul artikel wajib diisi.');
    }
    updates.title = input.title.trim();
  }

  if ('slug' in input) {
    if (typeof input.slug !== 'string' || !input.slug.trim()) {
      throw new ArticleAdminError('Slug artikel tidak valid.');
    }
    updates.slug = normalizeSlug(input.slug, updates.title ?? input.slug);
  }

  if ('excerpt' in input) {
    if (input.excerpt === null) {
      updates.excerpt = '';
    } else if (typeof input.excerpt !== 'string') {
      throw new ArticleAdminError('Ringkasan artikel harus berupa teks.');
    } else {
      updates.excerpt = input.excerpt.trim();
    }
  }

  if ('content' in input) {
    if (typeof input.content !== 'string' || !input.content.trim()) {
      throw new ArticleAdminError('Isi artikel wajib diisi.');
    }
    updates.content = input.content.trim();
  }

  if ('cover_image' in input) {
    if (input.cover_image === null) {
      updates.cover_image = '';
    } else if (typeof input.cover_image !== 'string') {
      throw new ArticleAdminError('Gambar cover artikel harus berupa teks.');
    } else {
      updates.cover_image = validateRemoteImageOrRelativeUrl(
        input.cover_image.trim(),
        'Gambar cover artikel',
        createArticleError,
      );
    }
  }

  if ('status' in input) {
    updates.status = normalizeStatus(input.status, 'draft');
  }

  // Tanggal terbit ditentukan terhadap state artikel saat ini (lihat resolvePublishedAtPatch).
  const publishedAtInput =
    'published_at' in input ? normalizePublishedAt(input.published_at) : undefined;
  const publishedAtIntent: PublishedAtIntent | undefined =
    updates.status !== undefined
      ? { status: updates.status, publishedAt: publishedAtInput ?? null }
      : typeof publishedAtInput === 'string'
        ? { publishedAt: publishedAtInput }
        : undefined;

  for (const [key, label] of [
    ['seo_title', 'SEO title'],
    ['seo_description', 'SEO description'],
    ['seo_keywords', 'SEO keywords'],
  ] as const) {
    if (key in input && input[key] !== undefined) {
      const normalized = normalizeOptionalText(input[key], label, createArticleError);
      updates[key] = normalized ?? '';
    }
  }

  for (const [key, label] of [
    ['seo_canonical_url', 'SEO canonical URL'],
    ['seo_image', 'SEO image'],
  ] as const) {
    if (key in input && input[key] !== undefined) {
      const normalized = normalizeOptionalText(input[key], label, createArticleError);
      updates[key] =
        normalized === undefined
          ? ''
          : validateSafeUrl(normalized, label, createArticleError, { allowRelative: true });
    }
  }

  if ('seo_no_index' in input && input.seo_no_index !== undefined && input.seo_no_index !== null) {
    if (typeof input.seo_no_index !== 'boolean') {
      throw new ArticleAdminError('seo_no_index harus berupa boolean.');
    }
    updates.seo_no_index = input.seo_no_index;
  }

  // status sudah dibawa oleh intent; ditulis ulang setelah state saat ini diketahui.
  delete updates.status;
  if (Object.keys(updates).length === 0 && !publishedAtIntent) {
    throw new ArticleAdminError('Tidak ada perubahan artikel yang dikirim.');
  }

  updates.updated_at = new Date().toISOString();
  return { updates, publishedAtIntent };
}

type PublishedAtState = { status: Article['status']; published_at: string | null };

function hasValidDate(value: unknown): value is string {
  return typeof value === 'string' && value !== '' && !Number.isNaN(new Date(value).getTime());
}

/**
 * Menentukan patch `status`/`published_at` dari intent dan state saat ini:
 * - draft selalu `published_at = null` (termasuk PATCH tanggal saja pada draft);
 * - publish dengan tanggal valid memakai tanggal itu;
 * - publish tanpa tanggal mempertahankan tanggal lama, kecuali transisi
 *   draft -> published atau data legacy published tanpa tanggal valid (diisi sekarang).
 */
function resolvePublishedAtPatch(
  intent: PublishedAtIntent,
  current: PublishedAtState,
): Pick<ArticleDbUpdates, 'status' | 'published_at'> {
  const status = intent.status ?? current.status;
  if (status === 'draft') {
    return { ...(intent.status ? { status } : {}), published_at: null };
  }
  const patch: Pick<ArticleDbUpdates, 'status' | 'published_at'> = intent.status ? { status } : {};
  if (intent.publishedAt) {
    patch.published_at = intent.publishedAt;
  } else if (current.status !== 'published' || !hasValidDate(current.published_at)) {
    patch.published_at = new Date().toISOString();
  }
  return patch;
}

async function readLocalArticles(): Promise<Article[]> {
  const articles = await readLocalContent<Article[] | null>('articles', INITIAL_ARTICLES);
  if (!Array.isArray(articles)) throw new Error('Data artikel lokal tidak valid.');
  return articles;
}

export async function listAdminArticles(): Promise<Article[]> {
  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client
      .from('articles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) throw new Error('Gagal mengambil data artikel.');
    return data as Article[];
  }
  return readLocalArticles();
}

/**
 * Sama dengan aturan noindex halaman `/articles` (lihat `hasPublishedArticles`):
 * daftar hanya indexable bila minimal satu artikel sudah terbit.
 */
export async function isArticlesListIndexable(): Promise<boolean> {
  return hasPublishedArticles(await listAdminArticles());
}

export async function getAdminArticleById(id: string): Promise<Article> {
  if (!id.trim()) throw new ArticleAdminError('ID artikel tidak valid.');

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client
      .from('articles')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error('Gagal mengambil detail artikel.');
    if (!data) throw new ArticleAdminError('Artikel tidak ditemukan.', 404);
    return data as Article;
  }

  const current = await readLocalArticles();
  const found = current.find((article) => article.id === id);
  if (!found) throw new ArticleAdminError('Artikel tidak ditemukan.', 404);
  return found;
}

export async function createAdminArticle(input: unknown): Promise<Article> {
  const article = normalizeArticlePayload(input);

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const dbRow = {
      ...article,
      published_at: article.status === 'published' ? (article.published_at ?? article.created_at) : null,
    };
    const { data, error } = await client.from('articles').insert(dbRow).select('id');
    if (isUniqueSlugViolation(error)) {
      throw new ArticleAdminError('Slug artikel sudah digunakan.', 409);
    }
    if (!mutationAffectedExpectedRows(data, error, [article.id])) {
      throw new Error('Gagal menyimpan artikel baru.');
    }
    return article;
  }

  return withLocalResourceLock('articles', async () => {
    const current = await readLocalArticles();
    if (current.some((existing) => existing.id === article.id)) {
      throw new ArticleAdminError('ID artikel sudah digunakan.', 409);
    }
    if (current.some((existing) => existing.slug === article.slug)) {
      throw new ArticleAdminError('Slug artikel sudah digunakan.', 409);
    }
    await writeLocalContent('articles', [article, ...current]);
    return article;
  });
}

export type ArticleMutationMeta = {
  before?: Partial<ArticleIndexSnapshot> | null;
  after?: Partial<ArticleIndexSnapshot> | null;
  changed: boolean;
};

const ARTICLE_INDEX_SELECT = 'id, slug, status, seo_no_index, seo_canonical_url';

function toArticleIndexSnapshot(row: unknown): Partial<ArticleIndexSnapshot> | null {
  if (!isRecord(row)) return null;
  const snapshot: Partial<ArticleIndexSnapshot> = {};
  if (typeof row.slug === 'string' && row.slug.trim()) snapshot.slug = row.slug.trim();
  if (row.status === 'draft' || row.status === 'published') snapshot.status = row.status;
  if (typeof row.seo_no_index === 'boolean') snapshot.seo_no_index = row.seo_no_index;
  if (typeof row.seo_canonical_url === 'string') snapshot.seo_canonical_url = row.seo_canonical_url;
  return Object.keys(snapshot).length > 0 ? snapshot : null;
}

function normalizeComparableArticleField(value: unknown): unknown {
  return value === undefined ? null : value;
}

function isArticlePatchNoOp(
  beforeRow: Record<string, unknown>,
  patch: Record<string, unknown>,
): boolean {
  return Object.entries(patch).every(([key, value]) => {
    if (key === 'updated_at') return true;
    if (!(key in beforeRow)) return false;
    return hasDeepEqualJson(
      normalizeComparableArticleField(beforeRow[key]),
      normalizeComparableArticleField(value),
    );
  });
}

async function readCloudArticleBeforeBestEffort(
  client: ReturnType<typeof requireCloudClient>,
  id: string,
): Promise<Record<string, unknown> | null> {
  if (!shouldInspectBeforeForIndexNow()) return null;
  try {
    const { data, error } = await client
      .from('articles')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error || !isRecord(data)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function updateAdminArticle(id: string, input: unknown): Promise<ArticleMutationMeta> {
  if (!id.trim()) throw new ArticleAdminError('ID artikel tidak valid.');
  const { updates, publishedAtIntent } = normalizeArticleUpdates(input);

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const runUpdate = async (
      patch: ArticleDbUpdates,
      guard?: PublishedAtState,
    ): Promise<{ matched: boolean; row: unknown }> => {
      let query = client.from('articles').update(patch).eq('id', id);
      if (guard) {
        query = query.eq('status', guard.status);
        query = guard.published_at === null
          ? query.is('published_at', null)
          : query.eq('published_at', guard.published_at);
      }
      const { data, error } = await query.select(ARTICLE_INDEX_SELECT);
      if (isUniqueSlugViolation(error)) {
        throw new ArticleAdminError('Slug artikel sudah digunakan.', 409);
      }
      if (error) throw new Error('Gagal memperbarui artikel.');
      const matched = mutationAffectedExpectedRows(data, null, [id]);
      return { matched, row: Array.isArray(data) ? data[0] : null };
    };

    if (!publishedAtIntent) {
      const beforeRow = await readCloudArticleBeforeBestEffort(client, id);
      const result = await runUpdate(updates);
      if (!result.matched) throw new ArticleAdminError('Artikel tidak ditemukan.', 404);
      const changed = beforeRow ? !isArticlePatchNoOp(beforeRow, updates) : true;
      const mergedAfter = beforeRow ? { ...beforeRow, ...updates } : null;
      return {
        before: toArticleIndexSnapshot(beforeRow),
        after: toArticleIndexSnapshot(result.row) ?? toArticleIndexSnapshot(mergedAfter),
        changed,
      };
    }

    // Compare-and-set terhadap (status, published_at) yang dibaca agar transisi
    // paralel (mis. published -> draft) tidak menghasilkan kombinasi tidak konsisten.
    for (let attempt = 0; attempt < MAX_PUBLISH_CAS_ATTEMPTS; attempt += 1) {
      const { data: row, error: readError } = await client
        .from('articles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (readError) throw new Error('Gagal memperbarui artikel.');
      if (!row) throw new ArticleAdminError('Artikel tidak ditemukan.', 404);

      const current: PublishedAtState = {
        status: row.status === 'published' ? 'published' : 'draft',
        published_at: typeof row.published_at === 'string' ? row.published_at : null,
      };
      const guard: PublishedAtState = { status: row.status, published_at: current.published_at };
      const patch = { ...updates, ...resolvePublishedAtPatch(publishedAtIntent, current) };
      const result = await runUpdate(patch, guard);
      if (result.matched) {
        const isNoOp = isRecord(row) ? isArticlePatchNoOp(row, patch) : false;
        return {
          before: toArticleIndexSnapshot(row),
          after: toArticleIndexSnapshot(result.row) ?? toArticleIndexSnapshot({ ...row, ...patch }),
          changed: !isNoOp,
        };
      }
    }
    throw new ArticleAdminError('Artikel sedang diubah bersamaan. Muat ulang lalu coba lagi.', 409);
  }

  return withLocalResourceLock('articles', async () => {
    const current = await readLocalArticles();
    const index = current.findIndex((article) => article.id === id);
    if (index === -1) throw new ArticleAdminError('Artikel tidak ditemukan.', 404);

    if (updates.slug && current.some((article) => article.id !== id && article.slug === updates.slug)) {
      throw new ArticleAdminError('Slug artikel sudah digunakan.', 409);
    }

    const existing = current[index];
    const statusPatch = publishedAtIntent
      ? resolvePublishedAtPatch(publishedAtIntent, {
          status: existing.status,
          published_at: existing.published_at ?? null,
        })
      : {};
    const { published_at: nextPublishedAt, ...rest } = { ...updates, ...statusPatch };
    const nextArticle: Article = { ...existing, ...rest };
    if (nextPublishedAt === null) {
      delete nextArticle.published_at;
    } else if (nextPublishedAt !== undefined) {
      nextArticle.published_at = nextPublishedAt;
    }

    const nextList = current.map((article, idx) => (idx === index ? nextArticle : article));
    await writeLocalContent('articles', nextList);

    const { updated_at: _prevUpdated, ...prevComparable } = existing;
    const { updated_at: _nextUpdated, ...nextComparable } = nextArticle;
    void _prevUpdated;
    void _nextUpdated;

    return {
      before: toArticleIndexSnapshot(existing),
      after: toArticleIndexSnapshot(nextArticle),
      changed: !hasDeepEqualJson(prevComparable, nextComparable),
    };
  });
}

export async function deleteAdminArticle(id: string): Promise<Partial<ArticleIndexSnapshot> | null> {
  if (!id.trim()) throw new ArticleAdminError('ID artikel tidak valid.');

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('articles').delete().eq('id', id).select(ARTICLE_INDEX_SELECT);
    if (error) throw new Error('Gagal menghapus artikel.');
    if (!mutationAffectedExpectedRows(data, null, [id])) {
      throw new ArticleAdminError('Artikel tidak ditemukan.', 404);
    }
    return toArticleIndexSnapshot(Array.isArray(data) ? data[0] : null);
  }

  return withLocalResourceLock('articles', async () => {
    const current = await readLocalArticles();
    const removed = current.find((article) => article.id === id);
    const filtered = current.filter((article) => article.id !== id);
    if (filtered.length === current.length) {
      throw new ArticleAdminError('Artikel tidak ditemukan.', 404);
    }
    await writeLocalContent('articles', filtered);
    return toArticleIndexSnapshot(removed);
  });
}
