'use client';

import {
  Article,
  PortfolioItem,
  PortfolioCategory,
  ServiceItem,
  Lead,
  Testimonial,
  SiteSettings,
  HomePageContent,
  LogoAsset,
  ArTracker,
  ArObject3D,
} from '@/types';
import {
  INITIAL_SETTINGS,
  INITIAL_SERVICES,
  INITIAL_PORTFOLIO,
  INITIAL_PORTFOLIO_CATEGORIES,
  INITIAL_TESTIMONIALS,
  INITIAL_HOMEPAGE_CONTENT,
  INITIAL_LOGOS,
  INITIAL_AR_TRACKERS,
  INITIAL_AR_OBJECTS,
} from './data/mock-data';
import { parseHomepageContent } from './homepage-content';
import { validPartnerInput } from './partners';
import { PUBLIC_SERVICE_SELECT, toPublicService } from './public-services';
import { withoutSqlNulls } from './public-contact';
import { createClient, isSupabaseConfigured } from './supabase/client';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';
import { mergePortfolioCategories } from './portfolio-category-merge';
import { filterPublicPortfolio } from './portfolio-visibility';

const LEGACY_ARTICLES_STORAGE_KEY = 'satukelas_articles';

const STORAGE_KEYS = {
  SETTINGS: 'satukelas_settings',
  SERVICES: 'satukelas_services',
  PORTFOLIO: 'satukelas_portfolio',
  PORTFOLIO_CATEGORIES: 'satukelas_portfolio_categories',
  TESTIMONIALS: 'satukelas_testimonials',
  HOMEPAGE: 'satukelas_homepage',
  LOGOS: 'satukelas_logos',
  AR_TRACKERS: 'satukelas_ar_trackers',
  AR_OBJECTS: 'satukelas_ar_objects',
};

export function clearLegacyArticlesCache() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LEGACY_ARTICLES_STORAGE_KEY);
  } catch {
    // Abaikan kegagalan akses localStorage pada mode privat/terbatas.
  }
}

// Helper safe localStorage access
function getLocal<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setLocal<T>(key: string, data: T) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Storage error', e);
  }
}

/**
 * Minta server merender ulang halaman publik setelah admin menyimpan konten
 * langsung ke Supabase dari browser. Simpan lewat /api/admin/* sudah memicu
 * revalidasi di server, jadi helper ini hanya dipakai untuk mutasi langsung.
 */
async function revalidatePublicPagesAfter(saved: boolean): Promise<boolean> {
  if (saved && typeof window !== 'undefined') {
    try {
      await fetch('/api/admin/revalidate', { method: 'POST' });
    } catch {
      // Revalidasi berkala tetap memperbarui halaman publik.
    }
  }
  return saved;
}

async function getLocalAdminContent<T>(resource: 'portfolio' | 'homepage' | 'logos' | 'testimonials' | 'portfolio_categories', fallback: T): Promise<T> {
  if (typeof window === 'undefined') {
    try {
      const { readLocalContent } = await import('./local-content-store');
      return await readLocalContent<T>(resource, fallback);
    } catch {
      return fallback;
    }
  }
  try {
    const response = await fetch(`/api/admin/content/${resource}`, { cache: 'no-store' });
    if (!response.ok) return fallback;
    return await response.json() as T;
  } catch {
    return fallback;
  }
}

class ApiValidationError extends Error {}

/**
 * Simpan konten admin lewat API lokal. Dengan `throwValidationError`, respons
 * 400 dilempar sebagai Error berisi pesan API agar bisa tampil di toast admin.
 */
