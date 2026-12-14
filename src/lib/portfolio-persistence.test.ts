import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_PORTFOLIO } from './data/mock-data';
import * as dataService from './data-service';
import { addPortfolioCategory, addPortfolioItem, clearLegacyPortfolioCache, deletePortfolioItem, getAdminPortfolio, getPortfolio, getPortfolioCategories, savePortfolioCategories, setPortfolioItemHidden, updatePortfolioItem } from './data-service';

const mocks = vi.hoisted(() => ({ configured: vi.fn(), client: vi.fn(), from: vi.fn(), fetch: vi.fn(), writeLocal: vi.fn() }));
vi.mock('./supabase/client', () => ({ isSupabaseConfigured: mocks.configured, createClient: mocks.client }));
vi.mock('./local-content-store', () => ({ writeLocalContent: mocks.writeLocal }));

const items = [INITIAL_PORTFOLIO[0]];
const hiddenItem = { ...INITIAL_PORTFOLIO[1], is_hidden: true };
const adminList = (rows: unknown[]) => ({ ok: true, json: vi.fn().mockResolvedValue(rows) });
const mutationOk = (body: Record<string, unknown> = {}) => ({ ok: true, status: 200, json: vi.fn().mockResolvedValue({ ok: true, revalidated: true, ...body }) });
const mutationFailed = (status = 502, error = 'Portofolio gagal disimpan.') => ({ ok: false, status, json: vi.fn().mockResolvedValue({ error }) });
let storage: Map<string, string>;

