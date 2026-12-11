import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Article } from '@/types';
import { INITIAL_SETTINGS } from '@/lib/data/mock-data';
import { updateAdminArticle } from './articles-admin';
import { normalizeSettingsUpdates } from './settings-admin';

const mocks = vi.hoisted(() => ({
  configured: vi.fn(),
  readLocal: vi.fn(),
  writeLocal: vi.fn(),
}));

vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: vi.fn(() => null),
}));
vi.mock('./local-content-store', () => ({
  readLocalContent: mocks.readLocal,
  writeLocalContent: mocks.writeLocal,
}));

const ARTICLE: Article = {
  id: 'art-1',
  slug: 'artikel-1',
  title: 'Artikel 1',
  excerpt: 'Ringkasan',
  content: 'Isi.',
  cover_image: '',
  status: 'published',
  published_at: '2026-04-01T00:00:00.000Z',
  seo_title: 'SEO Lama',
  seo_description: 'Deskripsi Lama',
  seo_keywords: 'kata, kunci',
  seo_canonical_url: '/artikel/artikel-1',
  seo_image: '/uploads/og.png',
  created_at: '2026-04-01T00:00:00.000Z',
  updated_at: '2026-04-01T00:00:00.000Z',
};

describe('articles-admin optional SEO fields', () => {
  let store: Article[];
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.configured.mockReturnValue(false);
    store = [{ ...ARTICLE }];
    mocks.readLocal.mockImplementation(async () => store.map((a) => ({ ...a })));
    mocks.writeLocal.mockImplementation(async (_n: string, next: Article[]) => void (store = next));
  });

  it('ignores SEO string properties that are present but undefined', async () => {
    await updateAdminArticle('art-1', {
      title: 'Judul Baru',
      seo_title: undefined,
      seo_description: undefined,
      seo_keywords: undefined,
      seo_canonical_url: undefined,
      seo_image: undefined,
    });
    expect(store[0]).toMatchObject({
      title: 'Judul Baru',
      seo_title: 'SEO Lama',
      seo_description: 'Deskripsi Lama',
      seo_keywords: 'kata, kunci',
      seo_canonical_url: '/artikel/artikel-1',
      seo_image: '/uploads/og.png',
    });
  });

  it('rejects a payload whose only properties are undefined', async () => {
    await expect(updateAdminArticle('art-1', { seo_title: undefined })).rejects.toThrow(
      'Tidak ada perubahan artikel yang dikirim.',
    );
  });

  it('clears SEO string fields with null or empty string', async () => {
    await updateAdminArticle('art-1', { seo_title: null, seo_description: '', seo_canonical_url: null, seo_image: '' });
    expect(store[0]).toMatchObject({ seo_title: '', seo_description: '', seo_canonical_url: '', seo_image: '' });
    expect(store[0].seo_keywords).toBe('kata, kunci');
  });
});

describe('settings-admin optional fields', () => {
  it('clears optional settings with null or empty string', () => {
    expect(
      normalizeSettingsUpdates({
        tagline: null,
        email: null,
        instagram_url: '',
        logo_url: null,
        seo_title: '',
        seo_image: null,
      }),
    ).toEqual({ tagline: '', email: '', instagram_url: '', logo_url: '', seo_title: '', seo_image: '' });
  });

  it('ignores undefined values, including required fields, instead of clearing or rejecting them', () => {
    expect(
      normalizeSettingsUpdates({
        site_name: undefined,
        whatsapp_number: undefined,
        email: undefined,
        tagline: undefined,
        seo_title: undefined,
        logo_height: 48,
      }),
    ).toEqual({ logo_height: 48 });
    expect(() => normalizeSettingsUpdates({ tagline: undefined })).toThrow('Tidak ada perubahan pengaturan yang dikirim.');
  });

  it('still rejects clearing required settings', () => {
    expect(() => normalizeSettingsUpdates({ site_name: null })).toThrow('Nama situs wajib diisi.');
    expect(() => normalizeSettingsUpdates({ whatsapp_number: '' })).toThrow('Nomor WhatsApp API wajib diisi.');
    expect(INITIAL_SETTINGS.site_name).toBeTruthy();
  });
});
