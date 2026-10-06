import { INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS } from './data/mock-data';
import { readLocalContent } from './local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from './supabase/server';
import type { Article, HomePageContent, PortfolioItem, ServiceItem, SiteSettings } from '@/types';
import { parseHomepageContent } from './homepage-content';

async function readOne<T>(table: string, column: string, value: string, fallback: T | undefined) {
  if (!isServerSupabaseConfigured()) return fallback;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return fallback;
  const { data } = await supabase.from(table).select('*').eq(column, value).maybeSingle();
  return (data as T | null) || fallback;
}

export async function getServerSiteSettings(): Promise<SiteSettings> {
  const fallback = await readLocalContent('settings', INITIAL_SETTINGS);
  return (await readOne<SiteSettings>('settings', 'id', 'default', fallback)) || fallback;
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
  if (!isServerSupabaseConfigured()) {
    const articles = await readLocalContent('articles', INITIAL_ARTICLES);
    return articles
      .filter((article) => article.status === 'published')
      .sort((a, b) => (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at));
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) return INITIAL_ARTICLES;
  const { data } = await supabase.from('articles').select('*').eq('status', 'published').order('published_at', { ascending: false });
  return (data as Article[] | null) || INITIAL_ARTICLES;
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
  const supabase = await createServerSupabaseClient();
  if (!supabase) return parseHomepageContent(local);

  try {
    const { data } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
    if (data && (data as { content?: unknown }).content) {
      return parseHomepageContent((data as { content: unknown }).content);
    }
  } catch {
    // fallback jika tabel belum siap
  }
  return parseHomepageContent(local);
}

