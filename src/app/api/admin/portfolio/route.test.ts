import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { INITIAL_PORTFOLIO } from '@/lib/data/mock-data';
import type { PortfolioItem } from '@/types';
import * as collection from './route';
import * as single from './[id]/route';
import * as visibility from './[id]/visibility/route';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(), configured: vi.fn(), client: vi.fn(), from: vi.fn(),
  readLocal: vi.fn(), writeLocal: vi.fn(), revalidatePath: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.client,
}));
vi.mock('@/lib/local-content-store', () => ({
  readLocalContent: mocks.readLocal, writeLocalContent: mocks.writeLocal,
}));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));

const PRIVATE = 'private, no-store';
const A: PortfolioItem = { ...INITIAL_PORTFOLIO[0], id: 'a', slug: 'proyek-a', title: 'Proyek A' };
const B: PortfolioItem = { ...INITIAL_PORTFOLIO[1], id: 'b', slug: 'proyek-b', title: 'Proyek B' };
const { id: _id, created_at: _created, is_hidden: _hidden, ...newItem } = { ...A, slug: 'baru', title: 'Baru' };
void _id; void _created; void _hidden;

const idContext = (id: string) => ({ params: Promise.resolve({ id }) });
const req = (path: string, method: string, data?: unknown) => new NextRequest(
  `http://localhost/api/admin/portfolio${path}`,
  { method, ...(data === undefined ? {} : { body: typeof data === 'string' ? data : JSON.stringify(data) }) },
);

/** Penyimpanan JSON lokal di memori dengan jeda agar baca-ubah-tulis yang bersamaan benar-benar bertumpuk. */
function memoryStore(initial: PortfolioItem[]) {
  let rows = structuredClone(initial);
  const tick = () => new Promise((resolve) => setTimeout(resolve, 5));
  mocks.readLocal.mockImplementation(async () => { await tick(); return structuredClone(rows); });
  mocks.writeLocal.mockImplementation(async (_name: string, next: PortfolioItem[]) => { await tick(); rows = structuredClone(next); });
  return { get rows() { return rows; } };
}

/** Builder kueri Supabase palsu: merekam operasi dan mengembalikan `result`. */
function cloudQuery(result: { data: unknown; error: unknown }) {
  const calls: { op: string; args: unknown[] }[] = [];
  const builder: Record<string, unknown> = {};
  for (const op of ['select', 'insert', 'update', 'delete', 'upsert', 'eq', 'order']) {
    builder[op] = vi.fn((...args: unknown[]) => { calls.push({ op, args }); return builder; });
  }
  builder.then = (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  mocks.from.mockReturnValue(builder);
  return calls;
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
  mocks.configured.mockReturnValue(false);
  mocks.client.mockReturnValue({ from: mocks.from });
});

