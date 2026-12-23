import 'server-only';

import { after } from 'next/server';
import type { Article, PortfolioItem, SeoFields, ServiceItem, StaticSeoPageKey } from '@/types';
import { isPortfolioProvenPublic } from './portfolio-visibility';
import { CANONICAL_ORIGIN } from './canonical-host';
import { getIndexNowKey, getIndexNowKeyPath } from './indexnow-key';
import { buildStaticPageMetadata, parsePageSeoMap, STATIC_SEO_PAGES } from './page-seo';
import { readPageSeoStrict } from './page-seo-store';
import { resolveCanonicalUrl } from './seo';

// Selalu origin kanonik apex (www di-redirect 301 ke sini oleh `canonical-host`).
export const INDEXNOW_PRODUCTION_ORIGIN = CANONICAL_ORIGIN.replace(/\/+$/, '');
export const INDEXNOW_PRODUCTION_HOST = new URL(INDEXNOW_PRODUCTION_ORIGIN).host.toLowerCase();
export { getIndexNowKey } from './indexnow-key';

/** URL file key IndexNow (`https://yearbooksurabaya.com/{key}.txt`), dilayani `src/proxy.ts`. */
export function getIndexNowKeyLocation(key: string): string {
  return `${INDEXNOW_PRODUCTION_ORIGIN}${getIndexNowKeyPath(key)}`;
}
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
export const INDEXNOW_DEFAULT_HOST = INDEXNOW_PRODUCTION_HOST;
export const INDEXNOW_MAX_URLS_PER_REQUEST = 100;
export const INDEXNOW_TIMEOUT_MS = 5000;
export const INDEXNOW_DEDUPE_WINDOW_MS = 10_000;

const INDEXNOW_DEDUPE_MAX_ENTRIES = 500;
const MAX_PERCENT_DECODE_PASSES = 3;

/**
 * Jalur privat/teknis yang tidak pernah boleh dikirim ke IndexNow
 * (sejalan dengan `robots.ts` dan batas publik situs).
 */
const DISALLOWED_PATH_PREFIXES = [
  '/admin',
  '/yearbooks',
  '/api',
  '/uploads',
  '/indexnow-key.txt',
  '/robots.txt',
  '/sitemap.xml',
] as const;

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

export type IndexNowSkipReason =
  | 'disabled'
  | 'non_production_site_url'
  | 'no_valid_urls'
  | 'duplicate_recent';

export type IndexNowErrorReason = 'http_error' | 'timeout' | 'network_error';

export type IndexNowSubmitResult =
  | {
      ok: true;
      skipped: false;
      status: number;
      submittedUrls: string[];
    }
  | {
      ok: false;
      skipped: true;
      reason: IndexNowSkipReason;
      submittedUrls: string[];
    }
  | {
      ok: false;
      skipped: false;
      reason: IndexNowErrorReason;
      status?: number;
      submittedUrls: string[];
    };

export type IndexNowTestOnlyOverrides = {
  key?: string;
  fetchImpl?: typeof fetch;
};

export type IndexNowSubmitOptions = {
  timeoutMs?: number;
  maxUrls?: number;
  dedupeWindowMs?: number;
  /**
   * Seam eksplisit khusus unit test (`NODE_ENV === 'test'`).
   * Diabaikan sepenuhnya di jalur production agar `host`, `keyLocation`,
   * `endpoint`, `key`, dan `fetch` production tetap terkunci.
   */
  __testOnly?: IndexNowTestOnlyOverrides;
};

export type ArticleIndexSnapshot = Pick<
  Article,
  'slug' | 'status' | 'seo_no_index' | 'seo_canonical_url'
>;

export type PortfolioIndexSnapshot = Pick<
  PortfolioItem,
  'slug' | 'is_hidden' | 'seo_no_index' | 'seo_canonical_url'
>;

export type ServiceIndexSnapshot = Pick<
  ServiceItem,
  'slug' | 'seo_no_index' | 'seo_canonical_url'
>;