async function saveLocalAdminContent<T>(
  resource: 'portfolio' | 'homepage' | 'logos' | 'testimonials' | 'portfolio_categories',
  data: T,
  { throwValidationError = false }: { throwValidationError?: boolean } = {},
): Promise<boolean> {
  if (typeof window === 'undefined') {
    if ((resource === 'portfolio' || resource === 'portfolio_categories' || resource === 'homepage') && isSupabaseConfigured()) return false;
    try {
      const { writeLocalContent } = await import('./local-content-store');
      await writeLocalContent(resource, data);
      return true;
    } catch {
      return false;
    }
  }
  try {
    const response = await fetch(`/api/admin/content/${resource}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok && response.status === 400 && throwValidationError) {
      throw new ApiValidationError(await readApiError(response, 'Data konten tidak valid.'));
    }
    return response.ok;
  } catch (error) {
    if (error instanceof ApiValidationError) throw error;
    return false;
  }
}

// -------------------------------------------------------------
// ARTICLES
// -------------------------------------------------------------
export async function getArticles(): Promise<Article[]> {
  clearLegacyArticlesCache();
  const response = await fetch('/api/admin/articles', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Gagal mengambil data artikel.'));
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Respons data artikel tidak valid.');
  }
  return data as Article[];
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug);
}

export async function addArticle(article: Omit<Article, 'id' | 'created_at' | 'updated_at'>): Promise<Article> {
  const response = await fetch('/api/admin/articles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(article),
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Artikel gagal disimpan.'));
  }
  return await response.json() as Article;
}

export async function updateArticle(id: string, updates: Partial<Article>): Promise<boolean> {
  const response = await fetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Artikel gagal disimpan.'));
  }
  return true;
}

export async function deleteArticle(id: string): Promise<boolean> {
  const response = await fetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Artikel gagal dihapus.'));
  }
  return true;
}

// -------------------------------------------------------------
// SETTINGS
// -------------------------------------------------------------
export async function getAdminSiteSettings(): Promise<SiteSettings> {
  const response = await fetch('/api/admin/settings', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Gagal mengambil pengaturan website.'));
  }
  const data: unknown = await response.json();
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Respons pengaturan website tidak valid.');
  }
  return data as SiteSettings;
}

/**
 * Pembaca settings legacy (bukan jalur Admin CMS: admin memakai
 * `getAdminSiteSettings()`; publik memakai `getServerSiteSettings()`).
 *
 * Mode cloud fail-closed: error Supabase dilempar, bukan jatuh diam-diam ke
 * cache browser/default. SQL `NULL` dinormalkan ke string kosong.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (!supabase) throw new Error('Pengaturan situs gagal dibaca.');
    const { data, error } = await supabase.from('settings').select('*').eq('id', 'default').maybeSingle();
    if (error) throw new Error('Pengaturan situs gagal dibaca.');
    return data ? withoutSqlNulls(data as SiteSettings) : INITIAL_SETTINGS;
  }
  if (typeof window === 'undefined') {
    try {
      const { readLocalContent } = await import('./local-content-store');
      return await readLocalContent<SiteSettings>('settings', INITIAL_SETTINGS);
    } catch {
      return INITIAL_SETTINGS;
    }
  }
  return getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
}

export async function saveSiteSettings(settings: Partial<SiteSettings>): Promise<SiteSettings | boolean> {
  const response = await fetch('/api/admin/settings', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Pengaturan gagal disimpan.'));
  }
  let nextSettings: SiteSettings | null = null;
  try {
    const body = await response.json() as { settings?: SiteSettings };
    if (body && typeof body === 'object' && !Array.isArray(body) && body.settings) {
      nextSettings = body.settings;
    }
  } catch {
    // Abaikan bila respons tidak memiliki body JSON.
  }
  const cached = getLocal<SiteSettings | null>(STORAGE_KEYS.SETTINGS, null);
  setLocal(STORAGE_KEYS.SETTINGS, { ...(cached ?? INITIAL_SETTINGS), ...(nextSettings ?? settings) });
  return nextSettings ?? true;
}

// -------------------------------------------------------------
// SERVICES
// -------------------------------------------------------------
export async function getServices(): Promise<ServiceItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (!supabase) throw new Error('Layanan gagal dibaca.');
    const { data, error } = await supabase
      .from('services')
      .select(PUBLIC_SERVICE_SELECT)
      .order('created_at', { ascending: true });
    if (error || !data) throw new Error('Layanan gagal dibaca.');
    return data.map(toPublicService) as ServiceItem[];
  }

  if (typeof window !== 'undefined') {
    try {
      const response = await fetch('/api/services', { cache: 'no-store' });
      if (response.ok) {
        const data: unknown = await response.json();
        if (Array.isArray(data)) {
          return data.map(toPublicService) as ServiceItem[];
        }
      }
    } catch {
      // Lanjutkan ke fallback lokal tanpa kolom harga.
    }
    return getLocal<ServiceItem[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES).map(toPublicService) as ServiceItem[];
  }

  try {
    const { readLocalContent } = await import('./local-content-store');
    const localServices = await readLocalContent<ServiceItem[]>('services', INITIAL_SERVICES);
    if (Array.isArray(localServices)) {
      return localServices.map(toPublicService) as ServiceItem[];
    }
  } catch {
    // Fallback ke data bawaan tanpa starting_price.
  }

  return INITIAL_SERVICES.map(toPublicService) as ServiceItem[];
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | undefined> {
  const services = await getServices();
  return services.find(s => s.slug === slug);
}

/**
 * Daftar layanan lengkap (termasuk `starting_price`) untuk admin, selalu dari
 * `/api/admin/services` dengan autentikasi admin.
 */
export async function getAdminServices(): Promise<ServiceItem[]> {
  const response = await fetch('/api/admin/services', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Gagal mengambil data layanan.'));
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Respons data layanan tidak valid.');
  }
  return data as ServiceItem[];
}

export async function saveServices(services: ServiceItem[]): Promise<boolean> {
  try {
    const response = await fetch('/api/admin/services', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(services),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function addServiceItem(item: Omit<ServiceItem, 'id'>): Promise<ServiceItem> {
  const response = await fetch('/api/admin/services', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Layanan gagal disimpan.'));
  }
  return await response.json() as ServiceItem;
}

export async function updateServiceItem(id: string, updates: Partial<ServiceItem>): Promise<boolean> {
  const response = await fetch(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Layanan gagal disimpan.'));
  }
  return true;
}

export async function deleteServiceItem(id: string): Promise<boolean> {
  const response = await fetch(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Layanan gagal dihapus.'));
  }
  return true;
}

// -------------------------------------------------------------
// PORTFOLIO
// -------------------------------------------------------------
/** Pembaca publik: portofolio tersembunyi (`is_hidden`) tidak pernah dikembalikan. */
export async function getPortfolio(): Promise<PortfolioItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (!supabase) throw new Error('Portofolio gagal dibaca.');
    const { data, error } = await supabase.from('portfolio').select('*').eq('is_hidden', false).order('year', { ascending: false });
    if (error || !data) throw new Error('Portofolio gagal dibaca.');
    return filterPublicPortfolio(data as PortfolioItem[]);
  }
  // Tanpa cache localStorage: data portofolio (bisa berisi entri tersembunyi) tidak
  // pernah disimpan di browser.
  return filterPublicPortfolio(await getLocalAdminContent<PortfolioItem[]>('portfolio', INITIAL_PORTFOLIO));
}

/**
 * Hapus cache portofolio lama di localStorage (versi sebelumnya menyimpan seluruh
 * katalog, termasuk entri tersembunyi, di browser admin).
 */
export function clearLegacyPortfolioCache() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.PORTFOLIO);
  } catch {
    // Abaikan kegagalan akses localStorage pada mode privat/terbatas.
  }
}

/** Bersihkan seluruh cache admin lama di browser (dipanggil saat masuk admin dan logout). */
export function clearLegacyAdminCaches() {
  clearLegacyArticlesCache();
  clearLegacyPortfolioCache();
}

/**
 * Pembaca admin: semua portofolio termasuk yang disembunyikan, lewat
 * `/api/admin/portfolio` (sesi admin; service role di server pada mode cloud).
 * Fail-closed di kedua mode: tidak pernah memakai cache browser atau data mock.
 */
export async function getAdminPortfolio(): Promise<PortfolioItem[]> {
  try {
    const response = await fetch('/api/admin/portfolio', { cache: 'no-store' });
    if (!response.ok) throw new Error('Portofolio gagal dibaca.');
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error('Portofolio gagal dibaca.');
    return data as PortfolioItem[];
  } catch {
    throw new Error('Portofolio gagal dibaca.');
  }
}

export async function getPortfolioBySlug(slug: string): Promise<PortfolioItem | undefined> {
  const list = await getPortfolio();
  return list.find(p => p.slug === slug);
}

export type PortfolioMutationResult =
  | { ok: true; item?: PortfolioItem; revalidationFailed: boolean; warning?: string }
  | { ok: false; error: string };

async function portfolioMutation(url: string, method: string, body: unknown, fallback: string): Promise<PortfolioMutationResult> {
  try {
    const response = await fetch(url, {
      method,
      cache: 'no-store',
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    let payload: Record<string, unknown> = {};
    try {
      const parsed: unknown = await response.json();
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) payload = parsed as Record<string, unknown>;
    } catch {
      payload = {};
    }
    if (!response.ok) {
      return { ok: false, error: typeof payload.error === 'string' ? payload.error : fallback };
    }
    const revalidationFailed = payload.revalidationFailed === true;
    return {
      ok: true,
      item: payload.item as PortfolioItem | undefined,
      revalidationFailed,
      ...(revalidationFailed ? { warning: typeof payload.warning === 'string' ? payload.warning : 'Halaman publik gagal diperbarui.' } : {}),
    };
  } catch {
    return { ok: false, error: fallback };
  }
}

const portfolioUrl = (id: string) => `/api/admin/portfolio/${encodeURIComponent(id)}`;

/** Buat portofolio baru (insert). Server membuat id/created_at dan default `is_hidden = false`. */
export function addPortfolioItem(item: Omit<PortfolioItem, 'id' | 'created_at'>): Promise<PortfolioMutationResult> {
  const { is_hidden: _hidden, ...fields } = item;
  void _hidden;
  return portfolioMutation('/api/admin/portfolio', 'POST', fields, 'Portofolio gagal disimpan.');
}

/**
 * Edit metadata per-field satu portofolio. Hanya field yang dikirim yang berubah;
 * `is_hidden`, `id`, dan `created_at` tidak pernah dikirim dari sini.
 */
export function updatePortfolioItem(id: string, updates: Partial<PortfolioItem>): Promise<PortfolioMutationResult> {
  const { is_hidden: _hidden, id: _id, created_at: _created, ...patch } = updates;
  void _hidden; void _id; void _created;
  return portfolioMutation(portfolioUrl(id), 'PATCH', patch, 'Portofolio gagal disimpan.');
}

/** Aksi visibilitas eksplisit: sembunyikan (`true`) atau tampilkan kembali (`false`) tanpa menghapus. */
export function setPortfolioItemHidden(id: string, hidden: boolean): Promise<PortfolioMutationResult> {
  return portfolioMutation(`${portfolioUrl(id)}/visibility`, 'PUT', { hidden }, 'Status portofolio gagal disimpan.');
}

export function deletePortfolioItem(id: string): Promise<PortfolioMutationResult> {
  return portfolioMutation(portfolioUrl(id), 'DELETE', undefined, 'Portofolio gagal dihapus.');
}

// -------------------------------------------------------------
// PORTFOLIO CATEGORIES
// -------------------------------------------------------------
export async function getPortfolioCategories(): Promise<PortfolioCategory[]> {
  let categories: PortfolioCategory[] = [];

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (!supabase) throw new Error('Kategori portofolio gagal dibaca.');
    const { data, error } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
    if (error) throw new Error('Kategori portofolio gagal dibaca.');
    if (data?.content && typeof data.content === 'object' && Array.isArray((data.content as Record<string, unknown>).portfolio_categories)) {
      categories = (data.content as Record<string, unknown>).portfolio_categories as PortfolioCategory[];
    }
  }

  if (!isSupabaseConfigured() && categories.length === 0) {
    const browserFallback = getLocal<PortfolioCategory[]>(STORAGE_KEYS.PORTFOLIO_CATEGORIES, INITIAL_PORTFOLIO_CATEGORIES);
    categories = await getLocalAdminContent<PortfolioCategory[]>('portfolio_categories', browserFallback);
  }

  // Also auto-discover any categories used in existing portfolio items
  let portfolioItems: PortfolioItem[] = [];
  try {
    portfolioItems = await getPortfolio();
  } catch {
    // If portfolio fetch fails during initialization, proceed with known categories
  }

  return mergePortfolioCategories(categories, portfolioItems);
}

export async function savePortfolioCategories(categories: PortfolioCategory[]): Promise<boolean> {
  const saved = await saveLocalAdminContent('portfolio_categories', categories);
  if (saved) setLocal(STORAGE_KEYS.PORTFOLIO_CATEGORIES, categories);
  return saved;
}

export async function addPortfolioCategory(input: { id?: string; label: string; description?: string }): Promise<PortfolioCategory> {
  const current = await getPortfolioCategories();
  const rawLabel = input.label.trim();
  if (!rawLabel) throw new Error('Nama kategori wajib diisi.');

  const slug = (input.id?.trim() || rawLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || `kategori-${Date.now()}`;

  const existingIndex = current.findIndex((c) => c.id === slug);
  if (existingIndex !== -1) {
    current[existingIndex] = {
      ...current[existingIndex],
      label: rawLabel,
      description: input.description ?? current[existingIndex].description,
    };
    const saved = await savePortfolioCategories(current);
    if (!saved) throw new Error('Kategori portofolio gagal disimpan.');
    return current[existingIndex];
  }

  const newCategory: PortfolioCategory = {
    id: slug,
    label: rawLabel,
    description: input.description,
    is_default: false,
  };

  const updated = [...current, newCategory];
  const saved = await savePortfolioCategories(updated);
  if (!saved) throw new Error('Kategori portofolio gagal disimpan.');
  return newCategory;
}

export async function deletePortfolioCategory(id: string): Promise<boolean> {
  const current = await getPortfolioCategories();
  const target = current.find((c) => c.id === id);
  if (target?.is_default) {
    throw new Error('Kategori bawaan tidak dapat dihapus.');
  }

  const filtered = current.filter((c) => c.id !== id);
  return savePortfolioCategories(filtered);
}

// -------------------------------------------------------------
// LEADS (Form Konsultasi / Inquiry)
// -------------------------------------------------------------
export type LeadSubmission = Omit<Lead, 'id' | 'created_at' | 'status'> & {
  /** Honeypot anti-spam; harus kosong untuk pengunjung manusia. */
  website?: string;
};

async function readApiError(response: Response, fallback: string): Promise<string> {
  try {
    const body = await response.json() as { error?: unknown };
    return typeof body.error === 'string' && body.error ? body.error : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Daftar lead untuk admin, selalu dari server (`/api/admin/leads`).
 * Hasil kosong dikembalikan apa adanya; kegagalan dilempar sebagai error,
 * tidak pernah diganti data contoh.
 */
export async function getLeads(): Promise<Lead[]> {
  const response = await fetch('/api/admin/leads', { cache: 'no-store' });
  if (!response.ok) throw new Error(await readApiError(response, 'Gagal mengambil data formulir konsultasi.'));
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error('Respons data formulir konsultasi tidak valid.');
  return data as Lead[];
}

/** Mengirim formulir konsultasi publik ke `POST /api/leads`. Gagal → error. */
export async function submitLead(lead: LeadSubmission): Promise<void> {
  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
  });
  if (!response.ok) throw new Error(await readApiError(response, 'Formulir belum terkirim.'));
}

export async function updateLeadStatus(id: string, status: Lead['status']): Promise<boolean> {
  const response = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return response.ok;
}

export async function deleteLead(id: string): Promise<boolean> {
  const response = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return response.ok;
}

// -------------------------------------------------------------
// TESTIMONIALS
// -------------------------------------------------------------
export async function getAdminTestimonials(): Promise<Testimonial[]> {
  const response = await fetch('/api/admin/testimonials', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Gagal mengambil data testimoni.'));
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Respons data testimoni tidak valid.');
  }
  return data as Testimonial[];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('testimonials').select('*');
      if (data && data.length > 0) return data as Testimonial[];
    }
  }
  const browserFallback = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
  return getLocalAdminContent<Testimonial[]>('testimonials', browserFallback);
}

export async function saveTestimonials(items: Testimonial[]): Promise<boolean> {
  const saved = await saveLocalAdminContent('testimonials', items);
  if (saved) setLocal(STORAGE_KEYS.TESTIMONIALS, items);
  return saved;
}

export async function addTestimonial(item: Omit<Testimonial, 'id'>): Promise<Testimonial> {
  const response = await fetch('/api/admin/testimonials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Testimoni gagal disimpan.'));
  }
  return await response.json() as Testimonial;
}

export async function updateTestimonial(id: string, updates: Partial<Testimonial>): Promise<boolean> {
  const response = await fetch(`/api/admin/testimonials/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (response.status === 404) return false;
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Testimoni gagal diperbarui.'));
  }
  return true;
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  const response = await fetch(`/api/admin/testimonials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (response.status === 404) return false;
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Testimoni gagal dihapus.'));
  }
  return true;
}

// -------------------------------------------------------------
// HOMEPAGE
// -------------------------------------------------------------
export async function getHomepageContent(): Promise<HomePageContent> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
      if (data && (data as { content?: unknown }).content) {
        return parseHomepageContent((data as { content: unknown }).content);
      }
    }
  }
  const browserFallback = getLocal<HomePageContent>(STORAGE_KEYS.HOMEPAGE, INITIAL_HOMEPAGE_CONTENT);
  const localAdmin = await getLocalAdminContent<HomePageContent>('homepage', browserFallback);
  return parseHomepageContent(localAdmin);
}

export async function saveHomepageContent(content: HomePageContent): Promise<boolean> {
  if (!validPartnerInput(content.partners ?? [])) return false;
  const parsed = parseHomepageContent(content);
  const saved = await saveLocalAdminContent('homepage', parsed, { throwValidationError: true });
  if (saved) setLocal(STORAGE_KEYS.HOMEPAGE, parsed);
  return saved;
}

// -------------------------------------------------------------
// LOGOS & BRAND ASSETS
// -------------------------------------------------------------
export async function getLogos(): Promise<LogoAsset[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('logos').select('*').order('created_at', { ascending: true });
      if (data && data.length > 0) return data as LogoAsset[];
    }
  }
  const browserFallback = getLocal<LogoAsset[]>(STORAGE_KEYS.LOGOS, INITIAL_LOGOS);
  return getLocalAdminContent<LogoAsset[]>('logos', browserFallback);
}

export async function saveLogos(logos: LogoAsset[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.LOGOS, logos);
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('logos').upsert(logos).select('id');
      return revalidatePublicPagesAfter(mutationAffectedExpectedRows(data, error, logos.map((l) => l.id)));
    }
  }
  return saveLocalAdminContent('logos', logos);
}

export async function createLogo(
  item: Omit<LogoAsset, 'id' | 'created_at' | 'updated_at'>
): Promise<LogoAsset | null> {
  const current = await getLogos();
  const now = new Date().toISOString();
  const id = `logo-${Date.now()}`;
  const newLogo: LogoAsset = {
    ...item,
    id,
    created_at: now,
    updated_at: now,
  };

  let nextLogos = [...current, newLogo];
  if (newLogo.is_active) {
    nextLogos = nextLogos.map((l) => ({
      ...l,
      is_active: l.id === id,
    }));
    await saveSiteSettings({
      logo_url: newLogo.image_url,
      logo_alt: newLogo.alt_text,
    });
  }

  const ok = await saveLogos(nextLogos);
  return ok ? newLogo : null;
}

export async function updateLogo(id: string, updates: Partial<LogoAsset>): Promise<boolean> {
  const current = await getLogos();
  const now = new Date().toISOString();
  let updatedLogo: LogoAsset | undefined;
  let nextLogos = current.map((item) => {
    if (item.id === id) {
      updatedLogo = { ...item, ...updates, updated_at: now };
      return updatedLogo;
    }
    return item;
  });

  if (updates.is_active) {
    nextLogos = nextLogos.map((l) => ({
      ...l,
      is_active: l.id === id,
    }));
  }

  const ok = await saveLogos(nextLogos);
  if (ok && updatedLogo && (updates.is_active || updates.image_url || updates.alt_text)) {
    if (updatedLogo.is_active) {
      await saveSiteSettings({
        logo_url: updatedLogo.image_url,
        logo_alt: updatedLogo.alt_text,
      });
    }
  }
  return ok;
}

export async function deleteLogo(id: string): Promise<boolean> {
  const current = await getLogos();
  const target = current.find((l) => l.id === id);
  if (!target) return false;

  const nextLogos = current.filter((l) => l.id !== id);
  if (target.is_active && nextLogos.length > 0) {
    nextLogos[0].is_active = true;
    await saveSiteSettings({
      logo_url: nextLogos[0].image_url,
      logo_alt: nextLogos[0].alt_text,
    });
  }
  return saveLogos(nextLogos);
}

export async function setActiveLogo(id: string): Promise<boolean> {
  const current = await getLogos();
  const target = current.find((l) => l.id === id);
  if (!target) return false;

  const nextLogos = current.map((l) => ({
    ...l,
    is_active: l.id === id,
    updated_at: l.id === id ? new Date().toISOString() : l.updated_at,
  }));

  const saved = await saveLogos(nextLogos);
  if (saved) {
    await saveSiteSettings({
      logo_url: target.image_url,
      logo_alt: target.alt_text,
    });
  }
  return saved;
}

// Reset data to default (helpful for testing)
export function resetToDemoData() {
  if (typeof window === 'undefined') return;
  clearLegacyArticlesCache();
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
  localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
  clearLegacyPortfolioCache();
  localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(INITIAL_TESTIMONIALS));
  localStorage.setItem(STORAGE_KEYS.HOMEPAGE, JSON.stringify(INITIAL_HOMEPAGE_CONTENT));
  localStorage.setItem(STORAGE_KEYS.LOGOS, JSON.stringify(INITIAL_LOGOS));
  localStorage.setItem(STORAGE_KEYS.AR_TRACKERS, JSON.stringify(INITIAL_AR_TRACKERS));
  localStorage.setItem(STORAGE_KEYS.AR_OBJECTS, JSON.stringify(INITIAL_AR_OBJECTS));
}

// ============================================================================
// AR TRACKER & OBJECT CLIENT DATA HELPERS
// ============================================================================

export async function getArTrackersClient(): Promise<ArTracker[]> {
  try {
    const res = await fetch('/api/admin/ar/trackers', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        setLocal(STORAGE_KEYS.AR_TRACKERS, data);
        return data;
      }
    }
  } catch {
    // fallback to local storage
  }
  return getLocal<ArTracker[]>(STORAGE_KEYS.AR_TRACKERS, INITIAL_AR_TRACKERS);
}

export async function saveArTrackersClient(items: ArTracker[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.AR_TRACKERS, items);
  return true;
}

export async function createArTrackerClient(tracker: Partial<ArTracker>): Promise<ArTracker> {
  try {
    const res = await fetch('/api/admin/ar/trackers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tracker),
    });
    if (res.ok) {
      const created = await res.json();
      const current = await getArTrackersClient();
      setLocal(STORAGE_KEYS.AR_TRACKERS, [...current, created]);
      return created;
    }
  } catch {
    // offline fallback
  }

  const current = getLocal<ArTracker[]>(STORAGE_KEYS.AR_TRACKERS, INITIAL_AR_TRACKERS);
  const now = new Date().toISOString();
  const fallbackTracker: ArTracker = {
    id: `tracker-${Date.now()}`,
    name: tracker.name || 'Tracker Baru',
    school_name: tracker.school_name || '',
    description: tracker.description || '',
    target_index: tracker.target_index ?? current.length,
    image_url: tracker.image_url || '/ar/card.png',
    mind_file_url: tracker.mind_file_url || '/ar/card.mind',
    aspect_ratio: tracker.aspect_ratio ?? 1.6,
    is_active: tracker.is_active ?? true,
    created_at: now,
    updated_at: now,
  };
  setLocal(STORAGE_KEYS.AR_TRACKERS, [...current, fallbackTracker]);
  return fallbackTracker;
}

export async function updateArTrackerClient(id: string, updates: Partial<ArTracker>): Promise<ArTracker | null> {
  try {
    const res = await fetch(`/api/admin/ar/trackers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const updated = await res.json();
      const current = await getArTrackersClient();
      const next = current.map((t) => (t.id === id ? updated : t));
      setLocal(STORAGE_KEYS.AR_TRACKERS, next);
      return updated;
    }
  } catch {
    // offline fallback
  }

  const current = getLocal<ArTracker[]>(STORAGE_KEYS.AR_TRACKERS, INITIAL_AR_TRACKERS);
  const index = current.findIndex((t) => t.id === id);
  if (index === -1) return null;
  const updated: ArTracker = { ...current[index], ...updates, updated_at: new Date().toISOString() };
  current[index] = updated;
  setLocal(STORAGE_KEYS.AR_TRACKERS, current);
  return updated;
}

