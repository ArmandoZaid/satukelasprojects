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
} from '@/types';
import {
  INITIAL_ARTICLES,
  INITIAL_SETTINGS,
  INITIAL_SERVICES,
  INITIAL_PORTFOLIO,
  INITIAL_PORTFOLIO_CATEGORIES,
  INITIAL_TESTIMONIALS,
  INITIAL_LEADS,
  INITIAL_HOMEPAGE_CONTENT,
  INITIAL_LOGOS,
} from './data/mock-data';
import { parseHomepageContent } from './homepage-content';
import { createClient, isSupabaseConfigured } from './supabase/client';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

const STORAGE_KEYS = {
  ARTICLES: 'satukelas_articles',
  SETTINGS: 'satukelas_settings',
  SERVICES: 'satukelas_services',
  PORTFOLIO: 'satukelas_portfolio',
  PORTFOLIO_CATEGORIES: 'satukelas_portfolio_categories',
  TESTIMONIALS: 'satukelas_testimonials',
  LEADS: 'satukelas_leads',
  HOMEPAGE: 'satukelas_homepage',
  LOGOS: 'satukelas_logos',
};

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

async function getLocalAdminContent<T>(resource: 'articles' | 'settings' | 'services' | 'portfolio' | 'homepage' | 'logos' | 'testimonials' | 'portfolio_categories', fallback: T): Promise<T> {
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

async function saveLocalAdminContent<T>(resource: 'articles' | 'settings' | 'services' | 'portfolio' | 'homepage' | 'logos' | 'testimonials' | 'portfolio_categories', data: T): Promise<boolean> {
  if (typeof window === 'undefined') {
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
    return response.ok;
  } catch {
    return false;
  }
}

// -------------------------------------------------------------
// ARTICLES
// -------------------------------------------------------------
export async function getArticles(): Promise<Article[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('articles').select('*').order('created_at', { ascending: false });
      if (data) return data as Article[];
    }
  }
  const browserFallback = getLocal<Article[]>(STORAGE_KEYS.ARTICLES, INITIAL_ARTICLES);
  return getLocalAdminContent<Article[]>('articles', browserFallback);
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug);
}

export async function saveArticles(articles: Article[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.ARTICLES, articles);
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('articles').upsert(articles).select('id');
      return mutationAffectedExpectedRows(data, error, articles.map((article) => article.id));
    }
  }
  return saveLocalAdminContent('articles', articles);
}

export async function addArticle(article: Omit<Article, 'id' | 'created_at' | 'updated_at'>): Promise<Article> {
  const now = new Date().toISOString();
  const next: Article = { ...article, id: `article-${Date.now()}`, created_at: now, updated_at: now };
  const articles = [next, ...(await getArticles())];
  const saved = await saveArticles(articles);
  if (!saved) throw new Error('Artikel gagal disimpan.');
  return next;
}

export async function updateArticle(id: string, updates: Partial<Article>): Promise<boolean> {
  const articles = await getArticles();
  const next = articles.map((article) => article.id === id
    ? { ...article, ...updates, updated_at: new Date().toISOString() }
    : article);
  if (!articles.some((article) => article.id === id)) return false;
  return saveArticles(next);
}

export async function deleteArticle(id: string): Promise<boolean> {
  const articles = await getArticles();
  const next = articles.filter((article) => article.id !== id);
  setLocal(STORAGE_KEYS.ARTICLES, next);
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('articles').delete().eq('id', id).select('id');
      return mutationAffectedExpectedRows(data, error, [id]);
    }
  }
  return saveLocalAdminContent('articles', next);
}

// -------------------------------------------------------------
// SETTINGS
// -------------------------------------------------------------
export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('settings').select('*').single();
      if (data) return data as SiteSettings;
    }
  }
  const browserFallback = getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  return getLocalAdminContent<SiteSettings>('settings', browserFallback);
}

