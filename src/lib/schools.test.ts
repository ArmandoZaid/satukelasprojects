import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  DEFAULT_SCHOOLS,
  getSchoolById,
  getSchoolName,
  getSchools,
  getSchoolByIdAsync,
  createSchool,
  updateSchool,
  deleteSchool,
  slugifySchoolName,
} from './schools';

import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { readLocalContent, writeLocalContent } from './local-content-store';

let tempDir = '';

// Mock Supabase so tests run against local store deterministically
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: vi.fn(() => false),
  createAdminServiceClient: vi.fn(() => null),
}));

// Mock yearbook & member management for foreign key / relation checks
const mockYearbooks = vi.hoisted(() => vi.fn().mockResolvedValue([]));
const mockMembers = vi.hoisted(() => vi.fn().mockResolvedValue([]));

vi.mock('@/lib/yearbook-management', () => ({
  getYearbooks: mockYearbooks,
}));

vi.mock('@/lib/member-management', () => ({
  getMembers: mockMembers,
}));

beforeEach(async () => {
  vi.mocked(isServerSupabaseConfigured).mockReturnValue(false);
  vi.mocked(createAdminServiceClient).mockReturnValue(null);
  tempDir = await mkdtemp(join(process.env.TMPDIR || tmpdir(), 'satukelas-schools-test-'));
  process.env.SATUKELAS_LOCAL_DATA_DIR = tempDir;
  mockYearbooks.mockResolvedValue([]);
  mockMembers.mockResolvedValue([]);
});

afterEach(async () => {
  delete process.env.SATUKELAS_LOCAL_DATA_DIR;
  await rm(tempDir, { recursive: true, force: true });
  vi.clearAllMocks();
});

