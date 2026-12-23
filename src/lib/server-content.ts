import 'server-only';
import { cache } from 'react';
import { INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LOGOS, INITIAL_PORTFOLIO, INITIAL_PORTFOLIO_CATEGORIES, INITIAL_SERVICES, INITIAL_SETTINGS, INITIAL_TESTIMONIALS } from './data/mock-data';
import { readLocalContent } from './local-content-store';
import { createPublicSupabaseClient, isServerSupabaseConfigured } from './supabase/server';
import type { Article, HomePageContent, LogoAsset, PageSeoMap, PortfolioCategory, PortfolioItem, SeoFields, ServiceItem, SiteSettings, StaticSeoPageKey, Testimonial } from '@/types';
import { parseHomepageContent } from './homepage-content';
import { INITIAL_PAGE_SEO, parsePageSeoMap } from './page-seo';
import { publicPortfolioCategories } from './portfolio-category-merge';
import { PUBLIC_SERVICE_SERVER_SELECT, toPublicService } from './public-services';
import { filterPublicPortfolio, isPortfolioPublic } from './portfolio-visibility';
import { toPublicSiteSettings } from './public-contact';

// Pembacaan konten publik untuk server component.
//
// Mode lokal (tanpa Supabase): baca `.satukelas-data/*.json`, fallback ke data
// bawaan `INITIAL_*`.
//
// Mode cloud: fail-closed. Error query, klien null, atau exception -> throw,
// sehingga revalidasi ISR yang gagal mempertahankan halaman valid terakhir dan
// build gagal terlihat, bukan diam-diam menampilkan data demo. Hasil kosong
// tetap kosong; slug tidak ada -> undefined (notFound). Hanya settings dan
// homepage tanpa baris yang memakai default bawaan (perilaku seed).
//
// Klien anon tanpa cookie dipakai agar halaman tetap bisa di-prerender.
// `cache()` menghapus duplikasi query antara generateMetadata dan page.

export class PublicContentError extends Error {
  constructor(table: string, cause?: unknown) {
    super(`Konten publik "${table}" gagal dibaca dari Supabase.`, { cause });
    this.name = 'PublicContentError';
  }
}

type QueryResult = { data: unknown; error: unknown };

function publicClient(table: string) {
  const supabase = createPublicSupabaseClient();
  if (!supabase) throw new PublicContentError(table, new Error('Klien Supabase publik tidak tersedia.'));
  return supabase;
}

async function runQuery<T>(table: string, query: (client: ReturnType<typeof publicClient>) => PromiseLike<QueryResult>): Promise<T | null> {
  let result: QueryResult;
  try {
    result = await query(publicClient(table));
  } catch (error) {
    throw error instanceof PublicContentError ? error : new PublicContentError(table, error);
  }
  if (result.error) throw new PublicContentError(table, result.error);
  return (result.data as T | null) ?? null;
}

async function readCloudList<T>(
  table: string,
  order?: { column: string; ascending: boolean },
  columns = '*',
): Promise<T[]> {
  const rows = await runQuery<T[]>(table, (client) => {
    const query = client.from(table).select(columns);
    return order ? query.order(order.column, { ascending: order.ascending }) : query;
  });
  return rows ?? [];
}

async function readCloudOne<T>(
  table: string,
  column: string,
  value: string,
  columns = '*',
): Promise<T | undefined> {
  const row = await runQuery<T>(table, (client) =>
    client.from(table).select(columns).eq(column, value).maybeSingle(),
  );
  return row ?? undefined;
}

export const getServerSiteSettings = cache(async (): Promise<SiteSettings> => {
  const settings = isServerSupabaseConfigured()
    ? (await readCloudOne<SiteSettings>('settings', 'id', 'default')) ?? INITIAL_SETTINGS
    : await readLocalContent('settings', INITIAL_SETTINGS);
  return toPublicSiteSettings(settings);
});

export const getServerLogos = cache(async (): Promise<LogoAsset[]> => {
  if (!isServerSupabaseConfigured()) return readLocalContent('logos', INITIAL_LOGOS);
  return readCloudList<LogoAsset>('logos', { column: 'created_at', ascending: true });
});

export const getServerServices = cache(async (): Promise<ServiceItem[]> => {
  const services = isServerSupabaseConfigured()
    ? await readCloudList<ServiceItem>('services', { column: 'created_at', ascending: true }, PUBLIC_SERVICE_SERVER_SELECT)
    : await readLocalContent('services', INITIAL_SERVICES);
  return services.map(toPublicService);
});

