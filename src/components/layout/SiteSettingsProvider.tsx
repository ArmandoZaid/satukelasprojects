'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { SiteSettings } from '@/types';

const SiteSettingsContext = createContext<SiteSettings | null>(null);

/**
 * Settings situs dari server (`getServerSiteSettings` di root layout), sumber
 * yang sama dengan JSON-LD LocalBusiness. Navbar/Footer membacanya saat SSR,
 * jadi tidak ada fallback hardcoded di HTML dan tidak ada fetch Supabase
 * tambahan dari browser.
 */
export function SiteSettingsProvider({ settings, children }: { settings: SiteSettings; children: ReactNode }) {
  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): SiteSettings | null {
  return useContext(SiteSettingsContext);
}
