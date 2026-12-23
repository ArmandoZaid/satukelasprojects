import type { Metadata } from 'next';
import type { PageSeoMap, SeoFields, StaticSeoPageKey } from '@/types';
import { isUploadedMediaUrl } from './about-studio-image';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, DEFAULT_SITE_URL, resolveSiteUrl } from './seo';

export const STATIC_SEO_PAGE_KEYS = [
  'about',
  'contact',
  'services',
  'portfolio',
  'articles',
  'ar-demo',
] as const satisfies readonly StaticSeoPageKey[];

export const PRODUCTION_CANONICAL_ORIGIN = DEFAULT_SITE_URL;

export const PAGE_SEO_LIMITS = {
  seo_title: 70,
  seo_description: 170,
  seo_keywords: 300,
  seo_canonical_url: 500,
  seo_image: 2048,
} as const;

const ALLOWED_SEO_FIELD_KEYS = new Set<keyof SeoFields>([
  'seo_title',
  'seo_description',
  'seo_keywords',
  'seo_canonical_url',
  'seo_image',
  'seo_no_index',
]);

const STATIC_SEO_PAGE_KEY_SET = new Set<string>(STATIC_SEO_PAGE_KEYS);
const PRIVATE_PATH_PREFIXES = ['/admin', '/api', '/yearbooks', '/_next'] as const;
const CONTROL_OR_WHITESPACE_REGEX = /[\s\\\u0000-\u001f\u007f]/u;

export interface StaticSeoPageDefinition {
  key: StaticSeoPageKey;
  pathname: `/${StaticSeoPageKey}`;
  label: string;
  summary: string;
  fallback: {
    seo_title: string;
    seo_description: string;
    seo_keywords: string;
    seo_image: string;
  };
}

export const STATIC_SEO_PAGES: readonly StaticSeoPageDefinition[] = [
  {
    key: 'about',
    pathname: '/about',
    label: 'Tentang Kami',
    summary: 'Profil studio, tim kreatif, dan pendekatan produksi Satukelas Projects.',
    fallback: {
      seo_title: 'Tentang Satukelas Projects | Vendor Buku Tahunan Surabaya',
      seo_description:
        'Profil Satukelas Projects, studio kreatif Surabaya yang memproduksi buku tahunan sekolah interaktif dengan AR, video profil, dan dokumentasi sekolah.',
      seo_keywords:
        'tentang satukelas projects, vendor buku tahunan surabaya, tim bts sekolah surabaya, studio kreatif surabaya',
      seo_image: DEFAULT_OG_IMAGE,
    },
  },
  {
    key: 'contact',
    pathname: '/contact',
    label: 'Kontak & Konsultasi',
    summary: 'Formulir konsultasi proyek, WhatsApp resmi, dan lokasi studio.',
    fallback: {
      seo_title: 'Konsultasi Buku Tahunan Sekolah Surabaya | Satukelas',
      seo_description:
        'Konsultasikan buku tahunan AR, video profil, atau dokumentasi wisuda dengan tim Satukelas Projects Surabaya. Diskusi konsep dan penawaran harga gratis.',
      seo_keywords:
        'kontak satukelas projects, vendor buku tahunan surabaya wa, harga bts surabaya, konsultasi buku tahunan surabaya',
      seo_image: DEFAULT_OG_IMAGE,
    },
  },
  {
    key: 'services',
    pathname: '/services',
    label: 'Layanan',
    summary: 'Katalog layanan buku tahunan AR, video profil, wisuda, dan branding sekolah.',
    fallback: {
      seo_title: 'Layanan Buku Tahunan AR & Video Profil Sekolah | Satukelas',
      seo_description:
        'Layanan buku tahunan sekolah dengan fitur AR, video profil sinematik, dokumentasi wisuda, photobooth, dan branding sekolah dari Satukelas Projects Surabaya.',
      seo_keywords:
        'buku tahunan sekolah surabaya, buku tahunan ar, video profil sekolah surabaya, cetak bts surabaya, photobooth wisuda, after movie pensi',
      seo_image: DEFAULT_OG_IMAGE,
    },
  },
  {
    key: 'portfolio',
    pathname: '/portfolio',
    label: 'Portofolio',
    summary: 'Arsip karya buku tahunan, video profil, after movie, dan wisuda sekolah.',
    fallback: {
      seo_title: 'Portofolio Buku Tahunan & Video Sekolah Surabaya | Satukelas',
      seo_description:
        'Arsip karya buku tahunan sekolah dengan AR, video profil, after movie pensi, dan dokumentasi wisuda untuk sekolah di Surabaya dan Jawa Timur.',
      seo_keywords:
        'portofolio buku tahunan, contoh bts sekolah, yearbook surabaya, video profil sekolah jawa timur, after movie sekolah',
      seo_image: DEFAULT_OG_IMAGE,
    },
  },
  {
    key: 'articles',
    pathname: '/articles',
    label: 'Artikel & Panduan',
    summary: 'Daftar artikel, inspirasi konsep, dan panduan kepanitiaan buku tahunan.',
    fallback: {
      seo_title: 'Artikel & Panduan Buku Tahunan Sekolah | Satukelas Projects',
      seo_description:
        'Inspirasi konsep foto, tips kepanitiaan buku tahunan, panduan video profil sekolah, dan tren dokumentasi sekolah dari tim Satukelas Projects.',
      seo_keywords:
        'tips buku tahunan sekolah, panduan bts sekolah, tema foto buku tahunan, ide yearbook angkatan, vendor buku tahunan surabaya',
      seo_image: DEFAULT_OG_IMAGE,
    },
  },
  {
    key: 'ar-demo',
    pathname: '/ar-demo',
    label: 'Demo WebAR',
    summary: 'Halaman percobaan pemindaian Augmented Reality buku tahunan langsung di browser.',
    fallback: {
      seo_title: 'Demo WebAR Buku Tahunan Sekolah | Satukelas Projects',
      seo_description:
        'Coba fitur Augmented Reality buku tahunan sekolah Satukelas Projects: pindai foto target langsung dari browser ponsel tanpa memasang aplikasi.',
      seo_keywords:
        'demo webar buku tahunan, augmented reality sekolah, coba ar buku tahunan, mindar yearbook surabaya',
      seo_image: DEFAULT_OG_IMAGE,
    },
  },
] as const;

