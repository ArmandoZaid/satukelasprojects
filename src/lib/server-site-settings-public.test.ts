import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_SETTINGS } from './data/mock-data';
import { toPublicSiteSettings } from './public-contact';

const mocks = vi.hoisted(() => ({ configured: vi.fn(() => true), client: vi.fn() }));
vi.mock('./supabase/server', () => ({ isServerSupabaseConfigured: mocks.configured, createPublicSupabaseClient: mocks.client }));

/** Klien Supabase palsu yang mengembalikan satu baris settings. */
function clientReturning(row: unknown) {
  return {
    from() {
      const builder: Record<string, unknown> = {};
      builder.select = () => builder;
      builder.eq = () => builder;
      builder.maybeSingle = () => Promise.resolve({ data: row, error: null });
      return builder;
    },
  };
}

async function load() {
  vi.resetModules();
  return import('./server-content');
}

const PLACEHOLDER_ROW = {
  ...INITIAL_SETTINGS,
  whatsapp_number: '6281234567890',
  whatsapp_display: '+62 812-3456-7890',
  address: 'Jl. Ahmad Yani No. 88, Wonokromo',
};

let dataDir: string;
beforeEach(async () => {
  mocks.configured.mockReturnValue(true);
  dataDir = await mkdtemp(join(tmpdir(), 'public-settings-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDir);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dataDir, { recursive: true, force: true });
});

describe('toPublicSiteSettings', () => {
  it('blanks placeholder contact values so they never reach the client payload', () => {
    const settings = toPublicSiteSettings(PLACEHOLDER_ROW);
    expect(settings).toMatchObject({ whatsapp_number: '', whatsapp_display: '', address: '' });
    expect(JSON.stringify(settings)).not.toMatch(/6281234567890|812-3456-7890|Ahmad Yani/);
  });

  it('normalizes a valid CMS number and keeps the rest of the CMS data', () => {
    const settings = toPublicSiteSettings({ ...INITIAL_SETTINGS, whatsapp_number: '0899-9891-745', whatsapp_display: '', address: 'Jl. Raya Darmo 1' });
    expect(settings).toMatchObject({ whatsapp_number: '628999891745', whatsapp_display: '+62 899-9891-745', address: 'Jl. Raya Darmo 1' });
    expect(settings.hero_headline).toBe(INITIAL_SETTINGS.hero_headline);
  });

  it.each([
    ['address without district', { address: 'Jl. Ahmad Yani No. 88' }],
    ['typo district', { address: 'Jl. Ahmad Yani No. 88, Wonokromooo' }],
    ['sample display with a valid number', { whatsapp_number: '628999891745', whatsapp_display: '0812-3456-7890' }],
  ])('blanks the legacy sample variant (%s) from the payload', (_label, overrides) => {
    const settings = toPublicSiteSettings({ ...INITIAL_SETTINGS, ...overrides });
    expect(JSON.stringify(settings)).not.toMatch(/Ahmad Yani|812-3456-7890|81234567890/);
  });

  it('normalizes SQL NULL fields to empty values instead of leaking null or throwing', () => {
    const nullRow = {
      ...INITIAL_SETTINGS,
      whatsapp_number: null,
      whatsapp_display: null,
      address: null,
      city: null,
      email: null,
      instagram_url: null,
      favicon_url: null,
      logo_url: null,
    } as unknown as typeof INITIAL_SETTINGS;
    const settings = toPublicSiteSettings(nullRow);
    expect(settings).toMatchObject({ whatsapp_number: '', whatsapp_display: '', address: '', city: '', email: '', instagram_url: '' });
    expect(Object.values(settings)).not.toContain(null);
    expect(settings.site_name).toBe(INITIAL_SETTINGS.site_name);
  });

  it('keeps the official defaults unchanged', () => {
    expect(toPublicSiteSettings(INITIAL_SETTINGS)).toEqual(INITIAL_SETTINGS);
  });
});

describe('getServerSiteSettings (public source for layout, pages and SiteSettingsProvider)', () => {
  it('sanitizes a CMS row that still holds the seeded placeholder contact', async () => {
    mocks.client.mockImplementation(() => clientReturning(PLACEHOLDER_ROW));
    const settings = await (await load()).getServerSiteSettings();
    expect(JSON.stringify(settings)).not.toMatch(/6281234567890|812-3456-7890|Ahmad Yani/);
  });

  it('sanitizes local demo settings too', async () => {
    mocks.configured.mockReturnValue(false);
    await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ ...PLACEHOLDER_ROW, whatsapp_number: '+62 899 9891 745' }));
    const settings = await (await load()).getServerSiteSettings();
    expect(settings.whatsapp_number).toBe('628999891745');
    expect(settings.address).toBe('');
  });
});
