import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createArTracker, updateArTracker, deleteArTracker, getArTrackers,
  createArObject, updateArObject, deleteArObject, getArObjects, getActiveArTargets,
} from './ar-management';
import { INITIAL_AR_TRACKERS, INITIAL_AR_OBJECTS } from './data/mock-data';

const mocks = vi.hoisted(() => ({
  configured: vi.fn(), service: vi.fn(), localRead: vi.fn(), localWrite: vi.fn(),
}));
vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured, createAdminServiceClient: mocks.service,
}));
vi.mock('./local-content-store', () => ({
  readLocalContent: mocks.localRead, writeLocalContent: mocks.localWrite,
}));
vi.mock('./supabase/client', () => ({
  isSupabaseConfigured: () => true,
  createClient: () => { throw new Error('Browser/anonymous client must not be used for AR persistence'); },
}));

const tracker = INITIAL_AR_TRACKERS[0];
const object = INITIAL_AR_OBJECTS[0];
type Result = { data: unknown; error: unknown };
function database(read?: Result, mutation?: Result) {
  const tables = Object.fromEntries(['ar_trackers', 'ar_objects'].map((name) => {
    let changedId = '';
    const query = {
      select: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
      then(resolve: (result: Result) => unknown) {
        return Promise.resolve(read ?? { data: name === 'ar_trackers' ? [tracker] : [object], error: null }).then(resolve);
      },
    };
    const change = {
      eq: vi.fn((_key, id: string) => { changedId = id; return change; }),
      select: vi.fn(async () => mutation ?? { data: [{ id: changedId }], error: null }),
    };
    return [name, {
      select: vi.fn(() => query),
      insert: vi.fn((row: { id: string }) => { changedId = row.id; return change; }),
      update: vi.fn(() => change), delete: vi.fn(() => change), change, query,
    }];
  }));
  const client = { from: vi.fn((name: string) => tables[name]) };
  mocks.service.mockReturnValue(client);
  return tables;
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.configured.mockReturnValue(true);
  mocks.localRead.mockImplementation(async (_key: string, fallback: unknown) => fallback);
});

const reads = [
  { name: 'trackers', run: () => getArTrackers() },
  { name: 'objects', run: () => getArObjects() },
  { name: 'public targets', run: () => getActiveArTargets() },
];
const mutations = [
  { name: 'create tracker', table: 'ar_trackers', method: 'insert' as const, run: () => createArTracker({ ...tracker, id: 'new-tracker' }) },
  { name: 'update tracker', table: 'ar_trackers', method: 'update' as const, run: () => updateArTracker(tracker.id, { name: 'Updated' }) },
  { name: 'delete tracker', table: 'ar_trackers', method: 'delete' as const, run: () => deleteArTracker(tracker.id) },
  { name: 'create object', table: 'ar_objects', method: 'insert' as const, run: () => createArObject({ ...object, id: 'new-object' }) },
  { name: 'update object', table: 'ar_objects', method: 'update' as const, run: () => updateArObject(object.id, { name: 'Updated' }) },
  { name: 'delete object', table: 'ar_objects', method: 'delete' as const, run: () => deleteArObject(object.id) },
];

describe('AR authoritative cloud storage', () => {
  it.each(reads)('honors an empty cloud $name collection', async ({ run }) => {
    database({ data: [], error: null });
    await expect(run()).resolves.toEqual([]);
    expect(mocks.localRead).not.toHaveBeenCalled();
  });
  it.each(reads)('fails closed on $name database errors', async ({ run }) => {
    database({ data: null, error: { message: 'private database failure' } });
    await expect(run()).rejects.toThrow();
    expect(mocks.localRead).not.toHaveBeenCalled();
  });
  it.each([...reads, ...mutations])('fails closed without a service client: $name', async ({ run }) => {
    mocks.service.mockReturnValue(null);
    await expect(run()).rejects.toThrow();
    expect(mocks.localRead).not.toHaveBeenCalled();
    expect(mocks.localWrite).not.toHaveBeenCalled();
  });
  it.each(mutations)('confirms scoped $name mutations by returned IDs', async ({ run, table, method }) => {
    const tables = database();
    await run();
    expect(tables[table][method]).toHaveBeenCalledOnce();
    expect(tables[table].change.select).toHaveBeenCalledWith('id');
    if (method !== 'insert') expect(tables[table].change.eq).toHaveBeenCalledWith('id', table === 'ar_trackers' ? tracker.id : object.id);
    expect(mocks.localWrite).not.toHaveBeenCalled();
    expect(mocks.localRead).not.toHaveBeenCalled();
  });
  it.each(mutations)('rejects unconfirmed $name without local fallback', async ({ run }) => {
    for (const result of [
      { data: [], error: null },
      { data: [{ id: 'wrong-id' }], error: null },
      { data: null, error: { message: 'denied' } },
    ]) {
      database(undefined, result);
      await expect(run()).rejects.toThrow();
    }
    expect(mocks.localWrite).not.toHaveBeenCalled();
  });
});