// Portofolio tersembunyi (`is_hidden`) tidak pernah keluar dari pembaca publik:
// difilter di query (dan oleh RLS `Public Read Portfolio`), lalu sekali lagi di
// aplikasi sebagai lapis kedua.
export const getServerPortfolio = cache(async (): Promise<PortfolioItem[]> => {
  if (!isServerSupabaseConfigured()) return filterPublicPortfolio(await readLocalContent('portfolio', INITIAL_PORTFOLIO));
  // Urutan sama dengan `getPortfolio()` di browser (tahun terbaru dulu).
  const rows = await runQuery<PortfolioItem[]>('portfolio', (client) =>
    client.from('portfolio').select('*').eq('is_hidden', false).order('year', { ascending: false }));
  return filterPublicPortfolio(rows ?? []);
});

export const getServerServiceBySlug = cache(async (slug: string): Promise<ServiceItem | undefined> => {
  const service = isServerSupabaseConfigured()
    ? await readCloudOne<ServiceItem>('services', 'slug', slug, PUBLIC_SERVICE_SERVER_SELECT)
    : (await readLocalContent('services', INITIAL_SERVICES)).find((item) => item.slug === slug);
  return service ? toPublicService(service) : undefined;
});

export const getServerPortfolioBySlug = cache(async (slug: string): Promise<PortfolioItem | undefined> => {
  const item = isServerSupabaseConfigured()
    ? (await runQuery<PortfolioItem>('portfolio', (client) =>
      client.from('portfolio').select('*').eq('slug', slug).eq('is_hidden', false).maybeSingle())) ?? undefined
    : (await readLocalContent('portfolio', INITIAL_PORTFOLIO)).find((entry) => entry.slug === slug);
  return isPortfolioPublic(item) ? item : undefined;
});

export const getServerArticles = cache(async (): Promise<Article[]> => {
  if (!isServerSupabaseConfigured()) {
    const localArticles = await readLocalContent('articles', INITIAL_ARTICLES);
    return localArticles
      .filter((article) => article.status === 'published')
      .sort((a, b) => (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at));
  }
  const rows = await runQuery<Article[]>('articles', (client) =>
    client.from('articles').select('*').eq('status', 'published').order('published_at', { ascending: false }));
  return rows ?? [];
});

export const getServerArticleBySlug = cache(async (slug: string): Promise<Article | undefined> => {
  const article = isServerSupabaseConfigured()
    ? await readCloudOne<Article>('articles', 'slug', slug)
    : (await readLocalContent('articles', INITIAL_ARTICLES)).find((item) => item.slug === slug);
  return article?.status === 'published' ? article : undefined;
});

/** Isi kolom `content` baris homepage; `null` bila baris belum ada. Mode cloud saja. */
const getHomepageRow = cache(async (): Promise<Record<string, unknown> | null> => {
  const row = await runQuery<{ content?: unknown }>('homepage_content', (client) =>
    client.from('homepage_content').select('content').eq('id', 'default').maybeSingle());
  const content = row?.content;
  return content && typeof content === 'object' ? (content as Record<string, unknown>) : null;
});

export const getServerHomepageContent = cache(async (): Promise<HomePageContent> => {
  if (!isServerSupabaseConfigured()) {
    return parseHomepageContent(await readLocalContent('homepage', INITIAL_HOMEPAGE_CONTENT));
  }
  return parseHomepageContent((await getHomepageRow()) ?? INITIAL_HOMEPAGE_CONTENT);
});

export const getServerPageSeo = cache(async (): Promise<PageSeoMap> => {
  if (!isServerSupabaseConfigured()) {
    return parsePageSeoMap(await readLocalContent('page_seo', INITIAL_PAGE_SEO));
  }
  const row = await getHomepageRow();
  return parsePageSeoMap(row?.page_seo);
});

export const getServerPageSeoByKey = cache(async (key: StaticSeoPageKey): Promise<SeoFields> => {
  const pageSeo = await getServerPageSeo();
  return pageSeo[key];
});

export const getServerPortfolioCategories = cache(async (): Promise<PortfolioCategory[]> => {
  let stored: PortfolioCategory[] = [];
  if (isServerSupabaseConfigured()) {
    const row = await getHomepageRow();
    if (row && Array.isArray(row.portfolio_categories)) {
      stored = row.portfolio_categories as PortfolioCategory[];
    }
  } else {
    stored = await readLocalContent('portfolio_categories', INITIAL_PORTFOLIO_CATEGORIES);
  }
  return publicPortfolioCategories(stored, await getServerPortfolio());
});

export const getServerTestimonials = cache(async (): Promise<Testimonial[]> => {
  if (!isServerSupabaseConfigured()) return readLocalContent('testimonials', INITIAL_TESTIMONIALS);
  return readCloudList<Testimonial>('testimonials');
});
