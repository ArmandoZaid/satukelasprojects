import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_SETTINGS } from './data/mock-data';
import * as dataService from './data-service';

const mocks = vi.hoisted(() => ({ configured: vi.fn(), client: vi.fn() }));
vi.mock('./supabase/client', () => ({ isSupabaseConfigured: mocks.configured, createClient: mocks.client }));

/** Klien Supabase palsu: tabel settings mengembalikan `result`. */
function clientReturning(result: { data: unknown; error: unknown }) {
  const builder: Record<string, unknown> = {};
  builder.select = () => builder;
  builder.eq = () => builder;
  builder.single = () => Promise.resolve(result);
  builder.maybeSingle = () => Promise.resolve(result);
  return { from: vi.fn(() => builder) };
}

let storage: Map<string, string>;
beforeEach(() => {
  vi.resetAllMocks();
  storage = new Map([['satukelas_settings', JSON.stringify({ ...INITIAL_SETTINGS, site_name: 'Cache Lokal Browser' })]]);
  vi.stubGlobal('window', {});
  vi.stubGlobal('localStorage', {
    getItem: vi.fn((key: string) => storage.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
  });
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
  mocks.configured.mockReturnValue(true);
});
afterEach(() => vi.unstubAllGlobals());

describe('getSiteSettings (legacy reader; admin uses getAdminSiteSettings)', () => {
  it('rejects on a Supabase error instead of silently returning local/browser defaults', async () => {
    mocks.client.mockReturnValue(clientReturning({ data: null, error: { message: 'permission denied' } }));
    await expect(dataService.getSiteSettings()).rejects.toThrow();
  });

  it('rejects when the Supabase client cannot be created', async () => {
    mocks.client.mockReturnValue(null);
    await expect(dataService.getSiteSettings()).rejects.toThrow();
  });

  it('returns the CMS defaults (not the browser cache) when the settings row does not exist yet', async () => {
    mocks.client.mockReturnValue(clientReturning({ data: null, error: null }));
    await expect(dataService.getSiteSettings()).resolves.toEqual(INITIAL_SETTINGS);
  });

  it('normalizes SQL NULL text fields to empty strings for admin forms, keeping raw values to edit', async () => {
    mocks.client.mockReturnValue(
      clientReturning({
        data: { ...INITIAL_SETTINGS, id: 'default', whatsapp_number: '6281234567890', whatsapp_display: null, address: null, favicon_url: null },
        error: null,
      }),
    );
    const settings = await dataService.getSiteSettings();
    expect(settings).toMatchObject({ whatsapp_number: '6281234567890', whatsapp_display: '', address: '', favicon_url: '' });
    expect(Object.values(settings)).not.toContain(null);
  });

  it('logo flows do not overwrite CMS settings with defaults when reading settings fails', async () => {
    const upsert = vi.fn();
    const client = clientReturning({ data: null, error: { message: 'timeout' } });
    mocks.client.mockReturnValue({ from: vi.fn(() => ({ ...client.from(), upsert })) });
    await expect(dataService.getSiteSettings()).rejects.toThrow();
    expect(upsert).not.toHaveBeenCalled();
  });
});
