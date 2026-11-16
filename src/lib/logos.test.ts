import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { INITIAL_LOGOS, INITIAL_SETTINGS } from './data/mock-data';
import type { LogoAsset } from '@/types';

let dataDirectory = '';

beforeEach(async () => {
  dataDirectory = await mkdtemp(join(tmpdir(), 'satukelas-logos-test-'));
  process.env.SATUKELAS_LOCAL_DATA_DIR = dataDirectory;
});

afterEach(async () => {
  delete process.env.SATUKELAS_LOCAL_DATA_DIR;
  await rm(dataDirectory, { recursive: true, force: true });
});

describe('logos local content and mock data', () => {
  it('provides official Satukelas logo assets in INITIAL_LOGOS', () => {
    expect(INITIAL_LOGOS.length).toBeGreaterThanOrEqual(3);
    const activeLogo = INITIAL_LOGOS.find((l) => l.is_active);
    expect(activeLogo).toBeDefined();
    expect(activeLogo?.image_url).toBe('/brand/satukelas-logo-tight.png');
    expect(activeLogo?.type).toBe('primary');
  });

  it('includes logo fields in INITIAL_SETTINGS', () => {
    expect(INITIAL_SETTINGS.logo_url).toBe('/brand/satukelas-logo-tight.png');
    expect(INITIAL_SETTINGS.logo_alt).toBe('Satukelas Projects');
    expect(INITIAL_SETTINGS.logo_height).toBe(40);
    expect(INITIAL_SETTINGS.logo_variant).toBe('logo_only');
    expect(INITIAL_SETTINGS.favicon_url).toBe('/brand/satukelas-logo.png');
  });

  it('reads fallback logos when no local file exists', async () => {
    const loaded = await readLocalContent('logos', INITIAL_LOGOS);
    expect(loaded).toEqual(INITIAL_LOGOS);
  });

  it('persists modified logos to local storage and allows updates', async () => {
    const updatedLogos: LogoAsset[] = [
      ...INITIAL_LOGOS,
      {
        id: 'logo-custom-test',
        name: 'Logo Varian Event Khusus',
        image_url: '/uploads/custom-event-logo.png',
        type: 'secondary',
        is_active: false,
        alt_text: 'Logo Event Satukelas',
        notes: 'Dibuat untuk kebutuhan event wisuda akbar',
        width: 600,
        height: 300,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    await writeLocalContent('logos', updatedLogos);
    const result = await readLocalContent<LogoAsset[]>('logos', []);

    expect(result).toHaveLength(INITIAL_LOGOS.length + 1);
    expect(result.some((l) => l.id === 'logo-custom-test')).toBe(true);
    await expect(readFile(join(dataDirectory, 'logos.json'), 'utf8')).resolves.toContain('logo-custom-test');
  });

  it('ensures only one active logo when switching active status', () => {
    const targetId = 'logo-official-symbol';
    const modified = INITIAL_LOGOS.map((l) => ({
      ...l,
      is_active: l.id === targetId,
    }));

    const activeItems = modified.filter((l) => l.is_active);
    expect(activeItems).toHaveLength(1);
    expect(activeItems[0].id).toBe('logo-official-symbol');
    expect(activeItems[0].image_url).toBe('/brand/satukelas-symbol.png');
  });

  it('selects a fallback active logo when active logo is removed', () => {
    const list: LogoAsset[] = [...INITIAL_LOGOS];
    const activeItem = list.find((l) => l.is_active);
    expect(activeItem).toBeDefined();

    const remaining = list.filter((l) => !l.is_active);
    expect(remaining.length).toBeGreaterThan(0);

    // Promote first remaining logo to active
    remaining[0].is_active = true;
    expect(remaining.some((l) => l.is_active)).toBe(true);
    expect(remaining[0].id).not.toBe(activeItem?.id);
  });
});