export const STATIC_SEO_PAGES_BY_KEY: Record<StaticSeoPageKey, StaticSeoPageDefinition> = Object.fromEntries(
  STATIC_SEO_PAGES.map((page) => [page.key, page]),
) as Record<StaticSeoPageKey, StaticSeoPageDefinition>;

export function createEmptySeoFields(): Required<SeoFields> {
  return {
    seo_title: '',
    seo_description: '',
    seo_keywords: '',
    seo_canonical_url: '',
    seo_image: '',
    seo_no_index: false,
  };
}

export const INITIAL_PAGE_SEO: PageSeoMap = {
  about: createEmptySeoFields(),
  contact: createEmptySeoFields(),
  services: createEmptySeoFields(),
  portfolio: createEmptySeoFields(),
  articles: createEmptySeoFields(),
  'ar-demo': createEmptySeoFields(),
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isPrivatePath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return PRIVATE_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

function normalizeCanonicalPathname(pathname: string): string {
  if (pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

/**
 * Pathname publik yang sudah di-decode dan dinormalisasi, atau `null` bila
 * encoding rusak, ter-encode ganda, memuat segmen titik, atau mengarah ke path
 * privat. Lebih ketat daripada decode bertahap di `indexnow.ts`: sisa `%`
 * setelah satu kali decode langsung ditolak, jadi tidak ada lapisan tersembunyi.
 */
function resolvePublicPath(rawPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  if (/[%\\?#\u0000-\u001f\u007f]/u.test(decoded)) return null;
  const path = decoded.replace(/\/+/g, '/');
  if (path.split('/').some((segment) => segment === '.' || segment === '..') || isPrivatePath(path)) return null;
  return new URL(path, PRODUCTION_CANONICAL_ORIGIN).pathname;
}

/** Bagian path dari nilai root-relative atau URL origin production; `null` untuk host lain. */
function sitePath(value: string): string | null {
  if (value.startsWith('/')) return value;
  if (!value.toLowerCase().startsWith(PRODUCTION_CANONICAL_ORIGIN)) return null;
  const rest = value.slice(PRODUCTION_CANONICAL_ORIGIN.length);
  return rest === '' || rest.startsWith('/') ? rest || '/' : null;
}

export type FieldValidationResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

/**
 * Validasi override canonical URL:
 * - Kosong diperbolehkan (berarti canonical default self-referencing halaman).
 * - Host production terkunci ke `https://yearbooksurabaya.com`.
 * - Hanya menerima path root-relative (`/halaman`) atau URL origin production
 *   (`https://yearbooksurabaya.com/...`) tanpa query/hash, tanpa traversal, dan
 *   tidak mengarah ke path privat (`/admin`, `/api`, `/yearbooks`, `/_next`),
 *   termasuk bentuk ter-encode (`/%61dmin`).
 */
export function validateCanonicalUrl(rawValue: string): FieldValidationResult {
  const value = rawValue.trim();
  if (!value) return { ok: true, value: '' };

  if (value.length > PAGE_SEO_LIMITS.seo_canonical_url) {
    return {
      ok: false,
      error: `Canonical URL maksimal ${PAGE_SEO_LIMITS.seo_canonical_url} karakter.`,
    };
  }

  const rawPath = sitePath(value);
  if (CONTROL_OR_WHITESPACE_REGEX.test(value) || value.startsWith('//') || rawPath === null) {
    return {
      ok: false,
      error: `Host canonical terkunci ke ${PRODUCTION_CANONICAL_ORIGIN}. Isi path yang diawali '/' atau URL di host tersebut.`,
    };
  }

  if (value.includes('?') || value.includes('#')) {
    return {
      ok: false,
      error: 'Canonical URL tidak boleh menyertakan query string atau fragment (#).',
    };
  }

  const pathname = resolvePublicPath(rawPath);
  if (!pathname) {
    return {
      ok: false,
      error: 'Path canonical URL tidak valid atau mengarah ke path privat (/admin, /api, /yearbooks).',
    };
  }

  return {
    ok: true,
    value: `${PRODUCTION_CANONICAL_ORIGIN}${normalizeCanonicalPathname(pathname)}`,
  };
}

/**
 * Validasi URL gambar OG. Remote hanya keluaran persis `/api/admin/upload`
 * (bucket media publik proyek aplikasi atau `media/` di domain publik R2, sama
 * dengan foto Tentang); selain itu path lokal non-privat atau origin production.
 * Query dan fragment selalu ditolak agar URL bertoken tidak ikut terpublikasi.
 */
export function validateSeoImageUrl(rawValue: string): FieldValidationResult {
  const value = rawValue.trim();
  if (!value) return { ok: true, value: '' };

  if (value.length > PAGE_SEO_LIMITS.seo_image) {
    return {
      ok: false,
      error: `URL gambar OG maksimal ${PAGE_SEO_LIMITS.seo_image} karakter.`,
    };
  }

  if (value.includes('?') || value.includes('#')) {
    return {
      ok: false,
      error: 'URL gambar OG tidak boleh menyertakan query string atau fragment (#).',
    };
  }

  if (isUploadedMediaUrl(value)) return { ok: true, value };

  const rawPath = sitePath(value);
  if (CONTROL_OR_WHITESPACE_REGEX.test(value) || value.startsWith('//') || rawPath === null) {
    return {
      ok: false,
      error:
        "URL gambar OG harus berupa media unggahan Satukelas, gambar di domain utama, atau path lokal yang diawali '/'.",
    };
  }

  if (!resolvePublicPath(rawPath)) {
    return {
      ok: false,
      error: 'Path gambar OG tidak valid atau mengarah ke path privat (/admin, /api, /yearbooks).',
    };
  }

  return { ok: true, value };
}

export type PageSeoValidationResult =
  | { ok: true; data: PageSeoMap }
  | { ok: false; error: string };

export function validatePageSeoPayload(input: unknown): PageSeoValidationResult {
  if (!isRecord(input)) {
    return { ok: false, error: 'Format data SEO halaman tidak valid. Payload harus berupa objek JSON.' };
  }

  for (const key of Object.keys(input)) {
    if (!STATIC_SEO_PAGE_KEY_SET.has(key)) {
      return { ok: false, error: `Kunci halaman SEO tidak dikenal: "${key}".` };
    }
  }

  const normalized = {} as PageSeoMap;

  for (const pageKey of STATIC_SEO_PAGE_KEYS) {
    const rawEntry = input[pageKey];
    // PUT mengganti seluruh map: halaman yang terlewat akan ikut dikosongkan.
    if (rawEntry === undefined) {
      return { ok: false, error: `Data SEO halaman "/${pageKey}" tidak disertakan. Kirim keenam halaman sekaligus.` };
    }

    if (!isRecord(rawEntry)) {
      return {
        ok: false,
        error: `Konfigurasi SEO untuk halaman "/${pageKey}" harus berupa objek JSON.`,
      };
    }

    for (const fieldKey of Object.keys(rawEntry)) {
      if (!ALLOWED_SEO_FIELD_KEYS.has(fieldKey as keyof SeoFields)) {
        return {
          ok: false,
          error: `Field SEO tidak dikenal pada halaman "/${pageKey}": "${fieldKey}".`,
        };
      }
    }

    const entry = createEmptySeoFields();
    const textFields: Array<['seo_title' | 'seo_description' | 'seo_keywords', string]> = [
      ['seo_title', 'Judul SEO'],
      ['seo_description', 'Deskripsi SEO'],
      ['seo_keywords', 'Kata kunci SEO'],
    ];

    for (const [field, label] of textFields) {
      const value = rawEntry[field];
      if (value === undefined) continue;
      if (typeof value !== 'string') {
        return {
          ok: false,
          error: `${label} pada halaman "/${pageKey}" harus berupa teks.`,
        };
      }
      const trimmed = value.trim();
      if (trimmed.length > PAGE_SEO_LIMITS[field]) {
        return {
          ok: false,
          error: `${label} pada halaman "/${pageKey}" maksimal ${PAGE_SEO_LIMITS[field]} karakter.`,
        };
      }
      entry[field] = trimmed;
    }

    if (rawEntry.seo_canonical_url !== undefined) {
      if (typeof rawEntry.seo_canonical_url !== 'string') {
        return {
          ok: false,
          error: `Canonical URL pada halaman "/${pageKey}" harus berupa teks.`,
        };
      }
      const canonical = validateCanonicalUrl(rawEntry.seo_canonical_url);
      if (!canonical.ok) {
        return { ok: false, error: `Halaman "/${pageKey}": ${canonical.error}` };
      }
      entry.seo_canonical_url = canonical.value;
    }

    if (rawEntry.seo_image !== undefined) {
      if (typeof rawEntry.seo_image !== 'string') {
        return {
          ok: false,
          error: `URL gambar OG pada halaman "/${pageKey}" harus berupa teks.`,
        };
      }
      const image = validateSeoImageUrl(rawEntry.seo_image);
      if (!image.ok) {
        return { ok: false, error: `Halaman "/${pageKey}": ${image.error}` };
      }
      entry.seo_image = image.value;
    }

    if (rawEntry.seo_no_index !== undefined) {
      if (typeof rawEntry.seo_no_index !== 'boolean') {
        return {
          ok: false,
          error: `Pengaturan noindex pada halaman "/${pageKey}" harus berupa boolean.`,
        };
      }
      entry.seo_no_index = rawEntry.seo_no_index;
    }

    normalized[pageKey] = entry;
  }

  return { ok: true, data: normalized };
}

export function sanitizePageSeoEntry(input: unknown): Required<SeoFields> {
  const clean = createEmptySeoFields();
  if (!isRecord(input)) return clean;

  if (typeof input.seo_title === 'string') {
    clean.seo_title = input.seo_title.trim().slice(0, PAGE_SEO_LIMITS.seo_title);
  }
  if (typeof input.seo_description === 'string') {
    clean.seo_description = input.seo_description.trim().slice(0, PAGE_SEO_LIMITS.seo_description);
  }
  if (typeof input.seo_keywords === 'string') {
    clean.seo_keywords = input.seo_keywords.trim().slice(0, PAGE_SEO_LIMITS.seo_keywords);
  }
  if (typeof input.seo_canonical_url === 'string') {
    const canonical = validateCanonicalUrl(input.seo_canonical_url);
    clean.seo_canonical_url = canonical.ok ? canonical.value : '';
  }
  if (typeof input.seo_image === 'string') {
    const image = validateSeoImageUrl(input.seo_image);
    clean.seo_image = image.ok ? image.value : '';
  }
  if (typeof input.seo_no_index === 'boolean') {
    clean.seo_no_index = input.seo_no_index;
  }

  return clean;
}

export function parsePageSeoMap(input: unknown): PageSeoMap {
  const source = isRecord(input) ? input : {};
  const result = {} as PageSeoMap;
  for (const key of STATIC_SEO_PAGE_KEYS) {
    result[key] = sanitizePageSeoEntry(source[key]);
  }
  return result;
}

export function buildStaticPageMetadata(
  key: StaticSeoPageKey,
  cmsFields?: SeoFields,
  siteUrl = resolveSiteUrl(),
): Metadata {
  const definition = STATIC_SEO_PAGES_BY_KEY[key];
  const safe = sanitizePageSeoEntry(cmsFields);

  return buildSeoMetadata({
    seo: {
      seo_title: safe.seo_title || definition.fallback.seo_title,
      seo_description: safe.seo_description || definition.fallback.seo_description,
      seo_keywords: safe.seo_keywords || definition.fallback.seo_keywords,
      seo_canonical_url: safe.seo_canonical_url || undefined,
      seo_image: safe.seo_image || undefined,
      seo_no_index: safe.seo_no_index,
    },
    fallback: {
      title: definition.fallback.seo_title,
      description: definition.fallback.seo_description,
      image: definition.fallback.seo_image,
    },
    siteUrl,
    pathname: definition.pathname,
  });
}

export function hasCustomPageSeo(fields: SeoFields | undefined): boolean {
  if (!fields) return false;
  return Boolean(
    fields.seo_title?.trim() ||
    fields.seo_description?.trim() ||
    fields.seo_keywords?.trim() ||
    fields.seo_canonical_url?.trim() ||
    fields.seo_image?.trim() ||
    fields.seo_no_index,
  );
}
