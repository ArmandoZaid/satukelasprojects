import 'server-only';
import { cache } from 'react';
import { INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LOGOS, INITIAL_PORTFOLIO, INITIAL_PORTFOLIO_CATEGORIES, INITIAL_SERVICES, INITIAL_SETTINGS, INITIAL_TESTIMONIALS } from './data/mock-data';
import { readLocalContent } from './local-content-store';
import { createPublicSupabaseClient, isServerSupabaseConfigured } from './supabase/server';
import type { Article, HomePageContent, LogoAsset, PortfolioCategory, PortfolioItem, ServiceItem, SiteSettings, Testimonial } from '@/types';
import { parseHomepageContent } from './homepage-content';
import { mergePortfolioCategories } from './portfolio-category-merge';

// Semua pembacaan di sini memakai klien anon tanpa cookie agar halaman publik
// dapat di-prerender dan direvalidasi (lihat `revalidate` di root layout).
// `cache()` menghapus duplikasi query antara generateMetadata dan page.

async function readOne<T>(table: string, column: string, value: string, fallback: T | undefined) {
  if (!isServerSupabaseConfigured()) return fallback;
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return fallback;
    const { data } = await supabase.from(table).select('*').eq(column, value).maybeSingle();
    return (data as T | null) || fallback;
  } catch {
    return fallback;
  }
}

async function readList<T>(
  table: string,
  local: T[],
  order?: { column: string; ascending: boolean },
): Promise<T[]> {
  if (!isServerSupabaseConfigured()) return local;
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return local;
    const query = supabase.from(table).select('*');
    const { data } = order ? await query.order(order.column, { ascending: order.ascending }) : await query;
    return data && data.length > 0 ? (data as T[]) : local;
  } catch {
    return local;
  }
}

export const getServerSiteSettings = cache(async (): Promise<SiteSettings> => {
  const fallback = await readLocalContent('settings', INITIAL_SETTINGS);
  return (await readOne<SiteSettings>('settings', 'id', 'default', fallback)) || fallback;
});

export const getServerLogos = cache(async (): Promise<LogoAsset[]> => {
  const local = await readLocalContent('logos', INITIAL_LOGOS);
  return readList<LogoAsset>('logos', local, { column: 'created_at', ascending: true });
});

export const getServerServices = cache(async (): Promise<ServiceItem[]> => {
  const local = await readLocalContent('services', INITIAL_SERVICES);
  return readList<ServiceItem>('services', local, { column: 'created_at', ascending: true });
});

export const getServerPortfolio = cache(async (): Promise<PortfolioItem[]> => {
  const local = await readLocalContent('portfolio', INITIAL_PORTFOLIO);
  // Urutan sama dengan `getPortfolio()` di browser (tahun terbaru dulu).
  return readList<PortfolioItem>('portfolio', local, { column: 'year', ascending: false });
});

export const getServerServiceBySlug = cache(async (slug: string): Promise<ServiceItem | undefined> => {
  const services = await readLocalContent('services', INITIAL_SERVICES);
  return readOne<ServiceItem>('services', 'slug', slug, services.find((item) => item.slug === slug));
});

export const getServerPortfolioBySlug = cache(async (slug: string): Promise<PortfolioItem | undefined> => {
  const portfolio = await readLocalContent('portfolio', INITIAL_PORTFOLIO);
  return readOne<PortfolioItem>('portfolio', 'slug', slug, portfolio.find((item) => item.slug === slug));
});

export const getServerArticles = cache(async (): Promise<Article[]> => {
  const localArticles = await readLocalContent('articles', INITIAL_ARTICLES);
  const fallback = localArticles
    .filter((article) => article.status === 'published')
    .sort((a, b) => (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at));

  if (!isServerSupabaseConfigured()) {
    return fallback;
  }

  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return fallback;
    const { data } = await supabase.from('articles').select('*').eq('status', 'published').order('published_at', { ascending: false });
    return (data as Article[] | null) || fallback;
  } catch {
    return fallback;
  }
});

export const getServerArticleBySlug = cache(async (slug: string): Promise<Article | undefined> => {
  const localArticles = await readLocalContent('articles', INITIAL_ARTICLES);
  const fallback = localArticles.find((item) => item.slug === slug && item.status === 'published');
  const article = await readOne<Article>('articles', 'slug', slug, fallback);
  return article?.status === 'published' ? article : undefined;
});

async function readHomepageRow(): Promise<Record<string, unknown> | null> {
  if (!isServerSupabaseConfigured()) return null;
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return null;
    const { data } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
    const content = (data as { content?: unknown } | null)?.content;
    return content && typeof content === 'object' ? (content as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const getHomepageRow = cache(readHomepageRow);

export const getServerHomepageContent = cache(async (): Promise<HomePageContent> => {
  const row = await getHomepageRow();
  if (row) return parseHomepageContent(row);
  const local = await readLocalContent('homepage', INITIAL_HOMEPAGE_CONTENT);
  return parseHomepageContent(local);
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
  return mergePortfolioCategories(stored, await getServerPortfolio());
});

export const getServerTestimonials = cache(async (): Promise<Testimonial[]> => {
  const local = await readLocalContent('testimonials', INITIAL_TESTIMONIALS);
  return readList<Testimonial>('testimonials', local);
});