export async function deleteArTrackerClient(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/admin/ar/trackers/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const current = await getArTrackersClient();
      setLocal(STORAGE_KEYS.AR_TRACKERS, current.filter((t) => t.id !== id));
      return true;
    }
  } catch {
    // offline fallback
  }

  const current = getLocal<ArTracker[]>(STORAGE_KEYS.AR_TRACKERS, INITIAL_AR_TRACKERS);
  setLocal(STORAGE_KEYS.AR_TRACKERS, current.filter((t) => t.id !== id));
  return true;
}

export async function getArObjectsClient(trackerId?: string): Promise<ArObject3D[]> {
  try {
    const url = trackerId ? `/api/admin/ar/objects?tracker_id=${trackerId}` : '/api/admin/ar/objects';
    const res = await fetch(url, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        return data;
      }
    }
  } catch {
    // fallback to local storage
  }

  const all = getLocal<ArObject3D[]>(STORAGE_KEYS.AR_OBJECTS, INITIAL_AR_OBJECTS);
  return trackerId ? all.filter((o) => o.tracker_id === trackerId) : all;
}

export async function createArObjectClient(obj: Partial<ArObject3D>): Promise<ArObject3D> {
  try {
    const res = await fetch('/api/admin/ar/objects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(obj),
    });
    if (res.ok) {
      const created = await res.json();
      const current = await getArObjectsClient();
      setLocal(STORAGE_KEYS.AR_OBJECTS, [...current, created]);
      return created;
    }
  } catch {
    // offline fallback
  }

  const current = getLocal<ArObject3D[]>(STORAGE_KEYS.AR_OBJECTS, INITIAL_AR_OBJECTS);
  const now = new Date().toISOString();
  const fallbackObj: ArObject3D = {
    id: `ar-obj-${Date.now()}`,
    tracker_id: obj.tracker_id || 'tracker-card-default',
    name: obj.name || 'Objek AR Baru',
    type: obj.type || 'video',
    asset_url: obj.asset_url || '/ar/sample-video.mp4',
    thumbnail_url: obj.thumbnail_url || '',
    scale: obj.scale || [1, 1, 1],
    position: obj.position || [0, 0, 0.05],
    rotation: obj.rotation || [0, 0, 0],
    auto_rotate: obj.auto_rotate || false,
    rotation_speed: obj.rotation_speed || 1.0,
    has_audio: obj.has_audio ?? true,
    audio_url: obj.audio_url || '',
    loop: obj.loop ?? true,
    is_active: obj.is_active ?? true,
    description: obj.description || '',
    created_at: now,
    updated_at: now,
  };
  setLocal(STORAGE_KEYS.AR_OBJECTS, [...current, fallbackObj]);
  return fallbackObj;
}

