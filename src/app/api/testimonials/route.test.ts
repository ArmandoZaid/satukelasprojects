import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';
import { INITIAL_TESTIMONIALS } from '@/lib/data/mock-data';

const mocks = vi.hoisted(() => ({ local: vi.fn(), configured: vi.fn(), client: vi.fn() }));
vi.mock('@/lib/local-content-store', () => ({ readLocalContent: mocks.local }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createServerSupabaseClient: mocks.client,
}));

const testimonial = INITIAL_TESTIMONIALS[0];

describe('GET /api/testimonials', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.configured.mockReturnValue(false);
  });

  it('returns public review fields from the local CMS without leaking internal fields', async () => {
    mocks.local.mockResolvedValue([{ ...testimonial, internal_notes: 'Private', email: 'private@example.com' }]);
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual([testimonial]);
    expect(mocks.local).toHaveBeenCalledWith('testimonials', INITIAL_TESTIMONIALS);
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it('preserves an intentionally empty local testimonial list', async () => {
    mocks.local.mockResolvedValue([]);
    expect(await (await GET()).json()).toEqual([]);
  });

  it('reads cloud reviews ordered by year then id without accessing local storage', async () => {
    mocks.configured.mockReturnValue(true);
    const byId = vi.fn().mockResolvedValue({ data: [testimonial], error: null });
    const byYear = vi.fn().mockReturnValue({ order: byId });
    const select = vi.fn().mockReturnValue({ order: byYear });
    const from = vi.fn().mockReturnValue({ select });
    mocks.client.mockResolvedValue({ from });

    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([testimonial]);
    expect(from).toHaveBeenCalledWith('testimonials');
    expect(select).toHaveBeenCalledWith('id,author,role,school,avatar,rating,quote,year');
    expect(byYear).toHaveBeenCalledWith('year', { ascending: false });
    expect(byId).toHaveBeenCalledWith('id', { ascending: true });
    expect(mocks.local).not.toHaveBeenCalled();
  });

  it.each([[], null])('returns an empty cloud result without using seed reviews (%j)', async (data) => {
    mocks.configured.mockReturnValue(true);
    mocks.client.mockResolvedValue({ from: () => ({ select: () => ({
      order: () => ({ order: async () => ({ data, error: null }) }),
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
      from: () => ({ select: () => ({ order: () => ({ order: async () => ({
        data: null, error: { message: 'Private database details' },
      }) }) }) }),
    });
    if (failure === 'exception') mocks.client.mockRejectedValue(new Error('Private connection details'));

    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'Daftar testimoni belum dapat dimuat.' });
    expect(mocks.local).not.toHaveBeenCalled();
  });
});