// Cache dedupe singkat di memori untuk menahan klik ganda / mutasi berulang cepat.
const recentSubmissions = new Map<string, number>();
const inFlightUrls = new Set<string>();

export function resetIndexNowDedupeCache(): void {
  recentSubmissions.clear();
  inFlightUrls.clear();
}

function isTestRuntime(): boolean {
  return process.env.NODE_ENV === 'test';
}

function pruneDedupeCache(now: number, windowMs: number): void {
  for (const [url, timestamp] of recentSubmissions.entries()) {
    if (now - timestamp >= windowMs) {
      recentSubmissions.delete(url);
    }
  }
  while (recentSubmissions.size > INDEXNOW_DEDUPE_MAX_ENTRIES) {
    const oldestKey = recentSubmissions.keys().next().value;
    if (oldestKey === undefined) break;
    recentSubmissions.delete(oldestKey);
  }
}

export function isIndexNowEnabled(rawKey: string | undefined = process.env.INDEXNOW_KEY): boolean {
  return getIndexNowKey(rawKey) !== null;
}

export function shouldInspectBeforeForIndexNow(): boolean {
  return isIndexNowEnabled() && isProductionIndexNowSiteConfigured();
}

/**
 * Mengunci host production IndexNow ke `https://yearbooksurabaya.com`.
 * - Jika `NEXT_PUBLIC_SITE_URL` kosong/unset -> valid (memakai production origin terkunci).
 * - Jika `NEXT_PUBLIC_SITE_URL` disetel ke host/skema lain (mis. localhost/staging) ->
 *   submission dilewati secara aman, tidak pernah diarahkan ke host lain.
 */
export function isProductionIndexNowSiteConfigured(
  rawSiteUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL,
): boolean {
  const trimmed = typeof rawSiteUrl === 'string' ? rawSiteUrl.trim() : '';
  if (!trimmed) return true;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  return (
    parsed.protocol === 'https:' &&
    parsed.host.toLowerCase() === INDEXNOW_PRODUCTION_HOST &&
    !parsed.username &&
    !parsed.password &&
    (parsed.pathname === '/' || parsed.pathname === '') &&
    !parsed.search &&
    !parsed.hash
  );
}

function isDisallowedPath(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  // File teknis `.txt` (key IndexNow `/{key}.txt`, robots.txt, llms.txt) bukan halaman publik.
  if (lower.endsWith('.txt')) return true;
  return DISALLOWED_PATH_PREFIXES.some(
    (prefix) => lower === prefix || lower.startsWith(`${prefix}/`),
  );
}

/**
 * Canonicalize dan percent-decode pathname secara bertahap sebelum validasi
 * agar path privat/teknis terenkode (mis. `/%61dmin`, `/%2561dmin`,
 * `/admin%2fsettings`, `/articles/%2e%2e/admin`, `/robots%2etxt`) selalu ditolak.
 */
