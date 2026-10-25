import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';
import { INITIAL_SERVICES } from '@/lib/data/mock-data';

const mocks = vi.hoisted(() => ({ local: vi.fn(), configured: vi.fn(), client: vi.fn() }));
vi.mock('@/lib/local-content-store', () => ({ readLocalContent: mocks.local }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createServerSupabaseClient: mocks.client,
}));

const { starting_price, ...service } = INITIAL_SERVICES[0];
void starting_price;

describe('GET /api/services', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.configured.mockReturnValue(false);
  });

  it('returns public service fields without prices or internal fields from the local CMS', async () => {
    mocks.local.mockResolvedValue([{ ...service, starting_price: 250000, internal_notes: 'Private' }]);
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual([service]);
    expect(mocks.local).toHaveBeenCalledWith('services', INITIAL_SERVICES);
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it('preserves an intentionally empty local catalog', async () => {
    mocks.local.mockResolvedValue([]);
    expect(await (await GET()).json()).toEqual([]);
  });

  it('reads public service fields from cloud without touching local storage', async () => {
    mocks.configured.mockReturnValue(true);
    const order = vi.fn().mockResolvedValue({ data: [service], error: null });
    const select = vi.fn().mockReturnValue({ order });
    const from = vi.fn().mockReturnValue({ select });
    mocks.client.mockResolvedValue({ from });

    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([service]);
    expect(from).toHaveBeenCalledWith('services');
    const columns = select.mock.calls[0][0].split(',');
    expect(columns).toContain('features');
    expect(columns).not.toContain('starting_price');
    expect(columns).not.toContain('*');
    expect(order).toHaveBeenCalledWith('created_at', { ascending: true });
    expect(mocks.local).not.toHaveBeenCalled();
  });

  it.each([[], null])('returns an empty cloud result without using seed data (%j)', async (data) => {
    mocks.configured.mockReturnValue(true);
    mocks.client.mockResolvedValue({ from: () => ({ select: () => ({
      order: async () => ({ data, error: null }),
    }) }) });
    expect(await (await GET()).json()).toEqual([]);
    expect(mocks.local).not.toHaveBeenCalled();
  });

  it.each(['missing-client', 'query-error', 'exception', 'partial-config'])('fails closed when cloud is unavailable: %s', async (failure) => {
    mocks.configured.mockImplementation(() => {
      if (failure === 'partial-config') throw new Error('Private configuration details');
      return true;
    });
    mocks.client.mockResolvedValue(failure === 'missing-client' ? null : {
      from: () => ({ select: () => ({ order: async () => ({
        data: null, error: { message: 'Private database details' },
      }) }) }),
    });
    if (failure === 'exception') mocks.client.mockRejectedValue(new Error('Private connection details'));

    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'Daftar layanan belum dapat dimuat.' });
    expect(mocks.local).not.toHaveBeenCalled();
  });
});