beforeEach(() => {
  vi.resetAllMocks();
  storage = new Map();
  vi.stubGlobal('window', {});
  vi.stubGlobal('localStorage', {
    getItem: vi.fn((key: string) => storage.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
    removeItem: vi.fn((key: string) => storage.delete(key)),
  });
  vi.stubGlobal('fetch', mocks.fetch);
  mocks.configured.mockReturnValue(true);
  mocks.client.mockReturnValue({ from: mocks.from });
  mocks.fetch.mockResolvedValue({ ok: true });
});
afterEach(() => vi.unstubAllGlobals());

describe('portfolio admin persistence', () => {
  it('creates through POST /api/admin/portfolio and reports failures instead of returning an unsaved project', async () => {
    mocks.fetch.mockResolvedValue(mutationFailed(409, 'Slug sudah dipakai.'));
    const failed = await addPortfolioItem(items[0]);
    expect(failed).toMatchObject({ ok: false, error: 'Slug sudah dipakai.' });
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith('/api/admin/portfolio', expect.objectContaining({ method: 'POST' }));
    expect(storage.has('satukelas_portfolio')).toBe(false);
  });

  it('sends a per-ID PATCH with only the edited fields (no snapshot, no list read, no is_hidden)', async () => {
    mocks.fetch.mockResolvedValue(mutationOk({ item: { ...items[0], title: 'Updated project' } }));
    const result = await updatePortfolioItem(items[0].id, { title: 'Updated project', is_hidden: false, id: 'other', created_at: 'x' } as never);
    expect(result).toMatchObject({ ok: true, revalidationFailed: false });
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith(`/api/admin/portfolio/${items[0].id}`, expect.objectContaining({
      method: 'PATCH', body: JSON.stringify({ title: 'Updated project' }),
    }));
    expect(storage.has('satukelas_portfolio')).toBe(false);
  });

  it('reports a failed project update without touching the browser cache', async () => {
    storage.set('satukelas_portfolio', JSON.stringify(items));
    mocks.fetch.mockResolvedValue(mutationFailed());
    expect(await updatePortfolioItem(items[0].id, { title: 'Not persisted' })).toMatchObject({ ok: false });
    expect(storage.get('satukelas_portfolio')).toBe(JSON.stringify(items));
  });

  it('surfaces revalidation failures reported by the server', async () => {
    mocks.fetch.mockResolvedValue(mutationOk({ revalidated: false, revalidationFailed: true, warning: 'Halaman publik gagal diperbarui.' }));
    expect(await setPortfolioItemHidden(items[0].id, true)).toEqual({
      ok: true, revalidationFailed: true, warning: 'Halaman publik gagal diperbarui.', item: undefined,
    });
  });

  it('no longer exports a full-catalog snapshot saver', () => {
    expect(dataService).not.toHaveProperty('savePortfolio');
  });

  it('clears the legacy portfolio browser cache', () => {
    storage.set('satukelas_portfolio', JSON.stringify([hiddenItem]));
    clearLegacyPortfolioCache();
    expect(storage.has('satukelas_portfolio')).toBe(false);
  });

  it('does not overwrite cloud categories after a failed public category read', async () => {
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: null, error: { message: 'offline' } }) }) }) });
    await expect(addPortfolioCategory({ label: 'Do not save' })).rejects.toThrow('Kategori portofolio gagal dibaca.');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('reports failed category edits instead of returning an unsaved category', async () => {
    mocks.from.mockImplementation((table: string) => table === 'homepage_content'
      ? { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: { content: { portfolio_categories: [{ id: 'existing', label: 'Existing' }] } }, error: null }) }) }) }
      : { select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: [], error: null }) }) });
    mocks.fetch.mockResolvedValue({ ok: false });
    await expect(addPortfolioCategory({ id: 'existing', label: 'Edited' })).rejects.toThrow('Kategori portofolio gagal disimpan.');
  });

  it('does not require admin access when public cloud categories are empty', async () => {
    mocks.from.mockImplementation((table: string) => table === 'homepage_content'
      ? { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: { content: { portfolio_categories: [] } }, error: null }) }) }) }
      : { select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: [], error: null }) }) });
    expect((await getPortfolioCategories()).some((category) => category.id === 'yearbook')).toBe(true);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('uses public cloud category reads without requiring the admin API', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: { content: { portfolio_categories: [{ id: 'public', label: 'Public' }] } }, error: null });
    mocks.from.mockImplementation((table: string) => table === 'homepage_content'
      ? { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle }) }) }
      : { select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: [], error: null }) }) });
    const categories = await getPortfolioCategories();
    expect(categories).toContainEqual({ id: 'public', label: 'Public' });
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('does not serve stale local portfolio when cloud reads fail', async () => {
    storage.set('satukelas_portfolio', JSON.stringify(items));
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: null, error: { message: 'offline' } }) }) }) });
    await expect(getPortfolio()).rejects.toThrow('Portofolio gagal dibaca.');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('does not resurrect local portfolio after the last cloud row is deleted', async () => {
    storage.set('satukelas_portfolio', JSON.stringify(items));
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: [], error: null }) }) }) });
    expect(await getPortfolio()).toEqual([]);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it.each([
    ['portfolio delete', async () => (await deletePortfolioItem(items[0].id)).ok],
    ['portfolio visibility', async () => (await setPortfolioItemHidden(items[0].id, true)).ok],
    ['portfolio_categories', () => savePortfolioCategories([{ id: 'x', label: 'X' }])],
  ])('keeps cached %s unchanged on failed API persistence', async (_resource, mutate) => {
    storage.set('satukelas_portfolio', 'original portfolio');
    storage.set('satukelas_portfolio_categories', 'original categories');
    mocks.fetch.mockResolvedValue({ ok: false });
    expect(await mutate()).toBe(false);
    expect(storage.get('satukelas_portfolio')).toBe('original portfolio');
    expect(storage.get('satukelas_portfolio_categories')).toBe('original categories');
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('does not fall back to JSON writes outside a browser when cloud is configured', async () => {
    vi.stubGlobal('window', undefined);
    mocks.fetch.mockResolvedValue({ ok: false });
    expect(await savePortfolioCategories([{ id: 'x', label: 'X' }])).toBe(false);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('deletes through a per-ID DELETE without an anonymous mutation or list replacement', async () => {
    mocks.fetch.mockResolvedValue(mutationOk());
    expect(await deletePortfolioItem(items[0].id)).toMatchObject({ ok: true });
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith(`/api/admin/portfolio/${items[0].id}`, expect.objectContaining({ method: 'DELETE' }));
    expect(mocks.client).not.toHaveBeenCalled();
    expect(storage.has('satukelas_portfolio')).toBe(false);
  });

  it('saves category metadata through the admin API, not browser Supabase', async () => {
    const categories = [{ id: 'custom', label: 'Custom' }];
    expect(await savePortfolioCategories(categories)).toBe(true);
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/content/portfolio_categories', expect.objectContaining({
      method: 'PUT', body: JSON.stringify(categories),
    }));
    expect(mocks.client).not.toHaveBeenCalled();
    expect(storage.get('satukelas_portfolio_categories')).toBe(JSON.stringify(categories));
  });

  it('reads the admin list (including hidden rows) through the server API, never the browser client', async () => {
    mocks.fetch.mockResolvedValue(adminList([items[0], hiddenItem]));
    expect((await getAdminPortfolio()).map((item) => item.id)).toEqual([items[0].id, hiddenItem.id]);
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/portfolio', expect.objectContaining({ cache: 'no-store' }));
    expect(mocks.client).not.toHaveBeenCalled();
    expect(storage.has('satukelas_portfolio')).toBe(false);
  });

  it('reads the admin list through the per-ID API in local mode too, never from localStorage', async () => {
    mocks.configured.mockReturnValue(false);
    storage.set('satukelas_portfolio', JSON.stringify([{ ...items[0], title: 'stale cache' }]));
    mocks.fetch.mockResolvedValue({ ok: false });
    await expect(getAdminPortfolio()).rejects.toThrow('Portofolio gagal dibaca.');
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/portfolio', expect.objectContaining({ cache: 'no-store' }));
  });

  it('never caches hidden rows in localStorage when reading the public portfolio in local mode', async () => {
    mocks.configured.mockReturnValue(false);
    storage.set('satukelas_portfolio', JSON.stringify([hiddenItem]));
    mocks.fetch.mockResolvedValue(adminList([items[0], hiddenItem]));
    expect((await getPortfolio()).map((item) => item.id)).toEqual([items[0].id]);
    expect(storage.get('satukelas_portfolio')).toBe(JSON.stringify([hiddenItem]));
  });

  it('fails closed instead of falling back to cached or mock rows when the admin read fails', async () => {
    storage.set('satukelas_portfolio', JSON.stringify(items));
    mocks.fetch.mockResolvedValue({ ok: false });
    await expect(getAdminPortfolio()).rejects.toThrow('Portofolio gagal dibaca.');
  });

  it('never exposes hidden rows from the public browser reader (query filter + app filter)', async () => {
    const order = vi.fn().mockResolvedValue({ data: [items[0], hiddenItem], error: null });
    const eq = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ eq }) });
    expect((await getPortfolio()).map((item) => item.id)).toEqual([items[0].id]);
    expect(eq).toHaveBeenCalledWith('is_hidden', false);
  });

  it.each([true, false])('sets is_hidden=%s via the explicit per-ID visibility action only', async (hidden) => {
    mocks.fetch.mockResolvedValue(mutationOk({ item: { id: items[0].id, is_hidden: hidden } }));
    expect(await setPortfolioItemHidden(items[0].id, hidden)).toMatchObject({ ok: true });
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith(`/api/admin/portfolio/${items[0].id}/visibility`, expect.objectContaining({
      method: 'PUT', body: JSON.stringify({ hidden }),
    }));
    expect(mocks.client).not.toHaveBeenCalled();
    expect(storage.has('satukelas_portfolio')).toBe(false);
  });
});
