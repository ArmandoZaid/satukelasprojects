import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';
import { CONCEPT_ITEMS } from '@/components/home/impact-concept-data';

const mocks = vi.hoisted(() => ({ local: vi.fn(), configured: vi.fn(), client: vi.fn() }));
vi.mock('@/lib/local-content-store', () => ({ readLocalContent: mocks.local }));
vi.mock('@/lib/supabase/server', () => ({ isServerSupabaseConfigured: mocks.configured, createServerSupabaseClient: mocks.client }));

describe('public concepts projection', () => {
  it('includes saved category labels and custom filters when explicitly requested', async () => {
    const categories = [{ id: 'streetwear', label: 'Streetwear Baru', is_default: false }];
    mocks.local.mockResolvedValue({ concept_categories: categories, concepts: [{ ...CONCEPT_ITEMS[0], category: 'streetwear', categoryLabel: 'Label lama' }] });
    const response = await GET(new Request('http://localhost/api/concepts?include=categories'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ categories, concepts: [{ ...CONCEPT_ITEMS[0], category: 'streetwear', categoryLabel: 'Streetwear Baru' }] });
    expect(response.headers.get('Cache-Control')).toContain('no-store');
  });
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.configured.mockReturnValue(false);
  });

  it('uses default CONCEPT_ITEMS when the local concepts key is absent', async () => {
    mocks.local.mockResolvedValue({});
    const response = await GET(new Request('http://localhost/api/concepts'));
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data).toEqual(CONCEPT_ITEMS);
    expect(response.headers.get('Cache-Control')).toContain('no-store');
  });

  it('reads customized local concepts when present', async () => {
    const custom = [{
      id: 'custom-1',
      title: 'Dummy Konsep Kustom',
      category: 'editorial' as const,
      categoryLabel: 'High-School Editorial',
      tagline: 'Tagline kustom',
      description: 'Deskripsi kustom',
      location: 'Outdoor & Studio',
      wardrobeGuide: 'Casual & Formal',
      badgeText: 'Populer',
      photos: [{ url: 'https://images.unsplash.com/photo-test', caption: 'Kustom' }],
      colorPalette: [{ hex: '#FD5392', name: 'Pink' }]
    }];
    mocks.local.mockResolvedValue({ concepts: custom });
    const response = await GET(new Request('http://localhost/api/concepts'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(custom);
  });

  it('reads cloud concepts and returns parsed concepts', async () => {
    mocks.configured.mockReturnValue(true);
    const custom = [{
      id: 'cloud-1',
      title: 'Cloud Konsep',
      category: 'retro' as const,
      categoryLabel: 'Retro Analog',
      tagline: 'Tagline',
      description: 'Deskripsi',
      location: 'Set Retro',
      wardrobeGuide: 'Retro 90s',
      badgeText: '',
      photos: [{ url: 'https://images.unsplash.com/photo-cloud', caption: 'Cloud' }],
      colorPalette: [{ hex: '#FFBD12', name: 'Kuning' }]
    }];
    const select = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({ data: { content: { concepts: custom } }, error: null })
      })
    });
    mocks.client.mockResolvedValue({ from: vi.fn().mockReturnValue({ select }) });
    const response = await GET(new Request('http://localhost/api/concepts'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(custom);
    expect(mocks.local).not.toHaveBeenCalled();
  });

  it('keeps an explicitly empty local concept catalog empty', async () => {
    mocks.local.mockResolvedValue({ concepts: [] });
    const response = await GET(new Request('http://localhost/api/concepts'));
    expect(await response.json()).toEqual([]);
  });

  it('keeps an explicitly empty cloud catalog empty with saved categories', async () => {
    mocks.configured.mockReturnValue(true);
    const categories = [{ id: 'retro', label: 'Retro', is_default: true }];
    mocks.client.mockResolvedValue({ from: () => ({ select: () => ({ eq: () => ({
      maybeSingle: async () => ({ data: { content: { concepts: [], concept_categories: categories } }, error: null }),
    }) }) }) });
    const response = await GET(new Request('http://localhost/api/concepts?include=categories'));
    expect(await response.json()).toEqual({ concepts: [], categories });
    expect(mocks.local).not.toHaveBeenCalled();
  });

  it.each(['missing-client', 'query-error', 'partial-config'])('returns a generic uncached error without local fallback: %s', async (failure) => {
    mocks.configured.mockImplementation(() => {
      if (failure === 'partial-config') throw new Error('Private configuration details');
      return true;
    });
    mocks.client.mockResolvedValue(failure === 'missing-client' ? null : {
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({
        data: null, error: { message: 'Private database details' },
      }) }) }) }),
    });
    const response = await GET(new Request('http://localhost/api/concepts'));
    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'Daftar konsep interaktif belum dapat dimuat.' });
    expect(mocks.local).not.toHaveBeenCalled();
  });

  it('returns 503 on cloud failure', async () => {
    mocks.configured.mockReturnValue(true);
    mocks.client.mockRejectedValue(new Error('offline'));
    const response = await GET(new Request('http://localhost/api/concepts'));
    expect(response.status).toBe(503);
    expect(mocks.local).not.toHaveBeenCalled();
  });
});
