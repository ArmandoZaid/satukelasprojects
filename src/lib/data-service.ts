'use client';

import {
  PortfolioItem,
  ServiceItem,
  Lead,
  Testimonial,
  SiteSettings
} from '@/types';
import {
  INITIAL_SETTINGS,
  INITIAL_SERVICES,
  INITIAL_PORTFOLIO,
  INITIAL_TESTIMONIALS,
  INITIAL_LEADS
} from './data/mock-data';
import { createClient, isSupabaseConfigured } from './supabase/client';

const STORAGE_KEYS = {
  SETTINGS: 'satukelas_settings',
  SERVICES: 'satukelas_services',
  PORTFOLIO: 'satukelas_portfolio',
  TESTIMONIALS: 'satukelas_testimonials',
  LEADS: 'satukelas_leads',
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
  return getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
}

export async function saveSiteSettings(settings: SiteSettings): Promise<boolean> {
  setLocal(STORAGE_KEYS.SETTINGS, settings);
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.from('settings').upsert({ id: 'default', ...settings });
      return !error;
    }
  }
  return true;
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
  return getLocal<ServiceItem[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | undefined> {
  const services = await getServices();
  return services.find(s => s.slug === slug);
}

export async function saveServices(services: ServiceItem[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.SERVICES, services);
  return true;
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
  return getLocal<PortfolioItem[]>(STORAGE_KEYS.PORTFOLIO, INITIAL_PORTFOLIO);
}

export async function getPortfolioBySlug(slug: string): Promise<PortfolioItem | undefined> {
  const list = await getPortfolio();
  return list.find(p => p.slug === slug);
}

export async function savePortfolio(items: PortfolioItem[]): Promise<boolean> {
  setLocal(STORAGE_KEYS.PORTFOLIO, items);
  return true;
}

export async function addPortfolioItem(item: Omit<PortfolioItem, 'id' | 'created_at'>): Promise<PortfolioItem> {
  const current = await getPortfolio();
  const newItem: PortfolioItem = {
    ...item,
    id: `port-${Date.now()}`,
    created_at: new Date().toISOString()
  };
  const updated = [newItem, ...current];
  await savePortfolio(updated);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      await supabase.from('portfolio').insert(newItem);
    }
  }
  return newItem;
}

export async function updatePortfolioItem(id: string, updates: Partial<PortfolioItem>): Promise<boolean> {
  const current = await getPortfolio();
  const index = current.findIndex(p => p.id === id);
  if (index === -1) return false;

  current[index] = { ...current[index], ...updates };
  await savePortfolio(current);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      await supabase.from('portfolio').update(updates).eq('id', id);
    }
  }
  return true;
}

export async function deletePortfolioItem(id: string): Promise<boolean> {
  const current = await getPortfolio();
  const filtered = current.filter(p => p.id !== id);
  await savePortfolio(filtered);

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    if (supabase) {
      await supabase.from('portfolio').delete().eq('id', id);
    }
  }
  return true;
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
      await supabase.from('leads').update({ status }).eq('id', id);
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
      await supabase.from('leads').delete().eq('id', id);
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
  return getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
}

// Reset data to default (helpful for testing)
export function resetToDemoData() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
  localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
  localStorage.setItem(STORAGE_KEYS.PORTFOLIO, JSON.stringify(INITIAL_PORTFOLIO));
  localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(INITIAL_TESTIMONIALS));
  localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(INITIAL_LEADS));
}
