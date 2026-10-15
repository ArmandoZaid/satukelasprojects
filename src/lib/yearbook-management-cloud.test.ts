import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { getYearbooks, createYearbook, updateYearbook, deleteYearbook } from './yearbook-management';

vi.mock('./supabase/server', () => ({
  createAdminServiceClient: vi.fn(),
  isServerSupabaseConfigured: vi.fn(),
}));

type DatabaseResult = { data: unknown; error: unknown };
const cloudBook = {
  id: 'yb-cloud', school_id: 'school-cakrawala', school_name: 'Sekolah Cakrawala',
  schools: { name: 'Sekolah Cakrawala' }, slug: 'cloud-book', title: 'Cloud Book',
  cohort: '2026', year: 2026, is_published: true, created_at: '2026-01-01T00:00:00Z',
};

function mockDatabase(
  readResult: DatabaseResult = { data: [cloudBook], error: null },
  mutationResult: DatabaseResult = { data: [{ id: cloudBook.id }], error: null },
) {
  const mutation = {
    eq: vi.fn().mockReturnThis(),
    select: vi.fn().mockResolvedValue(mutationResult),
  };
  const table = {
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue(readResult),
    insert: vi.fn().mockReturnValue(mutation),
    update: vi.fn().mockReturnValue(mutation),
    delete: vi.fn().mockReturnValue(mutation),
  };
  const client = { from: vi.fn().mockReturnValue(table) };
  vi.mocked(createAdminServiceClient).mockReturnValue(client as unknown as ReturnType<typeof createAdminServiceClient>);
  return { client, table, mutation };
}

let directory = '';
beforeEach(async () => {
  vi.resetAllMocks();
  directory = await mkdtemp(join(tmpdir(), 'satukelas-yearbook-cloud-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
  vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
  await writeLocalContent('yearbooks', [{ id: 'stale-local-book', isPublished: true }]);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true, force: true });
});

const mutations = [
  { name: 'create', run: () => createYearbook({ id: 'yb-created', schoolId: 'school-cakrawala', title: 'Created', cohort: '2026', year: 2026 }), expectedId: 'yb-created' },
  { name: 'update', run: () => updateYearbook(cloudBook.id, { isPublished: false }), expectedId: cloudBook.id },
  { name: 'delete', run: () => deleteYearbook(cloudBook.id), expectedId: cloudBook.id },
];

describe('cloud yearbook persistence', () => {
  it.each(mutations)('rejects an unconfirmed $name mutation without changing the local store', async ({ run }) => {
    mockDatabase(undefined, { data: [], error: null });

    await expect(run()).rejects.toThrow();
    expect(await readLocalContent('yearbooks', [])).toEqual([{ id: 'stale-local-book', isPublished: true }]);
  });
  it.each(mutations)('rejects database errors and mismatched IDs for $name', async ({ run }) => {
    for (const result of [
      { data: null, error: { message: 'permission denied' } },
      { data: [{ id: 'wrong-id' }], error: null },
    ]) {
      mockDatabase(undefined, result);
      await expect(run()).rejects.toThrow();
    }
  });

  it.each(mutations)('confirms $name by returned ID without mirroring private data locally', async ({ run, expectedId, name }) => {
    const { client, mutation } = mockDatabase(undefined, { data: [{ id: expectedId }], error: null });

    const result = await run();
    if (name === 'delete') expect(result).toBe(true);
    else expect(result).toMatchObject({ id: expectedId });
    expect(mutation.select).toHaveBeenCalledWith('id');
    expect(client.from.mock.calls.every(([table]) => table === 'yearbooks')).toBe(true);
    expect(await readLocalContent('yearbooks', [])).toEqual([{ id: 'stale-local-book', isPublished: true }]);
  });

  it('treats an empty cloud catalog as authoritative', async () => {
    mockDatabase({ data: [], error: null });
    await expect(getYearbooks()).resolves.toEqual([]);
  });

  it('fails closed if the service client is unavailable', async () => {
    vi.mocked(createAdminServiceClient).mockReturnValue(null);
    await expect(getYearbooks()).rejects.toThrow();
  });

  it('does not resurrect stale local books when the configured database read fails', async () => {
    mockDatabase({ data: null, error: { message: 'database unavailable' } });

    await expect(getYearbooks()).rejects.toThrow();
    expect(await readLocalContent('yearbooks', [])).toEqual([{ id: 'stale-local-book', isPublished: true }]);
  });
});