export async function saveSiteSettings(settings: SiteSettings): Promise<boolean> {
  setLocal(STORAGE_KEYS.SETTINGS, settings);
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('settings').upsert({ id: 'default', ...settings }).select('id');
      return mutationAffectedExpectedRows(data, error, ['default']);
    }
  }
  return saveLocalAdminContent('settings', settings);
}

// -------------------------------------------------------------
// SERVICES
// -------------------------------------------------------------
export async function getServices(): Promise<ServiceItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('services').select('*').order('created_at', { ascending: true });
      if (data && data.length > 0) return data as ServiceItem[];
    }
  }
  const browserFallback = getLocal<ServiceItem[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
  return getLocalAdminContent<ServiceItem[]>('services', browserFallback);
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | undefined> {
  const services = await getServices();
  return services.find(s => s.slug === slug);
}

export async function saveServices(services: ServiceItem[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.SERVICES, services);
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('services').upsert(services).select('id');
      return mutationAffectedExpectedRows(data, error, services.map((service) => service.id));
    }
  }
  return saveLocalAdminContent('services', services);
}

export async function addServiceItem(item: Omit<ServiceItem, 'id'>): Promise<ServiceItem> {
  const current = await getServices();
  const newItem: ServiceItem = {
    ...item,
    id: `service-${Date.now()}`,
  };
  const updated = [...current, newItem];
  const saved = await saveServices(updated);
  if (!saved) throw new Error('Layanan gagal disimpan.');
  return newItem;
}

export async function updateServiceItem(id: string, updates: Partial<ServiceItem>): Promise<boolean> {
  const current = await getServices();
  const index = current.findIndex(s => s.id === id);
  if (index === -1) return false;

  current[index] = { ...current[index], ...updates };
  return saveServices(current);
}

export async function deleteServiceItem(id: string): Promise<boolean> {
  const current = await getServices();
  const filtered = current.filter(s => s.id !== id);
  setLocal(STORAGE_KEYS.SERVICES, filtered);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('services').delete().eq('id', id).select('id');
      return mutationAffectedExpectedRows(data, error, [id]);
    }
  }

  return saveLocalAdminContent('services', filtered);
}

// -------------------------------------------------------------
// PORTFOLIO
// -------------------------------------------------------------
export async function getPortfolio(): Promise<PortfolioItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('portfolio').select('*').order('year', { ascending: false });
      if (data && data.length > 0) return data as PortfolioItem[];
    }
  }
  const browserFallback = getLocal<PortfolioItem[]>(STORAGE_KEYS.PORTFOLIO, INITIAL_PORTFOLIO);
  return getLocalAdminContent<PortfolioItem[]>('portfolio', browserFallback);
}

export async function getPortfolioBySlug(slug: string): Promise<PortfolioItem | undefined> {
  const list = await getPortfolio();
  return list.find(p => p.slug === slug);
}

export async function savePortfolio(items: PortfolioItem[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.PORTFOLIO, items);
  const localSaved = await saveLocalAdminContent('portfolio', items);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data, error } = await supabase.from('portfolio').upsert(items).select('id');
        const remoteSaved = mutationAffectedExpectedRows(data, error, items.map((item) => item.id));
        return remoteSaved || localSaved;
      } catch (err) {
        console.error('Failed to save portfolio to Supabase:', err);
      }
    }
  }
  return localSaved;
}

export async function addPortfolioItem(item: Omit<PortfolioItem, 'id' | 'created_at'>): Promise<PortfolioItem> {
  const current = await getPortfolio();
  const newItem: PortfolioItem = {
    ...item,
    id: `port-${Date.now()}`,
    created_at: new Date().toISOString()
  };
  const updated = [newItem, ...current];
  const saved = await savePortfolio(updated);
  if (!saved) throw new Error('Portofolio gagal disimpan.');
  return newItem;
}

export async function updatePortfolioItem(id: string, updates: Partial<PortfolioItem>): Promise<boolean> {
  const current = await getPortfolio();
  const index = current.findIndex(p => p.id === id);
  if (index === -1) return false;

  current[index] = { ...current[index], ...updates };
  return savePortfolio(current);
}

