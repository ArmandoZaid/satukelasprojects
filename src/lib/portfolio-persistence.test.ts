import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_PORTFOLIO } from './data/mock-data';
import { addPortfolioCategory, addPortfolioItem, deletePortfolioItem, getPortfolio, getPortfolioCategories, savePortfolio, savePortfolioCategories, updatePortfolioItem } from './data-service';

const mocks = vi.hoisted(() => ({ configured: vi.fn(), client: vi.fn(), from: vi.fn(), fetch: vi.fn(), writeLocal: vi.fn() }));
vi.mock('./supabase/client', () => ({ isSupabaseConfigured: mocks.configured, createClient: mocks.client }));
vi.mock('./local-content-store', () => ({ writeLocalContent: mocks.writeLocal }));

const items = [INITIAL_PORTFOLIO[0]];
let storage: Map<string, string>;

beforeEach(() => {
  vi.resetAllMocks();
  storage = new Map();
  vi.stubGlobal('window', {});
  vi.stubGlobal('localStorage', {
    getItem: vi.fn((key: string) => storage.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
  });
  vi.stubGlobal('fetch', mocks.fetch);
  mocks.configured.mockReturnValue(true);
  mocks.client.mockReturnValue({ from: mocks.from });
  mocks.fetch.mockResolvedValue({ ok: true });
});
afterEach(() => vi.unstubAllGlobals());

describe('portfolio admin persistence', () => {
  it('reports failed project creation instead of returning an unsaved project', async () => {
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: items, error: null }) }) });
    mocks.fetch.mockResolvedValue({ ok: false });
    await expect(addPortfolioItem(items[0])).rejects.toThrow('Portofolio gagal disimpan.');
    expect(storage.has('satukelas_portfolio')).toBe(false);
  });

  it('persists project updates through the admin API', async () => {
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: items.map((item) => ({ ...item })), error: null }) }) });
    expect(await updatePortfolioItem(items[0].id, { title: 'Updated project' })).toBe(true);
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith('/api/admin/content/portfolio', expect.objectContaining({
      method: 'PUT', body: JSON.stringify([{ ...items[0], title: 'Updated project' }]),
    }));
    expect(storage.get('satukelas_portfolio')).toBe(JSON.stringify([{ ...items[0], title: 'Updated project' }]));
  });

  it('reports a failed project update without changing the browser cache', async () => {
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: items.map((item) => ({ ...item })), error: null }) }) });
    storage.set('satukelas_portfolio', JSON.stringify(items));
    mocks.fetch.mockResolvedValue({ ok: false });
    expect(await updatePortfolioItem(items[0].id, { title: 'Not persisted' })).toBe(false);
    expect(storage.get('satukelas_portfolio')).toBe(JSON.stringify(items));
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
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: null, error: { message: 'offline' } }) }) });
    await expect(getPortfolio()).rejects.toThrow('Portofolio gagal dibaca.');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('does not resurrect local portfolio after the last cloud row is deleted', async () => {
    storage.set('satukelas_portfolio', JSON.stringify(items));
    mocks.from.mockReturnValue({ select: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: [], error: null }) }) });
    expect(await getPortfolio()).toEqual([]);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it.each([
    ['portfolio', () => savePortfolio(items)],
    ['portfolio_categories', () => savePortfolioCategories([{ id: 'x', label: 'X' }])],
    ['portfolio delete', () => deletePortfolioItem(items[0].id)],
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
    expect(await savePortfolio(items)).toBe(false);
    expect(await savePortfolioCategories([{ id: 'x', label: 'X' }])).toBe(false);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('deletes through DELETE without an anonymous mutation or list replacement', async () => {
    storage.set('satukelas_portfolio', JSON.stringify(items));
    expect(await deletePortfolioItem(items[0].id)).toBe(true);
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith('/api/admin/content/portfolio', expect.objectContaining({
      method: 'DELETE', body: JSON.stringify({ id: items[0].id }),
    }));
    expect(mocks.client).not.toHaveBeenCalled();
    expect(storage.get('satukelas_portfolio')).toBe('[]');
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

  it('saves through the authenticated API without anonymous browser mutations', async () => {
    expect(await savePortfolio(items)).toBe(true);
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/content/portfolio', expect.objectContaining({
      method: 'PUT', body: JSON.stringify(items),
    }));
    expect(mocks.client).not.toHaveBeenCalled();
    expect(storage.get('satukelas_portfolio')).toBe(JSON.stringify(items));
  });
});