export async function updateArObjectClient(id: string, updates: Partial<ArObject3D>): Promise<ArObject3D | null> {
  try {
    const res = await fetch(`/api/admin/ar/objects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const updated = await res.json();
      const current = await getArObjectsClient();
      const next = current.map((o) => (o.id === id ? updated : o));
      setLocal(STORAGE_KEYS.AR_OBJECTS, next);
      return updated;
    }
  } catch {
    // offline fallback
  }

  const current = getLocal<ArObject3D[]>(STORAGE_KEYS.AR_OBJECTS, INITIAL_AR_OBJECTS);
  const index = current.findIndex((o) => o.id === id);
  if (index === -1) return null;
  const updated: ArObject3D = { ...current[index], ...updates, updated_at: new Date().toISOString() };
  current[index] = updated;
  setLocal(STORAGE_KEYS.AR_OBJECTS, current);
  return updated;
}

export async function deleteArObjectClient(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/admin/ar/objects/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const current = await getArObjectsClient();
      setLocal(STORAGE_KEYS.AR_OBJECTS, current.filter((o) => o.id !== id));
      return true;
    }
  } catch {
    // offline fallback
  }

  const current = getLocal<ArObject3D[]>(STORAGE_KEYS.AR_OBJECTS, INITIAL_AR_OBJECTS);
  setLocal(STORAGE_KEYS.AR_OBJECTS, current.filter((o) => o.id !== id));
  return true;
}