function canonicalizePublicPathname(rawPathname: string): string | null {
  if (rawPathname.includes('\\') || /[\x00-\x1f\x7f]/.test(rawPathname)) {
    return null;
  }

  let current = rawPathname;
  let decodedPath = rawPathname;

  for (let pass = 0; pass < MAX_PERCENT_DECODE_PASSES; pass += 1) {
    const collapsedStage = current.replace(/\/+/g, '/');
    let resolvedStage: URL;
    try {
      resolvedStage = new URL(collapsedStage, INDEXNOW_PRODUCTION_ORIGIN);
    } catch {
      return null;
    }
    if (resolvedStage.origin !== INDEXNOW_PRODUCTION_ORIGIN) return null;

    const stagePath =
      resolvedStage.pathname.length > 1
        ? resolvedStage.pathname.replace(/\/+$/, '') || '/'
        : '/';
    if (isDisallowedPath(stagePath)) return null;

    let next: string;
    try {
      next = decodeURIComponent(current);
    } catch {
      return null;
    }

    if (next.includes('\\') || /[\x00-\x1f\x7f]/.test(next)) {
      return null;
    }

    decodedPath = next;
    if (next === current) {
      break;
    }
    if (pass === MAX_PERCENT_DECODE_PASSES - 1) {
      return null;
    }
    current = next;
  }

  const decodedSegments = decodedPath.split('/');
  if (decodedSegments.some((segment) => segment === '.' || segment === '..')) {
    return null;
  }

  const collapsedDecoded = decodedPath.replace(/\/+/g, '/');
  let finalUrl: URL;
  try {
    finalUrl = new URL(collapsedDecoded, INDEXNOW_PRODUCTION_ORIGIN);
  } catch {
    return null;
  }
  if (finalUrl.origin !== INDEXNOW_PRODUCTION_ORIGIN || finalUrl.search || finalUrl.hash) {
    return null;
  }

  const normalizedPath =
    finalUrl.pathname.length > 1
      ? finalUrl.pathname.replace(/\/+$/, '') || '/'
      : '/';

  if (isDisallowedPath(normalizedPath)) {
    return null;
  }

  try {
    if (isDisallowedPath(decodeURIComponent(normalizedPath))) {
      return null;
    }
  } catch {
    return null;
  }

  return normalizedPath;
}

/**
 * Selaras dengan `sitemap-entries.ts`: halaman dianggap indexable bila tidak
 * ditandai `seo_no_index` dan canonical-nya menunjuk ke path kanonisnya sendiri
 * di host production `yearbooksurabaya.com`.
 */
export function isIndexablePublicSeo(
  seo: SeoFields | null | undefined,
  pathname: string,
): boolean {
  const fields = seo ?? {};
  return (
    !fields.seo_no_index &&
    resolveCanonicalUrl(fields, pathname, INDEXNOW_PRODUCTION_ORIGIN) ===
      resolveCanonicalUrl({}, pathname, INDEXNOW_PRODUCTION_ORIGIN)
  );
}

function clampMaxUrls(maxUrls?: number): number {
  if (typeof maxUrls !== 'number' || !Number.isFinite(maxUrls)) {
    return INDEXNOW_MAX_URLS_PER_REQUEST;
  }
  return Math.max(1, Math.min(INDEXNOW_MAX_URLS_PER_REQUEST, Math.floor(maxUrls)));
}

/**
 * Normalisasi dan validasi daftar path/URL agar hanya URL kanonis publik
 * pada host production `yearbooksurabaya.com` yang dikirim ke IndexNow,
 * bebas duplikasi, bebas path privat (termasuk yang terenkode), dan terbatasi jumlahnya.
 */
