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

  it('fails closed in cloud mode when Supabase client is null without calling /api/services or localStorage', async () => {
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue(null);

    await expect(dataService.getServices()).rejects.toThrow();
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(localStorage.getItem).not.toHaveBeenCalled();
  });

  it('fails closed in cloud mode when Supabase query errors without falling back to /api/services, localStorage, or INITIAL_SERVICES', async () => {
    mocks.configured.mockReturnValue(true);
    const order = vi.fn().mockResolvedValue({ data: null, error: { message: 'permission denied' } });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    await expect(dataService.getServices()).rejects.toThrow();
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(localStorage.getItem).not.toHaveBeenCalled();
  });

  it('returns [] in cloud mode when services table is empty without falling back to /api/services, localStorage, or INITIAL_SERVICES', async () => {
    mocks.configured.mockReturnValue(true);
    const order = vi.fn().mockResolvedValue({ data: [], error: null });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    const services = await dataService.getServices();
    expect(services).toEqual([]);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(localStorage.getItem).not.toHaveBeenCalled();
  });
});

import { getAdminServicesWithDefaults } from './admin-services-client';

describe('admin service helpers in data-service', () => {
  it('getAdminServices fetches full services including starting_price from /api/admin/services', async () => {
    const adminFixture = [{ ...INITIAL_SERVICES[0], starting_price: 250000 }];
    mocks.fetch.mockResolvedValue(json(adminFixture));

    const result = await dataService.getAdminServices();
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/services', { cache: 'no-store' });
    expect(result[0].starting_price).toBe(250000);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('getAdminServicesWithDefaults fetches services and server default starting_price', async () => {
    const payload = {
      services: [{ ...INITIAL_SERVICES[0], starting_price: 250000 }],
      defaults: { starting_price: 150000 },
    };
    mocks.fetch.mockResolvedValue(json(payload));

    const result = await getAdminServicesWithDefaults();
    expect(mocks.fetch).toHaveBeenCalledWith('/api/admin/services?include=defaults', { cache: 'no-store' });
    expect(result).toEqual(payload);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('getAdminServices throws when the admin API rejects instead of falling back to mock data', async () => {
    mocks.fetch.mockResolvedValue(json({ error: 'Sesi admin tidak valid.' }, 401));
    await expect(dataService.getAdminServices()).rejects.toThrow('Sesi admin tidak valid.');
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

  it('updateServiceItem forwards API error messages instead of returning false', async () => {
    mocks.fetch.mockResolvedValue(json({ error: 'URL gambar tidak valid.' }, 400));

    await expect(
      dataService.updateServiceItem('srv-1', { image_url: 'javascript:alert(1)' }),
    ).rejects.toThrow('URL gambar tidak valid.');
  });

  it('deleteServiceItem forwards API error messages instead of returning false', async () => {
    mocks.fetch.mockResolvedValue(json({ error: 'Layanan tidak ditemukan.' }, 404));

    await expect(dataService.deleteServiceItem('missing')).rejects.toThrow('Layanan tidak ditemukan.');
  });
});