export async function deletePortfolioItem(id: string): Promise<boolean> {
  const current = await getPortfolio();
  const filtered = current.filter(p => p.id !== id);
  setLocal(STORAGE_KEYS.PORTFOLIO, filtered);
  const localSaved = await saveLocalAdminContent('portfolio', filtered);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data, error } = await supabase.from('portfolio').delete().eq('id', id).select('id');
        const remoteSaved = mutationAffectedExpectedRows(data, error, [id]);
        return remoteSaved || localSaved;
      } catch (err) {
        console.error('Failed to delete portfolio from Supabase:', err);
      }
    }
  }
  return localSaved;
}

// -------------------------------------------------------------
// PORTFOLIO CATEGORIES
// -------------------------------------------------------------
export async function getPortfolioCategories(): Promise<PortfolioCategory[]> {
  let categories: PortfolioCategory[] = [];

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
        if (data?.content && typeof data.content === 'object' && Array.isArray((data.content as Record<string, unknown>).portfolio_categories)) {
          categories = (data.content as Record<string, unknown>).portfolio_categories as PortfolioCategory[];
        }
      } catch (err) {
        console.warn('Failed to load portfolio categories from Supabase homepage_content:', err);
      }
    }
  }

  if (!categories || categories.length === 0) {
    const browserFallback = getLocal<PortfolioCategory[]>(STORAGE_KEYS.PORTFOLIO_CATEGORIES, INITIAL_PORTFOLIO_CATEGORIES);
    categories = await getLocalAdminContent<PortfolioCategory[]>('portfolio_categories', browserFallback);
  }

  const categoryMap = new Map<string, PortfolioCategory>();
  for (const cat of INITIAL_PORTFOLIO_CATEGORIES) {
    categoryMap.set(cat.id, cat);
  }
  for (const cat of categories) {
    if (cat && cat.id) {
      categoryMap.set(cat.id, {
        ...categoryMap.get(cat.id),
        ...cat,
      });
    }
  }

  // Also auto-discover any categories used in existing portfolio items
  try {
    const portfolioItems = await getPortfolio();
    for (const item of portfolioItems) {
      if (item.category && !categoryMap.has(item.category)) {
        categoryMap.set(item.category, {
          id: item.category,
          label: item.category
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' '),
          is_default: false,
        });
      }
    }
  } catch {
    // If portfolio fetch fails during initialization, proceed with known categories
  }

  return Array.from(categoryMap.values());
}

export async function savePortfolioCategories(categories: PortfolioCategory[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.PORTFOLIO_CATEGORIES, categories);

  const localSaved = await saveLocalAdminContent('portfolio_categories', categories);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data: existing } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
        const baseContent = (existing?.content && typeof existing.content === 'object')
          ? existing.content as Record<string, unknown>
          : { ...INITIAL_HOMEPAGE_CONTENT };
        const updatedContent = {
          ...baseContent,
          portfolio_categories: categories,
        };
        const { data, error } = await supabase
          .from('homepage_content')
          .upsert({ id: 'default', content: updatedContent, updated_at: new Date().toISOString() })
          .select('id');
        const remoteSaved = mutationAffectedExpectedRows(data, error, ['default']);
        return remoteSaved || localSaved;
      } catch (err) {
        console.error('Failed to save portfolio categories to Supabase:', err);
      }
    }
  }

  return localSaved;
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
    await savePortfolioCategories(current);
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
export async function getLeads(): Promise<Lead[]> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
      if (data && data.length > 0) return data as Lead[];
    }
  }
  return getLocal<Lead[]>(STORAGE_KEYS.LEADS, INITIAL_LEADS);
}

export async function submitLead(lead: Omit<Lead, 'id' | 'created_at' | 'status'>): Promise<Lead> {
  const current = await getLeads();
  const newLead: Lead = {
    ...lead,
    id: `lead-${Date.now()}`,
    status: 'new',
    created_at: new Date().toISOString().replace('T', ' ').slice(0, 16),
  };
  const updated = [newLead, ...current];
  setLocal(STORAGE_KEYS.LEADS, updated);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      await supabase.from('leads').insert(newLead);
    }
  }
  return newLead;
}