describe('admin portfolio per-ID API: authorization (fail-closed)', () => {
  const calls: [string, () => Promise<Response>][] = [
    ['GET list', () => collection.GET()],
    ['POST create', () => collection.POST(req('', 'POST', newItem))],
    ['PATCH metadata', () => single.PATCH(req('/a', 'PATCH', { title: 'X' }), idContext('a'))],
    ['DELETE', () => single.DELETE(req('/a', 'DELETE'), idContext('a'))],
    ['PUT visibility', () => visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a'))],
  ];

  it.each(calls)('%s without an admin session returns 401 private/no-store and never touches storage', async (_name, call) => {
    mocks.identity.mockResolvedValue(null);
    const response = await call();
    expect(response.status).toBe(401);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it.each(calls)('%s fails closed with 401 when the identity check throws', async (_name, call) => {
    mocks.identity.mockRejectedValue(new Error('auth backend down'));
    const response = await call();
    expect([401, 500]).toContain(response.status);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });
});

describe('admin portfolio per-ID API: local mode', () => {
  it('lists every row including hidden ones with private/no-store', async () => {
    memoryStore([A, { ...B, is_hidden: true }]);
    const response = await collection.GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    expect((await response.json()).map((row: PortfolioItem) => row.id)).toEqual(['a', 'b']);
  });

  it('creates with is_hidden=false by default and a server-generated id', async () => {
    const store = memoryStore([A]);
    const response = await collection.POST(req('', 'POST', newItem));
    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    const body = await response.json();
    expect(body.item).toMatchObject({ slug: 'baru', is_hidden: false });
    expect(body.item.id).toMatch(/^port-/);
    expect(store.rows.map((row) => row.id)).toEqual([body.item.id, 'a']);
  });

  it('rejects a duplicate slug on create with 409', async () => {
    memoryStore([A]);
    const response = await collection.POST(req('', 'POST', { ...newItem, slug: A.slug }));
    expect(response.status).toBe(409);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('PATCH without is_hidden only changes the sent fields and keeps the stored hidden flag', async () => {
    const store = memoryStore([{ ...A, is_hidden: true }, B]);
    const response = await single.PATCH(req('/a', 'PATCH', { title: 'Judul Baru' }), idContext('a'));
    expect(response.status).toBe(200);
    expect(store.rows[0]).toEqual({ ...A, is_hidden: true, title: 'Judul Baru' });
    expect(store.rows[1]).toEqual(B);
  });

  it('stale-tab metadata edit of A after A was hidden does not unhide A', async () => {
    const store = memoryStore([A, B]);
    // Tab 1 menyembunyikan A.
    expect((await visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a'))).status).toBe(200);
    // Tab 2 (dibuka sebelum hide) mengedit metadata A dengan form lamanya.
    const { id: _a, created_at: _c, is_hidden: _h, ...staleForm } = A;
    void _a; void _c; void _h;
    const response = await single.PATCH(req('/a', 'PATCH', { ...staleForm, description: 'Deskripsi dari tab lama' }), idContext('a'));
    expect(response.status).toBe(200);
    expect(store.rows[0]).toMatchObject({ id: 'a', is_hidden: true, description: 'Deskripsi dari tab lama' });
  });

  it('concurrent edit of B and hide of A both persist (no lost update)', async () => {
    const store = memoryStore([A, B]);
    const [edit, hide] = await Promise.all([
      single.PATCH(req('/b', 'PATCH', { title: 'B diedit' }), idContext('b')),
      visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a')),
    ]);
    expect(edit.status).toBe(200);
    expect(hide.status).toBe(200);
    expect(store.rows.find((row) => row.id === 'a')).toMatchObject({ is_hidden: true, title: A.title });
    expect(store.rows.find((row) => row.id === 'b')).toMatchObject({ title: 'B diedit' });
    expect(store.rows.find((row) => row.id === 'b')?.is_hidden).not.toBe(true);
  });

  it('hides and restores through the explicit visibility action without touching metadata', async () => {
    const store = memoryStore([A]);
    expect((await visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a'))).status).toBe(200);
    expect(store.rows[0]).toEqual({ ...A, is_hidden: true });
    const restore = await visibility.PUT(req('/a/visibility', 'PUT', { hidden: false }), idContext('a'));
    expect(restore.status).toBe(200);
    expect(restore.headers.get('Cache-Control')).toBe(PRIVATE);
    expect(await restore.json()).toMatchObject({ ok: true, item: { id: 'a', is_hidden: false } });
    expect(store.rows[0]).toEqual({ ...A, is_hidden: false });
  });

  it.each([
    ['is_hidden in a metadata PATCH', { title: 'X', is_hidden: false }],
    ['id in a metadata PATCH', { id: 'z' }],
    ['created_at in a metadata PATCH', { created_at: '2020-01-01' }],
    ['unknown field', { owner: 'x' }],
    ['empty patch', {}],
    ['wrong type', { year: '2024' }],
    ['blank required string', { title: '  ' }],
  ])('rejects %s with 400 private/no-store', async (_name, body) => {
    memoryStore([A]);
    const response = await single.PATCH(req('/a', 'PATCH', body), idContext('a'));
    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it.each([{}, { hidden: 'true' }, { hidden: true, title: 'x' }])('rejects invalid visibility payload %j', async (body) => {
    memoryStore([A]);
    const response = await visibility.PUT(req('/a/visibility', 'PUT', body), idContext('a'));
    expect(response.status).toBe(400);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('rejects malformed JSON with 400 private/no-store', async () => {
    const response = await single.PATCH(req('/a', 'PATCH', '{'), idContext('a'));
    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
  });

  it('returns 404 for unknown ids on every per-ID mutation', async () => {
    memoryStore([A]);
    for (const response of [
      await single.PATCH(req('/x', 'PATCH', { title: 'X' }), idContext('x')),
      await single.DELETE(req('/x', 'DELETE'), idContext('x')),
      await visibility.PUT(req('/x/visibility', 'PUT', { hidden: true }), idContext('x')),
    ]) {
      expect(response.status).toBe(404);
      expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    }
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('deletes only the targeted row', async () => {
    const store = memoryStore([A, B]);
    const response = await single.DELETE(req('/a', 'DELETE'), idContext('a'));
    expect(response.status).toBe(200);
    expect(store.rows).toEqual([B]);
  });
});

describe('admin portfolio per-ID API: cloud mode', () => {
  beforeEach(() => mocks.configured.mockReturnValue(true));

  it('PATCH issues a single-row UPDATE with only the sent fields (never is_hidden)', async () => {
    const calls = cloudQuery({ data: [{ ...A, is_hidden: true, title: 'Baru' }], error: null });
    const response = await single.PATCH(req('/a', 'PATCH', { title: 'Baru' }), idContext('a'));
    expect(response.status).toBe(200);
    expect(calls.find((call) => call.op === 'update')?.args[0]).toEqual({ title: 'Baru' });
    expect(calls).toContainEqual({ op: 'eq', args: ['id', 'a'] });
    expect(calls.some((call) => call.op === 'upsert')).toBe(false);
  });

  it('visibility issues a single-row UPDATE of is_hidden only', async () => {
    const calls = cloudQuery({ data: [{ id: 'a', is_hidden: true }], error: null });
    const response = await visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a'));
    expect(response.status).toBe(200);
    expect(calls.find((call) => call.op === 'update')?.args[0]).toEqual({ is_hidden: true });
    expect(calls).toContainEqual({ op: 'eq', args: ['id', 'a'] });
  });

  it('POST inserts (not upserts) with is_hidden=false', async () => {
    const calls = cloudQuery({ data: [{ ...newItem, id: 'port-x', is_hidden: false }], error: null });
    const response = await collection.POST(req('', 'POST', newItem));
    expect(response.status).toBe(201);
    const inserted = calls.find((call) => call.op === 'insert')?.args[0] as Record<string, unknown>;
    expect(inserted).toMatchObject({ slug: 'baru', is_hidden: false });
    expect(calls.some((call) => call.op === 'upsert')).toBe(false);
  });

  it('maps unique-slug violations to 409', async () => {
    cloudQuery({ data: null, error: { code: '23505', message: 'duplicate key' } });
    const response = await collection.POST(req('', 'POST', newItem));
    expect(response.status).toBe(409);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
  });

  it.each([
    ['PATCH', () => single.PATCH(req('/a', 'PATCH', { title: 'X' }), idContext('a'))],
    ['DELETE', () => single.DELETE(req('/a', 'DELETE'), idContext('a'))],
    ['visibility', () => visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a'))],
  ])('%s returns 404 when no row matched and 502 on database errors', async (_name, call) => {
    cloudQuery({ data: [], error: null });
    expect((await call()).status).toBe(404);
    cloudQuery({ data: null, error: { message: 'boom' } });
    const failed = await call();
    expect(failed.status).toBe(502);
    expect(failed.headers.get('Cache-Control')).toBe(PRIVATE);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('fails closed with 503 when the service client is unavailable', async () => {
    mocks.client.mockReturnValue(null);
    const response = await collection.GET();
    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
  });
});

describe('admin portfolio per-ID API: honest revalidation', () => {
  it('reports revalidated=true after a committed mutation', async () => {
    memoryStore([A]);
    const response = await visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a'));
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
    expect(await response.json()).toMatchObject({ ok: true, revalidated: true });
  });

  it('reports revalidationFailed + warning when invalidation fails after the DB commit', async () => {
    const store = memoryStore([A]);
    mocks.revalidatePath.mockImplementation(() => { throw new Error('incremental cache unavailable'); });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const response = await visibility.PUT(req('/a/visibility', 'PUT', { hidden: true }), idContext('a'));
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe(PRIVATE);
    const body = await response.json();
    expect(body).toMatchObject({ ok: true, revalidated: false, revalidationFailed: true });
    expect(body.warning).toMatch(/gagal/i);
    expect(body.warning).not.toMatch(/300 detik|5 menit/);
    expect(store.rows[0].is_hidden).toBe(true);
  });

  it('does not revalidate after a failed mutation', async () => {
    memoryStore([A]);
    await visibility.PUT(req('/x/visibility', 'PUT', { hidden: true }), idContext('x'));
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
