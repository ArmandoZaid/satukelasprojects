import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, PATCH, PUT } from './route';
import { INITIAL_SETTINGS } from '@/lib/data/mock-data';
import type { SiteSettings } from '@/types';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  configured: vi.fn(),
  client: vi.fn(),
  from: vi.fn(),
  readLocal: vi.fn(),
  writeLocal: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.client,
}));
vi.mock('@/lib/local-content-store', () => ({
  readLocalContent: mocks.readLocal,
  writeLocalContent: mocks.writeLocal,
}));

const req = (method = 'GET', body?: unknown) =>
  new NextRequest('http://localhost/api/admin/settings', {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

function expectPrivateNoStore(res: Response) {
  expect(res.headers.get('Cache-Control')).toBe('private, no-store');
}

describe('/api/admin/settings', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'supabase' });
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.readLocal.mockResolvedValue(INITIAL_SETTINGS);
    mocks.writeLocal.mockResolvedValue(undefined);
  });

  it('rejects unauthenticated requests with 401 and private, no-store before touching storage or revalidating', async () => {
    mocks.identity.mockResolvedValue(null);

    const getRes = await GET();
    const putRes = await PUT(req('PUT', { tagline: 'Baru' }));
    const patchRes = await PATCH(req('PATCH', { tagline: 'Baru' }));

    expect([getRes.status, putRes.status, patchRes.status]).toEqual([401, 401, 401]);
    [getRes, putRes, patchRes].forEach(expectPrivateNoStore);
    expect(mocks.configured).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('rejects malformed/empty JSON and invalid payloads with 400 and private, no-store before touching storage', async () => {
    const malformed = new NextRequest('http://localhost/api/admin/settings', {
      method: 'PUT',
      body: '{',
    });
    const malformedRes = await PUT(malformed);
    expect(malformedRes.status).toBe(400);
    expectPrivateNoStore(malformedRes);

    const emptyBody = new NextRequest('http://localhost/api/admin/settings', {
      method: 'PATCH',
      body: '',
    });
    const emptyBodyRes = await PATCH(emptyBody);
    expect(emptyBodyRes.status).toBe(400);
    expectPrivateNoStore(emptyBodyRes);

    const invalidPayloads: unknown[] = [
      null,
      [],
      {},
      { site_name: '   ' },
      { whatsapp_number: 'bukan-nomor' },
      { email: 'tidak-valid' },
      { instagram_url: 'javascript:alert(1)' },
      { tiktok_url: 'vbscript:msgbox(1)' },
      { threads_url: 'ftp://example.com' },
      { logo_url: 'data:image/svg+xml,<svg onload=alert(1)>' },
      { logo_url: '/uploads/../secret.png' },
      { favicon_url: '//evil.com/favicon.png' },
      { seo_canonical_url: 'javascript:alert(1)' },
      { seo_image: 'https://user:pass@example.com/og.png' },
      { logo_height: -10 },
      { logo_height: '40' },
      { logo_variant: 'unknown' },
      { ar_feature_active: 'true' },
      { seo_no_index: 'false' },
    ];

    for (const payload of invalidPayloads) {
      const putRes = await PUT(req('PUT', payload));
      expect(putRes.status, `PUT ${JSON.stringify(payload)}`).toBe(400);
      expectPrivateNoStore(putRes);
      const patchRes = await PATCH(req('PATCH', payload));
      expect(patchRes.status, `PATCH ${JSON.stringify(payload)}`).toBe(400);
      expectPrivateNoStore(patchRes);
    }

    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('reads settings via service_role client in cloud mode and fails closed with private, no-store', async () => {
    const existingRow = {
      id: 'default',
      ...INITIAL_SETTINGS,
      tagline: 'Tagline Cloud',
      seo_title: null,
    };
    const maybeSingle = vi.fn().mockResolvedValue({ data: existingRow, error: null });
    const eq = vi.fn().mockReturnValue({ maybeSingle });
    const select = vi.fn().mockReturnValue({ eq });
    mocks.from.mockReturnValue({ select });

    const res = await GET();
    expect(res.status).toBe(200);
    expectPrivateNoStore(res);
    const body = await res.json();
    expect(body.tagline).toBe('Tagline Cloud');
    expect(mocks.from).toHaveBeenCalledWith('settings');
    expect(eq).toHaveBeenCalledWith('id', 'default');
    expect(mocks.readLocal).not.toHaveBeenCalled();

    mocks.client.mockReturnValueOnce(null);
    const missingClientRes = await GET();
    expect(missingClientRes.status).toBe(500);
    expectPrivateNoStore(missingClientRes);
    expect(mocks.readLocal).not.toHaveBeenCalled();

    mocks.from.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: { message: 'db down' } }),
        }),
      }),
    });
    const dbErrRes = await GET();
    expect(dbErrRes.status).toBe(500);
    expectPrivateNoStore(dbErrRes);
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it('performs narrow PATCH update on row id="default" without read-modify-upsert and returns latest DB row', async () => {
    let dbRow: Record<string, unknown> = {
      id: 'default',
      ...INITIAL_SETTINGS,
      whatsapp_number: '6289988776655',
      email: 'existing@school.id',
      logo_url: '/uploads/existing-logo.png',
      seo_title: 'Existing SEO Title',
    };

    const update = vi.fn((patch: Record<string, unknown>) => ({
      eq: vi.fn((col: string, val: string) => {
        expect(col).toBe('id');
        expect(val).toBe('default');
        return {
          select: vi.fn(async () => {
            dbRow = { ...dbRow, ...patch };
            return { data: [{ ...dbRow }], error: null };
          }),
        };
      }),
    }));
    const upsert = vi.fn();
    const select = vi.fn(() => ({
      eq: vi.fn(() => ({
        maybeSingle: vi.fn(async () => ({ data: { ...dbRow }, error: null })),
      })),
    }));

    mocks.from.mockReturnValue({ update, upsert, select });

    const res = await PATCH(req('PATCH', { tagline: 'Tagline Baru', unknown_field: 'ignored' }));
    expect(res.status).toBe(200);
    expectPrivateNoStore(res);

    expect(upsert).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
    const updatePayload = update.mock.calls[0][0] as Record<string, unknown>;
    expect(Object.keys(updatePayload).sort()).toEqual(['tagline', 'updated_at']);
    expect(updatePayload.tagline).toBe('Tagline Baru');
    expect(updatePayload).not.toHaveProperty('whatsapp_number');
    expect(updatePayload).not.toHaveProperty('logo_url');
    expect(updatePayload).not.toHaveProperty('unknown_field');

    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.settings).toMatchObject({
      tagline: 'Tagline Baru',
      whatsapp_number: '6289988776655',
      email: 'existing@school.id',
      logo_url: '/uploads/existing-logo.png',
      seo_title: 'Existing SEO Title',
    });
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('preserves disjoint concurrent cloud PATCH writes without overwriting each other', async () => {
    let dbRow: (SiteSettings & { id: string; updated_at?: string }) | null = {
      id: 'default',
      ...INITIAL_SETTINGS,
    };

    mocks.from.mockImplementation(() => ({
      update: (patch: Record<string, unknown>) => ({
        eq: (_col: string, id: string) => ({
          select: async () => {
            await new Promise((resolve) => setTimeout(resolve, 10));
            if (!dbRow || dbRow.id !== id) return { data: [], error: null };
            dbRow = { ...dbRow, ...patch };
            return { data: [{ id }], error: null };
          },
        }),
      }),
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: dbRow ? { ...dbRow } : null, error: null }),
        }),
      }),
    }));

    const [brandingRes, contactRes] = await Promise.all([
      PATCH(req('PATCH', { logo_url: '/uploads/brand-logo.webp', logo_height: 52 })),
      PATCH(req('PATCH', { whatsapp_number: '6285511223344', email: 'baru@satukelas.id' })),
    ]);

    expect(brandingRes.status).toBe(200);
    expect(contactRes.status).toBe(200);
    expect(dbRow).toMatchObject({
      logo_url: '/uploads/brand-logo.webp',
      logo_height: 52,
      whatsapp_number: '6285511223344',
      email: 'baru@satukelas.id',
    });
  });

  it('initializes missing row id="default" with insert-on-conflict-do-nothing then retries narrow PATCH', async () => {
    let dbRow: Record<string, unknown> | null = null;
    const upsertCalls: Array<{ row: Record<string, unknown>; opts: unknown }> = [];
    const updateCalls: Array<Record<string, unknown>> = [];

    mocks.from.mockImplementation(() => ({
      update: (patch: Record<string, unknown>) => {
        updateCalls.push(patch);
        return {
          eq: (_col: string, id: string) => ({
            select: async () => {
              if (!dbRow || dbRow.id !== id) {
                return { data: [], error: null };
              }
              dbRow = { ...dbRow, ...patch };
              return { data: [{ ...dbRow }], error: null };
            },
          }),
        };
      },
      upsert: (row: Record<string, unknown>, opts: unknown) => {
        upsertCalls.push({ row, opts });
        if (!dbRow) {
          dbRow = { ...row };
        }
        return Promise.resolve({ error: null });
      },
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: dbRow ? { ...dbRow } : null, error: null }),
        }),
      }),
    }));

    const res = await PATCH(req('PATCH', { tagline: 'Inisialisasi Baru' }));
    expect(res.status).toBe(200);
    expectPrivateNoStore(res);
    expect(updateCalls).toHaveLength(2);
    expect(Object.keys(updateCalls[0]).sort()).toEqual(['tagline', 'updated_at']);
    expect(Object.keys(updateCalls[1]).sort()).toEqual(['tagline', 'updated_at']);
    expect(upsertCalls).toHaveLength(1);
    expect(upsertCalls[0].opts).toEqual({ onConflict: 'id', ignoreDuplicates: true });
    expect(upsertCalls[0].row).toMatchObject({
      id: 'default',
      site_name: INITIAL_SETTINGS.site_name,
      whatsapp_number: INITIAL_SETTINGS.whatsapp_number,
    });
    const body = await res.json();
    expect(body.settings).toMatchObject({
      site_name: INITIAL_SETTINGS.site_name,
      tagline: 'Inisialisasi Baru',
    });
  });

  it('fails closed with 500 and private, no-store without local fallback when cloud save fails', async () => {
    mocks.client.mockReturnValueOnce(null);
    const noClientRes = await PUT(req('PUT', { tagline: 'Baru' }));
    expect(noClientRes.status).toBe(500);
    expectPrivateNoStore(noClientRes);

    // Direct update error should fail immediately without initializing
    const upsertSpy = vi.fn();
    mocks.from.mockReturnValueOnce({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockResolvedValue({ data: null, error: { message: 'write failed' } }),
        }),
      }),
      upsert: upsertSpy,
    });
    const writeErrRes = await PUT(req('PUT', { tagline: 'Baru' }));
    expect(writeErrRes.status).toBe(500);
    expectPrivateNoStore(writeErrRes);
    expect(upsertSpy).not.toHaveBeenCalled();

    // Row tetap tidak terbentuk setelah inisialisasi: gagal tertutup dengan 500.
    const noRowUpdate = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: [], error: null }),
      }),
    });
    mocks.from.mockReturnValue({
      update: noRowUpdate,
      upsert: vi.fn().mockResolvedValue({ error: null }),
    });
    const noRowRes = await PATCH(req('PATCH', { tagline: 'Baru' }));
    expect(noRowRes.status).toBe(500);
    expectPrivateNoStore(noRowRes);
    expect(noRowUpdate).toHaveBeenCalledTimes(2);

    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('serializes concurrent local settings writes via per-resource lock so disjoint updates never overwrite', async () => {
    mocks.configured.mockReturnValue(false);
    let localStore: SiteSettings = { ...INITIAL_SETTINGS };

    mocks.readLocal.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 15));
      return { ...localStore };
    });
    mocks.writeLocal.mockImplementation(async (_name, value: SiteSettings) => {
      await new Promise((resolve) => setTimeout(resolve, 15));
      localStore = { ...value };
    });

    const [resA, resB] = await Promise.all([
      PATCH(req('PATCH', { logo_url: '/uploads/local-logo.png' })),
      PATCH(req('PATCH', { whatsapp_number: '6287712345678' })),
    ]);

    expect(resA.status).toBe(200);
    expect(resB.status).toBe(200);
    expectPrivateNoStore(resA);
    expectPrivateNoStore(resB);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(localStore.logo_url).toBe('/uploads/local-logo.png');
    expect(localStore.whatsapp_number).toBe('6287712345678');
    expect(mocks.revalidatePath).toHaveBeenCalledTimes(2);
  });

  it('uses the UPDATE ... RETURNING row so a broken separate read never fails a successful save', async () => {
    const returned = { id: 'default', ...INITIAL_SETTINGS, whatsapp_number: '6281234500000', tagline: 'Tagline RETURNING' };
    const updateSelect = vi.fn().mockResolvedValue({ data: [returned], error: null });
    const separateRead = vi.fn(() => ({
      eq: () => ({ maybeSingle: async () => ({ data: null, error: { message: 'read connection reset' } }) }),
    }));
    mocks.from.mockReturnValue({
      update: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ select: updateSelect }) }),
      select: separateRead,
    });

    const res = await PATCH(req('PATCH', { tagline: 'Tagline RETURNING' }));
    expect(res.status).toBe(200);
    expectPrivateNoStore(res);
    expect(updateSelect).toHaveBeenCalledWith('*');
    expect(separateRead).not.toHaveBeenCalled();
    expect((await res.json()).settings).toMatchObject({
      tagline: 'Tagline RETURNING',
      whatsapp_number: '6281234500000',
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('initializes a missing row once under concurrent PATCHes and returns each RETURNING row', async () => {
    let dbRow: Record<string, unknown> | null = null;
    const upsert = vi.fn(async (row: Record<string, unknown>, opts: unknown) => {
      expect(opts).toEqual({ onConflict: 'id', ignoreDuplicates: true });
      await new Promise((resolve) => setTimeout(resolve, 5));
      if (!dbRow) dbRow = { ...row };
      return { error: null };
    });
    mocks.from.mockImplementation(() => ({
      update: (patch: Record<string, unknown>) => ({
        eq: (_col: string, id: string) => ({
          select: async () => {
            await new Promise((resolve) => setTimeout(resolve, 5));
            if (!dbRow || dbRow.id !== id) return { data: [], error: null };
            dbRow = { ...dbRow, ...patch };
            return { data: [{ ...dbRow }], error: null };
          },
        }),
      }),
      upsert,
      select: () => {
        throw new Error('separate read must not be used');
      },
    }));

    const [a, b] = await Promise.all([
      PATCH(req('PATCH', { tagline: 'Init A' })),
      PATCH(req('PATCH', { whatsapp_number: '6289900011122' })),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect(dbRow).toMatchObject({ id: 'default', tagline: 'Init A', whatsapp_number: '6289900011122' });
    expect((await a.json()).settings.tagline).toBe('Init A');
    expect((await b.json()).settings.whatsapp_number).toBe('6289900011122');
    expect(mocks.revalidatePath).toHaveBeenCalledTimes(2);
  });

  it('skips null flag/number/enum settings and rejects empty strings for them', async () => {
    mocks.configured.mockReturnValue(false);
    const okRes = await PATCH(req('PATCH', {
      ar_feature_active: null,
      seo_no_index: null,
      logo_height: null,
      logo_variant: null,
      tagline: 'Tetap',
    }));
    expect(okRes.status).toBe(200);
    const written = mocks.writeLocal.mock.calls[0][1] as SiteSettings;
    expect(written).toMatchObject({
      tagline: 'Tetap',
      ar_feature_active: INITIAL_SETTINGS.ar_feature_active,
      logo_height: INITIAL_SETTINGS.logo_height,
    });

    for (const body of [{ ar_feature_active: '' }, { seo_no_index: '' }, { logo_height: '' }, { logo_variant: '' }]) {
      const res = await PATCH(req('PATCH', body));
      expect(res.status).toBe(400);
    }
  });
});
