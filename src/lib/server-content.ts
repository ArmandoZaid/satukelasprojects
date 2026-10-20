import { INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LOGOS, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS, INITIAL_TESTIMONIALS } from './data/mock-data';
import { readLocalContent } from './local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from './supabase/server';
import type { Article, HomePageContent, LogoAsset, PortfolioItem, ServiceItem, SiteSettings, Testimonial } from '@/types';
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

export async function getServerServices(): Promise<ServiceItem[]> {
  const localServices = await readLocalContent('services', INITIAL_SERVICES);
  if (!isServerSupabaseConfigured()) {
    return localServices;
  }
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return localServices;
    const { data } = await supabase.from('services').select('*').order('created_at', { ascending: true });
    return (data as ServiceItem[] | null) || localServices;
  } catch {
    return localServices;
  }
}

export async function getServerPortfolio(): Promise<PortfolioItem[]> {
  const localPortfolio = await readLocalContent('portfolio', INITIAL_PORTFOLIO);
  if (!isServerSupabaseConfigured()) {
    return localPortfolio;
  }
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return localPortfolio;
    const { data } = await supabase.from('portfolio').select('*').order('created_at', { ascending: false });
    return (data as PortfolioItem[] | null) || localPortfolio;
  } catch {
    return localPortfolio;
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

export async function getServerTestimonials(): Promise<Testimonial[]> {
  const local = await readLocalContent('testimonials', INITIAL_TESTIMONIALS);
  if (!isServerSupabaseConfigured()) {
    return local;
  }
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return local;
    const { data } = await supabase.from('testimonials').select('*');
    return (data as Testimonial[] | null) || local;
  } catch {
    return local;
  }
}

