import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';
const mocks = vi.hoisted(() => ({ local: vi.fn(), configured: vi.fn(), client: vi.fn() }));
vi.mock('@/lib/local-content-store', () => ({ readLocalContent: mocks.local }));
vi.mock('@/lib/supabase/server', () => ({ isServerSupabaseConfigured: mocks.configured, createServerSupabaseClient: mocks.client }));

describe('public partners projection', () => {
  beforeEach(() => { vi.resetAllMocks(); mocks.configured.mockReturnValue(false); });
  it('reads local curated partners without exposing other homepage or school data', async () => {
    mocks.local.mockResolvedValue({ hero_title: 'Hidden here', partners: [{ id: 'a', name: 'Mitra', internal_note: 'Private' }] });
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ id: 'a', name: 'Mitra', description: '', logo_url: '', website_url: '' }]);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(response.headers.get('Cache-Control')).toContain('no-store');
  });
  it('returns an empty list when no partners have been curated', async () => {
    mocks.local.mockResolvedValue({});
    expect(await (await GET()).json()).toEqual([]);
  });
  it('reads cloud content using the public server client and only returns partner fields', async () => {
    mocks.configured.mockReturnValue(true);
    const select = vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: { content: { partners: [{ id: 'cloud', name: 'Cloud Partner' }] } }, error: null }) }) });
    mocks.client.mockResolvedValue({ from: vi.fn().mockReturnValue({ select }) });
    expect(await (await GET()).json()).toEqual([{ id: 'cloud', name: 'Cloud Partner', description: '', logo_url: '', website_url: '' }]);
    expect(select).toHaveBeenCalledWith('content');
    expect(mocks.local).not.toHaveBeenCalled();
  });
  it('returns 503 on cloud failure without showing local or demo partners', async () => {
    mocks.configured.mockReturnValue(true);
    mocks.client.mockRejectedValue(new Error('offline'));
    const response = await GET();
    expect(response.status).toBe(503);
    expect(mocks.local).not.toHaveBeenCalled();
  });
});