function extractRawPathPart(trimmed: string): string {
  const withoutOrigin = trimmed.startsWith('/')
    ? trimmed
    : trimmed.replace(/^https?:\/\/[^/?#]*/i, '');
  return (withoutOrigin.split(/[?#]/)[0] || '/');
}

function hasRawDotSegment(rawPath: string): boolean {
  let current = rawPath;
  for (let pass = 0; pass < MAX_PERCENT_DECODE_PASSES; pass += 1) {
    if (current.split('/').some((segment) => segment === '.' || segment === '..')) {
      return true;
    }
    let next: string;
    try {
      next = decodeURIComponent(current);
    } catch {
      return true;
    }
    if (next === current) return false;
    current = next;
  }
  return true;
}

export function normalizeIndexNowUrls(
  inputs: readonly string[],
  options?: { maxUrls?: number },
): { origin: string; host: string; urlList: string[] } | null {
  if (!isProductionIndexNowSiteConfigured()) return null;

  const limit = clampMaxUrls(options?.maxUrls);
  const unique = new Set<string>();

  for (const rawInput of inputs) {
    if (unique.size >= limit) break;
    if (typeof rawInput !== 'string') continue;
    const trimmed = rawInput.trim();
    if (!trimmed || /[\x00-\x1f\x7f\\]/.test(trimmed)) continue;
    if (trimmed.startsWith('//')) continue;
    if (hasRawDotSegment(extractRawPathPart(trimmed))) continue;

    let parsed: URL;
    try {
      parsed = trimmed.startsWith('/')
        ? new URL(trimmed, INDEXNOW_PRODUCTION_ORIGIN)
        : new URL(trimmed);
    } catch {
      continue;
    }

    if (parsed.protocol !== 'https:' || parsed.origin !== INDEXNOW_PRODUCTION_ORIGIN) continue;
    if (parsed.username || parsed.password) continue;
    if (parsed.search) continue;

    const normalizedPath = canonicalizePublicPathname(parsed.pathname);
    if (!normalizedPath) continue;

    unique.add(`${INDEXNOW_PRODUCTION_ORIGIN}${normalizedPath}`);
  }

  return {
    origin: INDEXNOW_PRODUCTION_ORIGIN,
    host: INDEXNOW_PRODUCTION_HOST,
    urlList: Array.from(unique),
  };
}

export function buildIndexNowPayload(
  inputs: readonly string[],
  options?: { maxUrls?: number; __testOnly?: Pick<IndexNowTestOnlyOverrides, 'key'> },
): IndexNowPayload | null {
  const effectiveKey = isTestRuntime() && options?.__testOnly?.key !== undefined
    ? options.__testOnly.key
    : process.env.INDEXNOW_KEY;
  const key = getIndexNowKey(effectiveKey);
  if (!key) return null;

  const normalized = normalizeIndexNowUrls(inputs, {
    maxUrls: options?.maxUrls,
  });
  if (!normalized || normalized.urlList.length === 0) return null;

  return {
    host: INDEXNOW_PRODUCTION_HOST,
    key,
    keyLocation: getIndexNowKeyLocation(key),
    urlList: normalized.urlList,
  };
}

/**
 * Mengirim satu atau lebih URL publik kanonis ke endpoint resmi IndexNow
 * (`https://api.indexnow.org/indexnow`) dengan host terkunci ke `yearbooksurabaya.com`.
 *
 * Catatan arsitektur SEO:
 * - IndexNow bersifat independen dari Google Search Console (Google tidak
 *   menggunakan IndexNow; Google tetap mengandalkan `/sitemap.xml`, `/robots.txt`,
 *   canonical, dan internal linking).
 * - Mutasi AR tracker/object (`/api/admin/ar/*`) sengaja dikecualikan karena
 *   halaman publik `/ar-demo` merender HTML statis dan memuat target AR secara
 *   client-side dari `/api/ar-targets` (disallowed di `robots.txt`).
 * - Mutasi arsip lokal `logos` (`/api/admin/content/logos`) sengaja dikecualikan
 *   karena halaman publik merender logo dari `settings.logo_url` (`/api/admin/settings`).
 * - Kegagalan atau penonaktifan IndexNow tidak pernah menggagalkan mutasi CMS
 *   maupun invalidasi cache halaman publik.
 */
export async function submitIndexNowUrls(
  inputs: readonly string[],
  options: IndexNowSubmitOptions = {},
): Promise<IndexNowSubmitResult> {
  const testOverrides = isTestRuntime() ? options.__testOnly : undefined;
  const key = getIndexNowKey(
    testOverrides?.key !== undefined ? testOverrides.key : process.env.INDEXNOW_KEY,
  );
  if (!key) {
    return { ok: false, skipped: true, reason: 'disabled', submittedUrls: [] };
  }

  const normalized = normalizeIndexNowUrls(inputs, {
    maxUrls: options.maxUrls,
  });
  if (!normalized) {
    return { ok: false, skipped: true, reason: 'non_production_site_url', submittedUrls: [] };
  }
  if (normalized.urlList.length === 0) {
    return { ok: false, skipped: true, reason: 'no_valid_urls', submittedUrls: [] };
  }

  const dedupeWindowMs =
    typeof options.dedupeWindowMs === 'number' && Number.isFinite(options.dedupeWindowMs)
      ? Math.max(0, options.dedupeWindowMs)
      : INDEXNOW_DEDUPE_WINDOW_MS;

  const now = Date.now();
  let candidateUrls = normalized.urlList;

  if (dedupeWindowMs > 0) {
    pruneDedupeCache(now, dedupeWindowMs);
    candidateUrls = normalized.urlList.filter((url) => {
      if (inFlightUrls.has(url)) return false;
      const lastSent = recentSubmissions.get(url);
      return lastSent === undefined || now - lastSent >= dedupeWindowMs;
    });
    if (candidateUrls.length === 0) {
      return { ok: false, skipped: true, reason: 'duplicate_recent', submittedUrls: [] };
    }
  }

  const payload: IndexNowPayload = {
    host: INDEXNOW_PRODUCTION_HOST,
    key,
    keyLocation: getIndexNowKeyLocation(key),
    urlList: candidateUrls,
  };

  const fetchImpl = testOverrides?.fetchImpl ?? globalThis.fetch;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
      ? options.timeoutMs
      : INDEXNOW_TIMEOUT_MS;

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  for (const url of candidateUrls) {
    inFlightUrls.add(url);
  }

  try {
    const response = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
      // Endpoint terkunci: jangan pernah mengikuti redirect ke host lain.
      redirect: 'error',
      signal: controller.signal,
    });

    if (response.status === 200 || response.status === 202) {
      if (dedupeWindowMs > 0) {
        const completedAt = Date.now();
        for (const url of candidateUrls) {
          recentSubmissions.set(url, completedAt);
        }
        pruneDedupeCache(completedAt, dedupeWindowMs);
      }
      return {
        ok: true,
        skipped: false,
        status: response.status,
        submittedUrls: candidateUrls,
      };
    }

    // Sengaja tidak mencatat payload atau key.
    console.warn('IndexNow submission rejected', {
      status: response.status,
      urlCount: candidateUrls.length,
    });
    return {
      ok: false,
      skipped: false,
      reason: 'http_error',
      status: response.status,
      submittedUrls: candidateUrls,
    };
  } catch (error) {
    const isAbort =
      timedOut ||
      (error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError'));
    console.warn('IndexNow submission failed', {
      reason: isAbort ? 'timeout' : 'network_error',
      urlCount: candidateUrls.length,
    });
    return {
      ok: false,
      skipped: false,
      reason: isAbort ? 'timeout' : 'network_error',
      submittedUrls: candidateUrls,
    };
  } finally {
    clearTimeout(timer);
    for (const url of candidateUrls) {
      inFlightUrls.delete(url);
    }
  }
}

const STATIC_PAGE_KEY_BY_PATH = new Map<string, StaticSeoPageKey>(
  STATIC_SEO_PAGES.map(({ key, pathname }) => [pathname, key]),
);

/**
 * Buang halaman statis yang tidak indexable menurut `page_seo` tersimpan. Bila
 * statusnya tidak bisa dibaca, semua halaman statis itu dibuang (fail-closed);
 * URL lain tetap dikirim.
 */
async function withoutNonIndexableStaticPages(urls: readonly string[]): Promise<readonly string[]> {
  const keyOf = (url: string) =>
    STATIC_PAGE_KEY_BY_PATH.get(url.replace(INDEXNOW_PRODUCTION_ORIGIN, '').replace(/\/+$/, ''));
  if (!urls.some(keyOf)) return urls;
  const pageSeo = await readPageSeoStrict().catch(() => null);
  return urls.filter((url) => {
    const key = keyOf(url);
    return !key || (pageSeo !== null && isIndexablePublicSeo(pageSeo[key], `/${key}`));
  });
}

/**
 * Jadwalkan notifikasi IndexNow secara non-blocking setelah mutasi admin berhasil.
 * Menggunakan Next.js `after()` di runtime server, dan jatuh ke eksekusi
 * asynchronous aman di luar request scope (mis. unit test).
 *
 * `inputs` boleh berupa fungsi async bila daftar URL butuh data tambahan
 * (mis. apakah `/articles` masih indexable). Fungsi itu hanya dijalankan saat
 * IndexNow aktif, di dalam `after()`; kegagalannya membatalkan notifikasi.
 *
 * Semua pemicu lewat sini, jadi status noindex `page_seo` diperiksa di satu
 * tempat. `staticPagesVerified` hanya untuk simpan `page_seo` sendiri, yang
 * sudah membandingkan status lama dan baru dan perlu mengirim halaman yang baru
 * di-noindex.
 */
export function notifyIndexNow(
  inputs: readonly string[] | (() => Promise<readonly string[]>),
  options?: IndexNowSubmitOptions & { staticPagesVerified?: boolean },
): void {
  const testOverrides = isTestRuntime() ? options?.__testOnly : undefined;
  const effectiveKey =
    testOverrides?.key !== undefined ? testOverrides.key : process.env.INDEXNOW_KEY;
  if (
    !isIndexNowEnabled(effectiveKey) ||
    !isProductionIndexNowSiteConfigured() ||
    (typeof inputs !== 'function' && inputs.length === 0)
  ) {
    return;
  }

  const task = async () => {
    try {
      const requested = typeof inputs === 'function' ? await inputs() : inputs;
      const urls = options?.staticPagesVerified ? requested : await withoutNonIndexableStaticPages(requested);
      if (urls.length === 0) return;
      await submitIndexNowUrls(urls, options);
    } catch {
      // Sengaja tidak mencatat detail error (bisa memuat data internal/key).
      console.warn('IndexNow notification skipped');
    }
  };

  try {
    after(task);
  } catch {
    void task().catch(() => undefined);
  }
}

// ---------------------------------------------------------------------------
// Pembentuk daftar URL publik per entitas CMS
// ---------------------------------------------------------------------------

/**
 * `listIndexable` mencerminkan status `/articles` setelah mutasi: halaman
 * daftar di-noindex saat belum ada artikel terbit (`hasPublishedArticles`),
 * sehingga `/articles` hanya dikirim bila nilainya `true`.
 */
export function buildArticleIndexNowUrls(change: {
  before?: Partial<ArticleIndexSnapshot> | null;
  after?: Partial<ArticleIndexSnapshot> | null;
  listIndexable: boolean;
}): string[] {
  const beforePublic = change.before?.status === 'published';
  const afterPublic = change.after?.status === 'published';
  if (!beforePublic && !afterPublic) return [];

  const urls: string[] = change.listIndexable ? ['/articles'] : [];
  if (
    beforePublic &&
    change.before?.slug &&
    isIndexablePublicSeo(change.before, `/articles/${change.before.slug}`)
  ) {
    urls.push(`/articles/${change.before.slug}`);
  }
  if (
    afterPublic &&
    change.after?.slug &&
    isIndexablePublicSeo(change.after, `/articles/${change.after.slug}`)
  ) {
    urls.push(`/articles/${change.after.slug}`);
  }
  return Array.from(new Set(urls));
}

/**
 * Kontrak: `before`/`after` harus status yang terbukti (baris tersimpan atau
 * hasil RETURNING), bukan hasil tebakan. Pemanggil yang tidak mengetahui
 * status sebelumnya wajib mengirim `before: null`, sehingga URL detail lama
 * tidak dikirim. Menyembunyikan entri diperlakukan sama dengan penghapusan.
 * Flag `is_hidden` yang tidak diketahui (undefined) dianggap tidak publik;
 * data lokal wajib dimaterialisasi dulu (`withMaterializedVisibility`).
 */
export function buildPortfolioIndexNowUrls(change: {
  before?: Partial<PortfolioIndexSnapshot> | null;
  after?: Partial<PortfolioIndexSnapshot> | null;
}): string[] {
  // Fail-closed: hanya `is_hidden === false` yang terbukti dianggap publik.
  const beforePublic = isPortfolioProvenPublic(change.before);
  const afterPublic = isPortfolioProvenPublic(change.after);
  if (!beforePublic && !afterPublic) return [];

  const urls: string[] = ['/', '/portfolio'];
  if (
    beforePublic &&
    change.before?.slug &&
    isIndexablePublicSeo(change.before, `/portfolio/${change.before.slug}`)
  ) {
    urls.push(`/portfolio/${change.before.slug}`);
  }
  if (
    afterPublic &&
    change.after?.slug &&
    isIndexablePublicSeo(change.after, `/portfolio/${change.after.slug}`)
  ) {
    urls.push(`/portfolio/${change.after.slug}`);
  }
  return Array.from(new Set(urls));
}

export function buildServiceIndexNowUrls(change: {
  before?: Partial<ServiceIndexSnapshot> | null;
  after?: Partial<ServiceIndexSnapshot> | null;
}): string[] {
  if (!change.before && !change.after) return [];

  const urls: string[] = ['/', '/services', '/contact'];
  if (
    change.before?.slug &&
    isIndexablePublicSeo(change.before, `/services/${change.before.slug}`)
  ) {
    urls.push(`/services/${change.before.slug}`);
  }
  if (
    change.after?.slug &&
    isIndexablePublicSeo(change.after, `/services/${change.after.slug}`)
  ) {
    urls.push(`/services/${change.after.slug}`);
  }
  return Array.from(new Set(urls));
}

export function buildPublicPagesIndexNowUrls(
  paths: readonly string[],
  options?: { beforeHomepageSeo?: SeoFields | null; homepageSeo?: SeoFields | null },
): string[] {
  const urls: string[] = [];
  for (const path of paths) {
    if (path === '/' && (options?.homepageSeo || options?.beforeHomepageSeo)) {
      const beforeIndexable = options.beforeHomepageSeo
        ? isIndexablePublicSeo(options.beforeHomepageSeo, '/')
        : false;
      const afterIndexable = options.homepageSeo
        ? isIndexablePublicSeo(options.homepageSeo, '/')
        : false;
      if (!beforeIndexable && !afterIndexable) {
        continue;
      }
    }
    urls.push(path);
  }
  return Array.from(new Set(urls));
}

/**
 * Halaman statis yang metadata publiknya benar-benar berubah akibat simpan
 * `page_seo`. Yang dibandingkan adalah metadata hasil render, sehingga mengisi
 * nilai yang sama dengan fallback kode tidak dianggap perubahan. Masuk/keluar
 * noindex tetap dikirim; halaman yang tetap tidak indexable dilewati.
 * `articlesListIndexable`: lihat `buildArticleIndexNowUrls`.
 */
export function buildPageSeoIndexNowUrls(change: {
  before: unknown;
  after: unknown;
  articlesListIndexable: boolean;
}): string[] {
  const before = parsePageSeoMap(change.before);
  const after = parsePageSeoMap(change.after);
  return STATIC_SEO_PAGES.filter(({ key, pathname }) => {
    if (key === 'articles' && !change.articlesListIndexable) return false;
    if (!isIndexablePublicSeo(before[key], pathname) && !isIndexablePublicSeo(after[key], pathname)) return false;
    return !hasDeepEqualJson(
      buildStaticPageMetadata(key, before[key], INDEXNOW_PRODUCTION_ORIGIN),
      buildStaticPageMetadata(key, after[key], INDEXNOW_PRODUCTION_ORIGIN),
    );
  }).map(({ pathname }) => pathname);
}

function canonicalizeForEquality(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalizeForEquality);
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entryValue]) => entryValue !== undefined)
      .sort(([a], [b]) => a.localeCompare(b));
    return Object.fromEntries(
      entries.map(([key, entryValue]) => [key, canonicalizeForEquality(entryValue)]),
    );
  }
  return value;
}

export function hasDeepEqualJson(a: unknown, b: unknown): boolean {
  try {
    return JSON.stringify(canonicalizeForEquality(a)) === JSON.stringify(canonicalizeForEquality(b));
  } catch {
    return false;
  }
}