export async function updateLeadStatus(id: string, status: Lead['status']): Promise<boolean> {
  const current = await getLeads();
  const index = current.findIndex(l => l.id === id);
  if (index === -1) return false;
  current[index].status = status;
  setLocal(STORAGE_KEYS.LEADS, current);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('leads').update({ status }).eq('id', id).select('id');
      return mutationAffectedExpectedRows(data, error, [id]);
    }
  }
  return true;
}

export async function deleteLead(id: string): Promise<boolean> {
  const current = await getLeads();
  const filtered = current.filter(l => l.id !== id);
  setLocal(STORAGE_KEYS.LEADS, filtered);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('leads').delete().eq('id', id).select('id');
      return mutationAffectedExpectedRows(data, error, [id]);
    }
  }
  return true;
}

// -------------------------------------------------------------
// TESTIMONIALS
// -------------------------------------------------------------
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
  setLocal(STORAGE_KEYS.TESTIMONIALS, items);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('testimonials').upsert(items).select('id');
      return mutationAffectedExpectedRows(data, error, items.map((item) => item.id));
    }
  }

  return saveLocalAdminContent('testimonials', items);
}

export async function addTestimonial(item: Omit<Testimonial, 'id'>): Promise<Testimonial> {
  const current = await getTestimonials();
  const newItem: Testimonial = {
    ...item,
    id: `test-${Date.now()}`,
  };
  const updated = [newItem, ...current];
  const saved = await saveTestimonials(updated);
  if (!saved) throw new Error('Testimoni gagal disimpan.');
  return newItem;
}

export async function updateTestimonial(id: string, updates: Partial<Testimonial>): Promise<boolean> {
  const current = await getTestimonials();
  const index = current.findIndex(t => t.id === id);
  if (index === -1) return false;

  current[index] = { ...current[index], ...updates };
  return saveTestimonials(current);
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  const current = await getTestimonials();
  const filtered = current.filter(t => t.id !== id);
  setLocal(STORAGE_KEYS.TESTIMONIALS, filtered);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.from('testimonials').delete().eq('id', id).select('id');
      return mutationAffectedExpectedRows(data, error, [id]);
    }
  }

  return saveLocalAdminContent('testimonials', filtered);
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
  const parsed = parseHomepageContent(content);
  setLocal(STORAGE_KEYS.HOMEPAGE, parsed);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('homepage_content')
        .upsert({ id: 'default', content: parsed, updated_at: new Date().toISOString() })
        .select('id');
      return mutationAffectedExpectedRows(data, error, ['default']);
    }
  }

  return saveLocalAdminContent('homepage', parsed);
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
      return mutationAffectedExpectedRows(data, error, logos.map((l) => l.id));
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
    const currentSettings = await getSiteSettings();
    await saveSiteSettings({
      ...currentSettings,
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
      const currentSettings = await getSiteSettings();
      await saveSiteSettings({
        ...currentSettings,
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
    const currentSettings = await getSiteSettings();
    await saveSiteSettings({
      ...currentSettings,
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
    const currentSettings = await getSiteSettings();
    await saveSiteSettings({
      ...currentSettings,
      logo_url: target.image_url,
      logo_alt: target.alt_text,
    });
  }
  return saved;
}

// Reset data to default (helpful for testing)
export function resetToDemoData() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
  localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
  localStorage.setItem(STORAGE_KEYS.PORTFOLIO, JSON.stringify(INITIAL_PORTFOLIO));
  localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(INITIAL_TESTIMONIALS));
  localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(INITIAL_LEADS));
  localStorage.setItem(STORAGE_KEYS.HOMEPAGE, JSON.stringify(INITIAL_HOMEPAGE_CONTENT));
  localStorage.setItem(STORAGE_KEYS.LOGOS, JSON.stringify(INITIAL_LOGOS));
}