describe('schools data layer', () => {
  it('provides browser-safe shared defaults, types and slug helpers', async () => {
    const shared = await import('./schools-shared');
    expect(shared.DEFAULT_SCHOOLS).toEqual(DEFAULT_SCHOOLS);
    expect(shared.slugifySchoolName(' SMA Negeri 1! ')).toBe('sma-negeri-1');
    const { readFile } = await import('node:fs/promises');
    const source = await readFile(new URL('./schools-shared.ts', import.meta.url), 'utf8');
    expect(source).not.toMatch(/(?:from|import\s*)\s*['"](?:node:|\.\/supabase|\.\/member|\.\/yearbook|\.\/local)/);
  });

  describe('authoritative catalog reads', () => {
    it('does not resurrect a deleted default school', async () => {
      await getSchools();
      await deleteSchool(DEFAULT_SCHOOLS[0].id);
      expect(await getSchoolByIdAsync(DEFAULT_SCHOOLS[0].id)).toBeUndefined();
      await expect(updateSchool(DEFAULT_SCHOOLS[0].id, { name: 'Ghost' })).rejects.toThrow(/tidak ditemukan/);
      await writeLocalContent('schools', []);
      expect(await getSchools()).toEqual([]);
      expect(await getSchoolByIdAsync(DEFAULT_SCHOOLS[1].id)).toBeUndefined();
    });

    it.each(['missing-client', 'error', 'thrown', 'invalid', 'empty'])('never falls back from cloud catalog: %s', async (mode) => {
      const local = [{ ...DEFAULT_SCHOOLS[0], name: 'Local must stay untouched' }];
      await writeLocalContent('schools', local);
      vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
      const order = mode === 'thrown' ? vi.fn().mockRejectedValue(new Error('cloud unavailable')) : vi.fn().mockResolvedValue({
        data: mode === 'empty' ? [] : mode === 'invalid' ? null : local,
        error: mode === 'error' ? { message: 'cloud unavailable' } : null,
      });
      if (mode !== 'missing-client') vi.mocked(createAdminServiceClient).mockReturnValue({ from: () => ({ select: () => ({ order }) }) } as unknown as NonNullable<ReturnType<typeof createAdminServiceClient>>);
      if (mode === 'empty') {
        expect(await getSchools()).toEqual([]);
        expect(await getSchoolByIdAsync(local[0].id)).toBeUndefined();
      } else await expect(getSchools()).rejects.toThrow();
      expect(await readLocalContent('schools', [])).toEqual(local);
    });
  });

  describe('cloud mutations', () => {
    function cloud(result: { data: unknown; error: unknown }) {
      vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
      const existing = { ...DEFAULT_SCHOOLS[0], established_year: 1990, address: 'Old' };
      const selectMutation = vi.fn().mockReturnValue({ single: vi.fn().mockResolvedValue(result), then: (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve) });
      const eq = vi.fn().mockReturnValue({ select: selectMutation, then: (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve) });
      const insert = vi.fn().mockReturnValue({ select: selectMutation });
      const update = vi.fn().mockReturnValue({ eq });
      const remove = vi.fn().mockReturnValue({ eq });
      vi.mocked(createAdminServiceClient).mockReturnValue({ from: () => ({ select: () => ({ order: vi.fn().mockResolvedValue({ data: [existing], error: null }) }), insert, update, delete: remove }) } as unknown as NonNullable<ReturnType<typeof createAdminServiceClient>>);
      return { existing, insert, update, remove, selectMutation };
    }

    it.each(['create', 'update', 'delete'] as const)('fails closed on %s error without touching local data', async (operation) => {
      await writeLocalContent('schools', DEFAULT_SCHOOLS);
      const { existing } = cloud({ data: null, error: { message: 'secret cloud failure' } });
      const run = () => operation === 'create' ? createSchool({ name: 'Cloud Only' }) : operation === 'update' ? updateSchool(existing.id, { name: 'Changed' }) : deleteSchool(existing.id);
      await expect(run()).rejects.toThrow();
      expect(await readLocalContent('schools', [])).toEqual(DEFAULT_SCHOOLS);
    });

    it.each(['create', 'update', 'delete'] as const)('verifies affected IDs on %s', async (operation) => {
      for (const rows of [null, [], [{ id: 'wrong' }], [{ id: DEFAULT_SCHOOLS[0].id }, { id: 'extra' }]]) {
        const { existing } = cloud({ data: rows, error: null });
        const run = () => operation === 'create' ? createSchool({ name: 'Cloud Only' }) : operation === 'update' ? updateSchool(existing.id, { name: 'Changed' }) : deleteSchool(existing.id);
        await expect(run()).rejects.toThrow();
        expect(await readLocalContent('schools', [])).toEqual([]);
      }
    });

    it('persists optional fields and returns the verified cloud row on create', async () => {
      const row = { id: 'school-cloud-only', slug: 'cloud-only', name: 'Cloud Only', city: 'Surabaya', established_year: 1991, address: 'Jalan Baru' };
      const { insert } = cloud({ data: [row], error: null });
      expect(await createSchool({ name: row.name, established_year: 1991, address: ' Jalan Baru ' })).toEqual(row);
      expect(insert).toHaveBeenCalledWith(expect.objectContaining({ established_year: 1991, address: 'Jalan Baru' }));
    });

    it('persists explicit null clears and slug edits on update', async () => {
      const row = { ...DEFAULT_SCHOOLS[0], slug: 'new-slug', established_year: null, address: null };
      const { update } = cloud({ data: [row], error: null });
      expect(await updateSchool(row.id, { slug: 'New Slug', established_year: null, address: null })).toEqual(row);
      expect(update).toHaveBeenCalledWith(expect.objectContaining({ slug: 'new-slug', established_year: null, address: null, updated_at: expect.any(String) }));
    });

    it('deletes only after the exact cloud ID is confirmed', async () => {
      const { existing, selectMutation } = cloud({ data: [{ id: DEFAULT_SCHOOLS[0].id }], error: null });
      expect((await deleteSchool(existing.id)).success).toBe(true);
      expect(selectMutation).toHaveBeenCalledWith('id');
    });
  });

  describe('input validation and local field semantics', () => {
    it.each([
      null, [], {}, { name: 12 }, { name: 'A' }, { name: 'School', city: false },
      { name: 'School', city: ' ' }, { name: 'School', slug: '!!!' }, { name: '!!!' },
      { name: 'School', established_year: '1990' }, { name: 'School', established_year: 1990.2 },
      { name: 'School', established_year: 1799 }, { name: 'School', established_year: 2101 },
      { name: 'School', established_year: true }, { name: 'School', address: {} },
      { name: 'School', id: 'injected' },
    ])('rejects invalid create %# before seeding or writing', async (input) => {
      await expect(createSchool(input as Parameters<typeof createSchool>[0])).rejects.toThrow();
      expect(await readLocalContent('schools', [])).toEqual([]);
    });

    it('preserves omitted fields, clears explicit nulls and updates slug without changing ID', async () => {
      const created = await createSchool({ name: 'Optional Fields', established_year: 1990, address: ' Main Street ' });
      expect(await updateSchool(created.id, { name: 'Renamed' })).toMatchObject({ established_year: 1990, address: 'Main Street' });
      expect(await updateSchool(created.id, { slug: 'New Slug', established_year: null, address: null })).toMatchObject({ id: created.id, slug: 'new-slug', established_year: null, address: null });
      expect(await getSchoolByIdAsync(created.id)).toMatchObject({ established_year: null, address: null });
    });

    it('rejects empty/malformed updates and duplicate slug without mutating records', async () => {
      const school = await createSchool({ name: 'To Update' });
      const before = await getSchools();
      for (const input of [{}, { city: false }, { slug: '' }, { established_year: 1 }, { address: false }, { id: 'spoof' }]) {
        await expect(updateSchool(school.id, input as Parameters<typeof updateSchool>[1])).rejects.toThrow();
        expect(await getSchools()).toEqual(before);
      }
      await expect(updateSchool(school.id, { slug: DEFAULT_SCHOOLS[0].slug })).rejects.toMatchObject({ status: 409 });
      expect(await getSchools()).toEqual(before);
    });

    it('never seeds duplicate IDs after a slug edit', async () => {
      const first = await createSchool({ name: 'Same Name' });
      await updateSchool(first.id, { slug: 'different' });
      const second = await createSchool({ name: 'Same Name' });
      expect(second.id).not.toBe(first.id);
      expect(new Set((await getSchools()).map((s) => s.id)).size).toBe((await getSchools()).length);
    });
  });

  describe('synchronous legacy helpers', () => {
    it('returns default schools and finds school by id', () => {
      expect(DEFAULT_SCHOOLS.length).toBeGreaterThanOrEqual(3);
      const first = DEFAULT_SCHOOLS[0];
      expect(getSchoolById(first.id)).toEqual(first);
      expect(getSchoolName(first.id)).toBe(first.name);
      expect(getSchoolName('non-existent', 'Mitra Lain')).toBe('Mitra Lain');
    });

    it('slugifies school name correctly', () => {
      expect(slugifySchoolName('SMA Negeri 1 Surabaya')).toBe('sma-negeri-1-surabaya');
      expect(slugifySchoolName('SMK & SMA Nusantara 2026!')).toBe('smk-sma-nusantara-2026');
    });
  });

  describe('dynamic schools operations (local storage mode)', () => {
    it('initializes with DEFAULT_SCHOOLS when local storage is fresh', async () => {
      const schools = await getSchools();
      expect(schools.length).toBe(DEFAULT_SCHOOLS.length);
      expect(schools[0].id).toBe(DEFAULT_SCHOOLS[0].id);
    });

    it('creates a new school dynamically with unique id and slug', async () => {
      const newSchool = await createSchool({
        name: 'SMA Prestasi Bangsa',
        city: 'Surabaya',
      });

      expect(newSchool.id).toContain('prestasi-bangsa');
      expect(newSchool.name).toBe('SMA Prestasi Bangsa');
      expect(newSchool.city).toBe('Surabaya');
      expect(newSchool.slug).toBe('sma-prestasi-bangsa');

      const allSchools = await getSchools();
      expect(allSchools.some((s) => s.id === newSchool.id)).toBe(true);

      const fetched = await getSchoolByIdAsync(newSchool.id);
      expect(fetched).toEqual(newSchool);
    });

    it('rejects invalid school creation data', async () => {
      await expect(createSchool({ name: '' })).rejects.toThrow(/nama sekolah/i);
      await expect(createSchool({ name: '   ' })).rejects.toThrow(/nama sekolah/i);
      await expect(createSchool({ name: 'A' })).rejects.toThrow(/minimal/i);
    });

    it('updates an existing school', async () => {
      const school = await createSchool({
        name: 'SMK Bintang Gemilang',
        city: 'Malang',
      });

      const updated = await updateSchool(school.id, {
        name: 'SMK Bintang Gemilang Unggul',
        city: 'Surabaya',
      });

      expect(updated.name).toBe('SMK Bintang Gemilang Unggul');
      expect(updated.city).toBe('Surabaya');

      const fetched = await getSchoolByIdAsync(school.id);
      expect(fetched?.name).toBe('SMK Bintang Gemilang Unggul');
      expect(fetched?.city).toBe('Surabaya');
    });

    it('rejects updating non-existent school', async () => {
      await expect(updateSchool('non-existent', { name: 'Baru' })).rejects.toThrow(/tidak ditemukan/i);
    });

    it('prevents deletion if school has digital yearbooks attached', async () => {
      const school = await createSchool({
        name: 'SMA Terkait Buku',
        city: 'Surabaya',
      });

      mockYearbooks.mockResolvedValue([
        {
          id: 'yb-1',
          schoolId: school.id,
          title: 'Kenangan 2026',
        },
      ]);

      await expect(deleteSchool(school.id)).rejects.toThrow(/buku tahunan/i);
    });

    it('prevents deletion if school has registered members attached', async () => {
      const school = await createSchool({
        name: 'SMA Terkait Member',
        city: 'Surabaya',
      });

      mockMembers.mockResolvedValue([
        {
          id: 'mem-1',
          schoolId: school.id,
          name: 'Siswa A',
        },
      ]);

      await expect(deleteSchool(school.id)).rejects.toThrow(/anggota|member/i);
    });

    it('deletes school successfully when no relations exist', async () => {
      const school = await createSchool({
        name: 'SMA Bebas Relasi',
        city: 'Surabaya',
      });

      const result = await deleteSchool(school.id);
      expect(result.success).toBe(true);

      const all = await getSchools();
      expect(all.some((s) => s.id === school.id)).toBe(false);

      const fetched = await getSchoolByIdAsync(school.id);
      expect(fetched).toBeUndefined();
    });
  });
});
