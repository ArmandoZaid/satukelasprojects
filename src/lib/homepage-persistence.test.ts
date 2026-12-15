import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { saveHomepageContent } from './data-service';
import { INITIAL_HOMEPAGE_CONTENT } from './data/mock-data';
const fetchMock = vi.fn();
vi.mock('./supabase/client', () => ({ isSupabaseConfigured: () => true, createClient: vi.fn() }));
beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal('window', {});
  vi.stubGlobal('localStorage', { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) });
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
});
afterEach(() => vi.unstubAllGlobals());
describe('authenticated homepage persistence', () => {
  it('updates browser cache only after the server confirms persistence', async () => {
    fetchMock.mockResolvedValue({ ok: true });
    expect(await saveHomepageContent(INITIAL_HOMEPAGE_CONTENT)).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('/api/admin/content/homepage', expect.objectContaining({ method: 'PUT' }));
    expect(JSON.parse(localStorage.getItem('satukelas_homepage')!)).toEqual(INITIAL_HOMEPAGE_CONTENT);
  });
  it('returns failure without overwriting existing cache on denied writes', async () => {
    localStorage.setItem('satukelas_homepage', '{"hero_title":"Keep"}');
    fetchMock.mockResolvedValue({ ok: false });
    expect(await saveHomepageContent(INITIAL_HOMEPAGE_CONTENT)).toBe(false);
    expect(localStorage.getItem('satukelas_homepage')).toBe('{"hero_title":"Keep"}');
  });
});
describe('homepage save error messages', () => {
  it('surfaces the API 400 error message to the caller', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: 'URL foto studio harus berupa media unggahan Satukelas.' }) });
    await expect(saveHomepageContent(INITIAL_HOMEPAGE_CONTENT)).rejects.toThrow('URL foto studio harus berupa media unggahan Satukelas.');
  });
});
