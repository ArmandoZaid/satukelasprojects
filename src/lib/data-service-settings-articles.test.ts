import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_SETTINGS } from './data/mock-data';
import * as dataService from './data-service';
import type { Article } from '@/types';

const mocks = vi.hoisted(() => ({
  configured: vi.fn(),
  client: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock('./supabase/client', () => ({
  isSupabaseConfigured: mocks.configured,
  createClient: mocks.client,
}));

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const SAMPLE_ARTICLE: Article = {
  id: 'art-1',
  slug: 'tips-bts',
  title: 'Tips BTS',
  excerpt: 'Ringkasan',
  content: 'Isi artikel.',
  cover_image: '/uploads/cover.webp',
  status: 'draft',
  created_at: '2026-04-01T00:00:00.000Z',
  updated_at: '2026-04-01T00:00:00.000Z',
};

let storage: Map<string, string>;
let localStorageMock: {
  getItem: ReturnType<typeof vi.fn>;
  setItem: ReturnType<typeof vi.fn>;
  removeItem: ReturnType<typeof vi.fn>;
};

beforeEach(() => {
  vi.resetAllMocks();
  storage = new Map();
  localStorageMock = {
    getItem: vi.fn((key: string) => storage.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
    removeItem: vi.fn((key: string) => {
      storage.delete(key);
    }),
  };
  vi.stubGlobal('window', {});
  vi.stubGlobal('localStorage', localStorageMock);
  vi.stubGlobal('fetch', mocks.fetch);
  mocks.configured.mockReturnValue(true);
  mocks.client.mockReturnValue({});
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('admin settings helpers in data-service', () => {
  it('getAdminSiteSettings fetches /api/admin/settings and throws on failure without mock fallback', async () => {
    mocks.fetch.mockResolvedValueOnce(json(INITIAL_SETTINGS));
    const loaded = await dataService.getAdminSiteSettings();
    expect(loaded).toEqual(INITIAL_SETTINGS);
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/settings', { cache: 'no-store' });
    expect(mocks.client).not.toHaveBeenCalled();

    mocks.fetch.mockResolvedValueOnce(json({ error: 'Sesi admin tidak valid.' }, 401));
    await expect(dataService.getAdminSiteSettings()).rejects.toThrow('Sesi admin tidak valid.');
  });

  it('saveSiteSettings sends PATCH /api/admin/settings with partial updates, returns server settings, and never touches localStorage on failure', async () => {
    storage.set('satukelas_settings', '{"tagline":"Keep"}');
    mocks.fetch.mockResolvedValueOnce(json({ error: 'Format email tidak valid.' }, 400));

    await expect(dataService.saveSiteSettings({ email: 'bad' })).rejects.toThrow(
      'Format email tidak valid.',
    );
    expect(storage.get('satukelas_settings')).toBe('{"tagline":"Keep"}');
    expect(mocks.client).not.toHaveBeenCalled();

    const serverReturned = { ...INITIAL_SETTINGS, tagline: 'Updated', logo_url: '/uploads/from-branding.png' };
    mocks.fetch.mockResolvedValueOnce(json({ ok: true, settings: serverReturned }));
    await expect(dataService.saveSiteSettings({ tagline: 'Updated' })).resolves.toEqual(serverReturned);
    expect(mocks.fetch).toHaveBeenLastCalledWith(
      '/api/admin/settings',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ tagline: 'Updated' }),
      }),
    );
    expect(JSON.parse(storage.get('satukelas_settings')!)).toMatchObject(serverReturned);
    expect(mocks.client).not.toHaveBeenCalled();

    const snapshot = storage.get('satukelas_settings');
    mocks.fetch.mockResolvedValueOnce(json({ error: 'Database down' }, 500));
    await expect(dataService.saveSiteSettings({ tagline: 'Broken' })).rejects.toThrow('Database down');
    expect(storage.get('satukelas_settings')).toBe(snapshot);
  });

  it('getSiteSettings in local mode never calls /api/admin/content/settings', async () => {
    mocks.configured.mockReturnValue(false);
    storage.set('satukelas_settings', JSON.stringify({ ...INITIAL_SETTINGS, tagline: 'Lokal' }));

    const result = await dataService.getSiteSettings();
    expect(result.tagline).toBe('Lokal');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});

describe('admin articles helpers in data-service', () => {
  it('does not expose bulk saveArticles helper', () => {
    expect('saveArticles' in dataService).toBe(false);
  });

  it('getArticles clears legacy satukelas_articles cache, fetches /api/admin/articles, and never writes localStorage', async () => {
    storage.set('satukelas_articles', JSON.stringify([SAMPLE_ARTICLE]));
    mocks.fetch.mockResolvedValueOnce(json([SAMPLE_ARTICLE]));

    const loaded = await dataService.getArticles();
    expect(loaded).toEqual([SAMPLE_ARTICLE]);
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/articles', { cache: 'no-store' });
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('satukelas_articles');
    expect(storage.has('satukelas_articles')).toBe(false);
    expect(localStorageMock.setItem).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();

    mocks.fetch.mockResolvedValueOnce(json({ error: 'Gagal mengambil data artikel.' }, 500));
    await expect(dataService.getArticles()).rejects.toThrow('Gagal mengambil data artikel.');
  });

  it('addArticle, updateArticle, deleteArticle use per-ID /api/admin/articles endpoints and never read or write satukelas_articles in localStorage', async () => {
    storage.set('satukelas_articles', JSON.stringify([SAMPLE_ARTICLE]));

    mocks.fetch.mockResolvedValueOnce(json({ error: 'Slug artikel sudah digunakan.' }, 409));
    const { id: _id, created_at: _c, updated_at: _u, ...newPayload } = SAMPLE_ARTICLE;
    void _id;
    void _c;
    void _u;
    await expect(dataService.addArticle(newPayload)).rejects.toThrow('Slug artikel sudah digunakan.');

    mocks.fetch.mockResolvedValueOnce(json({ error: 'Artikel tidak ditemukan.' }, 404));
    await expect(dataService.updateArticle('missing', { title: 'Baru' })).rejects.toThrow('Artikel tidak ditemukan.');

    mocks.fetch.mockResolvedValueOnce(json({ error: 'Artikel tidak ditemukan.' }, 404));
    await expect(dataService.deleteArticle('missing')).rejects.toThrow('Artikel tidak ditemukan.');

    mocks.fetch
      .mockResolvedValueOnce(json({ ...SAMPLE_ARTICLE, id: 'art-2' }, 201))
      .mockResolvedValueOnce(json({ ok: true }, 200))
      .mockResolvedValueOnce(json({ ok: true }, 200));

    const added = await dataService.addArticle(newPayload);
    expect(added.id).toBe('art-2');
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      4,
      '/api/admin/articles',
      expect.objectContaining({ method: 'POST', body: JSON.stringify(newPayload) }),
    );

    expect(await dataService.updateArticle('art-1', { title: 'Edited' })).toBe(true);
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      5,
      '/api/admin/articles/art-1',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ title: 'Edited' }) }),
    );

    expect(await dataService.deleteArticle('art-1')).toBe(true);
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      6,
      '/api/admin/articles/art-1',
      expect.objectContaining({ method: 'DELETE' }),
    );

    expect(localStorageMock.getItem).not.toHaveBeenCalledWith('satukelas_articles');
    expect(localStorageMock.setItem).not.toHaveBeenCalledWith('satukelas_articles', expect.anything());
    expect(mocks.client).not.toHaveBeenCalled();
  });
});
