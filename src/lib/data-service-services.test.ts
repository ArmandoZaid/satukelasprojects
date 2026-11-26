import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_SERVICES } from './data/mock-data';
import * as dataService from './data-service';

const mocks = vi.hoisted(() => ({
  configured: vi.fn(),
  client: vi.fn(),
  from: vi.fn(),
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
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('public service helpers in data-service', () => {
  it('queries Supabase with explicit non-price columns and never select("*") or starting_price', async () => {
    const { starting_price: _price, ...publicService } = INITIAL_SERVICES[0];
    void _price;
    const order = vi.fn().mockResolvedValue({
      data: [{ ...publicService, starting_price: 999999 }],
      error: null,
    });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    const services = await dataService.getServices();

    expect(mocks.from).toHaveBeenCalledWith('services');
    const selectedColumns = String(select.mock.calls[0]?.[0] ?? '')
      .split(',')
      .map((col) => col.trim())
      .filter(Boolean);
    expect(selectedColumns).not.toContain('*');
    expect(selectedColumns).not.toContain('starting_price');
    expect(selectedColumns).toContain('slug');
    expect(selectedColumns).toContain('title');
    expect(order).toHaveBeenCalledWith('created_at', { ascending: true });
    expect(services).toHaveLength(1);
    expect(services[0]).not.toHaveProperty('starting_price');
    expect(JSON.stringify(services)).not.toContain('starting_price');
  });

  it('strips starting_price in local/fallback mode and reads public endpoint instead of admin endpoint', async () => {
    mocks.configured.mockReturnValue(false);
    const { starting_price: _price, ...publicService } = INITIAL_SERVICES[0];
    void _price;
    mocks.fetch.mockResolvedValue(json([{ ...publicService, starting_price: 250000 }]));

    const services = await dataService.getServices();

    expect(mocks.fetch).toHaveBeenCalledWith('/api/services', { cache: 'no-store' });
    expect(mocks.fetch).not.toHaveBeenCalledWith('/api/admin/content/services', expect.anything());
    expect(services[0]).not.toHaveProperty('starting_price');
  });

  it('strips starting_price even when falling back to bundled data', async () => {
    mocks.configured.mockReturnValue(false);
    mocks.fetch.mockRejectedValue(new Error('network error'));

    const services = await dataService.getServices();

    expect(services.length).toBeGreaterThan(0);
    for (const service of services) {
      expect(service).not.toHaveProperty('starting_price');
    }
  });

  it('getServiceBySlug never returns starting_price', async () => {
    const { starting_price: _price, ...publicService } = INITIAL_SERVICES[0];
    void _price;
    const order = vi.fn().mockResolvedValue({ data: [publicService], error: null });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    const found = await dataService.getServiceBySlug(publicService.slug);
    expect(found).toBeDefined();
    expect(found).not.toHaveProperty('starting_price');
  });
});

describe('admin service helpers in data-service', () => {
  it('getAdminServices fetches full services including starting_price from /api/admin/services', async () => {
    mocks.fetch.mockResolvedValue(json(INITIAL_SERVICES));

    const getAdminServices = (dataService as Record<string, unknown>).getAdminServices as
      | (() => Promise<typeof INITIAL_SERVICES>)
      | undefined;
    expect(typeof getAdminServices).toBe('function');

    const result = await getAdminServices!();
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/services', { cache: 'no-store' });
    expect(result[0].starting_price).toBe(INITIAL_SERVICES[0].starting_price);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('getAdminServices throws when the admin API rejects instead of falling back to mock data', async () => {
    mocks.fetch.mockResolvedValue(json({ error: 'Sesi admin tidak valid.' }, 401));
    const getAdminServices = (dataService as Record<string, unknown>).getAdminServices as
      | (() => Promise<typeof INITIAL_SERVICES>)
      | undefined;
    expect(typeof getAdminServices).toBe('function');

    await expect(getAdminServices!()).rejects.toThrow('Sesi admin tidak valid.');
  });

  it('addServiceItem, updateServiceItem, deleteServiceItem, and saveServices go through /api/admin/services with starting_price', async () => {
    const created = { ...INITIAL_SERVICES[0], id: 'srv-new', starting_price: 420000 };
    mocks.fetch
      .mockResolvedValueOnce(json(created, 201))
      .mockResolvedValueOnce(json({ ok: true }, 200))
      .mockResolvedValueOnce(json({ ok: true }, 200))
      .mockResolvedValueOnce(json({ ok: true }, 200));

    const { id: _id, ...payload } = created;
    void _id;
    const added = await dataService.addServiceItem(payload);
    expect(added.starting_price).toBe(420000);
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      1,
      '/api/admin/services',
      expect.objectContaining({ method: 'POST', body: JSON.stringify(payload) }),
    );

    expect(await dataService.updateServiceItem(created.id, { starting_price: 550000 })).toBe(true);
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      2,
      `/api/admin/services/${encodeURIComponent(created.id)}`,
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ starting_price: 550000 }) }),
    );

    expect(await dataService.deleteServiceItem(created.id)).toBe(true);
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      3,
      `/api/admin/services/${encodeURIComponent(created.id)}`,
      expect.objectContaining({ method: 'DELETE' }),
    );

    expect(await dataService.saveServices([created])).toBe(true);
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      4,
      '/api/admin/services',
      expect.objectContaining({ method: 'PUT', body: JSON.stringify([created]) }),
    );

    expect(mocks.client).not.toHaveBeenCalled();
    expect(storage.has('satukelas_services')).toBe(false);
  });
});
