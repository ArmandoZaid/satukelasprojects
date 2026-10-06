import { INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LOGOS, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS } from './data/mock-data';
import { readLocalContent } from './local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from './supabase/server';
import type { Article, HomePageContent, LogoAsset, PortfolioItem, ServiceItem, SiteSettings } from '@/types';
import { parseHomepageContent } from './homepage-content';

async function readOne<T>(table: string, column: string, value: string, fallback: T | undefined) {
  if (!isServerSupabaseConfigured()) return fallback;
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return fallback;
    const { data } = await supabase.from(table).select('*').eq(column, value).maybeSingle();
    return (data as T | null) || fallback;
  } catch {
    return fallback;
  }
}

export async function getServerSiteSettings(): Promise<SiteSettings> {
  const fallback = await readLocalContent('settings', INITIAL_SETTINGS);
  return (await readOne<SiteSettings>('settings', 'id', 'default', fallback)) || fallback;
}

export async function getServerLogos(): Promise<LogoAsset[]> {
  const localLogos = await readLocalContent('logos', INITIAL_LOGOS);
  if (!isServerSupabaseConfigured()) {
    return localLogos;
  }
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return localLogos;
    const { data } = await supabase.from('logos').select('*').order('created_at', { ascending: true });
    return (data as LogoAsset[] | null) || localLogos;
  } catch {
    return localLogos;
  }
}

export async function getServerServiceBySlug(slug: string): Promise<ServiceItem | undefined> {
  const services = await readLocalContent('services', INITIAL_SERVICES);
  return readOne<ServiceItem>('services', 'slug', slug, services.find((item) => item.slug === slug));
}

export async function getServerPortfolioBySlug(slug: string): Promise<PortfolioItem | undefined> {
  const portfolio = await readLocalContent('portfolio', INITIAL_PORTFOLIO);
  return readOne<PortfolioItem>('portfolio', 'slug', slug, portfolio.find((item) => item.slug === slug));
}

export async function getServerArticles(): Promise<Article[]> {
  const localArticles = await readLocalContent('articles', INITIAL_ARTICLES);
  const fallback = localArticles
    .filter((article) => article.status === 'published')
    .sort((a, b) => (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at));

  if (!isServerSupabaseConfigured()) {
    return fallback;
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return fallback;
    const { data } = await supabase.from('articles').select('*').eq('status', 'published').order('published_at', { ascending: false });
    return (data as Article[] | null) || fallback;
  } catch {
    return fallback;
  }
}

export async function getServerArticleBySlug(slug: string): Promise<Article | undefined> {
  const localArticles = await readLocalContent('articles', INITIAL_ARTICLES);
  const fallback = localArticles.find((item) => item.slug === slug && item.status === 'published');
  const article = await readOne<Article>('articles', 'slug', slug, fallback);
  return article?.status === 'published' ? article : undefined;
}

export async function getServerHomepageContent(): Promise<HomePageContent> {
  const local = await readLocalContent('homepage', INITIAL_HOMEPAGE_CONTENT);
  if (!isServerSupabaseConfigured()) {
    return parseHomepageContent(local);
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return parseHomepageContent(local);
    const { data } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
    if (data && (data as { content?: unknown }).content) {
      return parseHomepageContent((data as { content: unknown }).content);
    }
  } catch {
    // fallback jika tabel belum siap
  }
  return parseHomepageContent(local);
}

