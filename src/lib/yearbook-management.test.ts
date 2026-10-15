import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { rm, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import {
  getYearbooks,
  createYearbook,
  getYearbookById,
  getYearbookBySlug,
  updateYearbook,
  deleteYearbook,
  getPublishedYearbooksForMember,
  getPublishedYearbookBySlugForMember,
} from './yearbook-management';
import { createMember, getMemberById } from './member-management';
import type { YearbookPage } from '@/features/yearbooks/yearbook-data';

const pages: YearbookPage[] = [
  { number: 0, kind: 'front-cover', layout: 'cover', kicker: '', title: 'Depan' },
  { number: 1, kind: 'back-cover', layout: 'cover', kicker: '', title: 'Belakang' },
];

const TEST_DATA_DIR = join(process.cwd(), '.satukelas-data-test-yb');

describe('Yearbook Management & Access Control', () => {
  const originalEnv = process.env.SATUKELAS_LOCAL_DATA_DIR;

  beforeEach(async () => {
    process.env.SATUKELAS_LOCAL_DATA_DIR = TEST_DATA_DIR;
    await rm(TEST_DATA_DIR, { recursive: true, force: true });
    await mkdir(TEST_DATA_DIR, { recursive: true });
  });

  afterEach(async () => {
    await rm(TEST_DATA_DIR, { recursive: true, force: true });
    if (originalEnv) {
      process.env.SATUKELAS_LOCAL_DATA_DIR = originalEnv;
    } else {
      delete process.env.SATUKELAS_LOCAL_DATA_DIR;
    }
  });

  it('performs CRUD on yearbooks with unique constraints and cascade assignment cleanup', async () => {
    // 1. Initial yearbooks should be empty or seeded
    const initial = await getYearbooks();
    expect(Array.isArray(initial)).toBe(true);

    // 2. Create a yearbook
    const created = await createYearbook({
      id: 'test-yb-01',
      schoolId: 'school-cakrawala',
      schoolName: 'Sekolah Demo Cakrawala',
      slug: 'buku-tahunan-cakrawala-2026',
      title: 'Buku Tahunan Cakrawala 2026',
      cohort: 'Angkatan 2026',
      year: 2026,
      edition: 'Edisi Pertama',
      description: 'Kenangan indah angkatan 2026',
      isPublished: true,
      pages,
      tags: ['digital', 'bts'],
    });

    expect(created.id).toBe('test-yb-01');
    expect(created.title).toBe('Buku Tahunan Cakrawala 2026');
    expect(created.schoolName).toBe('Sekolah Demo Cakrawala');
    expect(created.isPublished).toBe(true);

    // 3. Reject duplicate slug or ID
    await expect(
      createYearbook({
        id: 'test-yb-01',
        schoolId: 'school-cakrawala',
        schoolName: 'Sekolah Demo Cakrawala',
        slug: 'buku-tahunan-cakrawala-2026-beda',
        title: 'Buku Lain',
        cohort: 'Angkatan 2026',
        year: 2026,
      }),
    ).rejects.toThrow();

    await expect(
      createYearbook({
        id: 'test-yb-02',
        schoolId: 'school-cakrawala',
        schoolName: 'Sekolah Demo Cakrawala',
        slug: 'buku-tahunan-cakrawala-2026',
        title: 'Buku Lain Lagi',
        cohort: 'Angkatan 2026',
        year: 2026,
      }),
    ).rejects.toThrow();

    // 4. Read by ID and Slug
    const byId = await getYearbookById('test-yb-01');
    expect(byId).not.toBeNull();
    expect(byId?.slug).toBe('buku-tahunan-cakrawala-2026');

    const bySlug = await getYearbookBySlug('buku-tahunan-cakrawala-2026');
    expect(bySlug).not.toBeNull();
    expect(bySlug?.id).toBe('test-yb-01');

    // 5. Update yearbook
    const updated = await updateYearbook('test-yb-01', {
      title: 'Buku Tahunan Cakrawala 2026 (Revisi)',
      isPublished: false,
    });
    expect(updated).not.toBeNull();
    expect(updated?.title).toBe('Buku Tahunan Cakrawala 2026 (Revisi)');
    expect(updated?.isPublished).toBe(false);

    await createYearbook({ id: 'other-yb', schoolId: 'school-cakrawala', title: 'Buku Lain', cohort: '2026', year: 2026 });

    // 6. Create a member assigned to this yearbook
    const member = await createMember({
      email: 'siswa@cakrawala.test',
      password: 'Password123!',
      name: 'Siswa Cakrawala',
      schoolId: 'school-cakrawala',
      schoolName: 'Sekolah Demo Cakrawala',
      role: 'student',
      assignedYearbookIds: ['test-yb-01', 'other-yb'],
    });
    expect(member.assignedYearbookIds).toContain('test-yb-01');

    // 7. Delete yearbook should cascade and remove from member assignments
    const deleted = await deleteYearbook('test-yb-01');
    expect(deleted).toBe(true);

    const reFetched = await getYearbookById('test-yb-01');
    expect(reFetched).toBeNull();

    const memberAfterDelete = await getMemberById(member.id);
    expect(memberAfterDelete?.assignedYearbookIds).not.toContain('test-yb-01');
    expect(memberAfterDelete?.assignedYearbookIds).toEqual(['other-yb']);
  });

  it('strictly enforces school isolation, explicit assignment, and published status', async () => {
    // Setup books
    await createYearbook({
      id: 'yb-cakrawala-pub',
      schoolId: 'school-cakrawala',
      schoolName: 'Sekolah Demo Cakrawala',
      slug: 'cakrawala-published',
      title: 'Cakrawala Published',
      cohort: '2026',
      year: 2026,
      isPublished: true,
      pages,
    });

    await createYearbook({
      id: 'yb-cakrawala-draft',
      schoolId: 'school-cakrawala',
      schoolName: 'Sekolah Demo Cakrawala',
      slug: 'cakrawala-draft',
      title: 'Cakrawala Draft',
      cohort: '2026',
      year: 2026,
      isPublished: false,
    });

    await createYearbook({
      id: 'yb-arunika-pub',
      schoolId: 'school-arunika',
      schoolName: 'Sekolah Demo Arunika',
      slug: 'arunika-published',
      title: 'Arunika Published',
      cohort: '2026',
      year: 2026,
      isPublished: true,
      pages,
    });

    // Member Cakrawala with assignment to published book only
    const memberCakrawalaAssigned = {
      schoolId: 'school-cakrawala',
      assignedYearbookIds: ['yb-cakrawala-pub', 'yb-cakrawala-draft'],
    };

    // Member Cakrawala WITHOUT assignment
    const memberCakrawalaUnassigned = {
      schoolId: 'school-cakrawala',
      assignedYearbookIds: [],
    };

    // Member Arunika with assignment to Arunika book
    const memberArunika = {
      schoolId: 'school-arunika',
      assignedYearbookIds: ['yb-arunika-pub'],
    };

    // 1. Catalog for assigned Cakrawala member returns only published assigned book
    const cakrawalaList = await getPublishedYearbooksForMember(memberCakrawalaAssigned);
    expect(cakrawalaList.map((y) => y.id)).toEqual(['yb-cakrawala-pub']);

    // 2. Catalog for unassigned Cakrawala member returns empty list
    const unassignedList = await getPublishedYearbooksForMember(memberCakrawalaUnassigned);
    expect(unassignedList).toEqual([]);

    // 3. Catalog for Arunika member returns only Arunika book
    const arunikaList = await getPublishedYearbooksForMember(memberArunika);
    expect(arunikaList.map((y) => y.id)).toEqual(['yb-arunika-pub']);

    // 4. Uniform 404 denial for slug queries:
    // a) Authorized: assigned Cakrawala member accessing cakrawala-published -> SUCCESS
    const accessOk = await getPublishedYearbookBySlugForMember('cakrawala-published', memberCakrawalaAssigned);
    expect(accessOk).not.toBeNull();
    expect(accessOk?.id).toBe('yb-cakrawala-pub');

    // b) Denied: Draft book even if assigned -> returns null (uniform 404)
    const accessDraft = await getPublishedYearbookBySlugForMember('cakrawala-draft', memberCakrawalaAssigned);
    expect(accessDraft).toBeNull();

    // c) Denied: Wrong school even if somehow id is assigned -> returns null (uniform 404)
    const crossSchoolMember = {
      schoolId: 'school-cakrawala',
      assignedYearbookIds: ['yb-arunika-pub'],
    };
    const accessCrossSchool = await getPublishedYearbookBySlugForMember('arunika-published', crossSchoolMember);
    expect(accessCrossSchool).toBeNull();

    // d) Denied: Same school but unassigned -> returns null (uniform 404)
    const accessUnassigned = await getPublishedYearbookBySlugForMember('cakrawala-published', memberCakrawalaUnassigned);
    expect(accessUnassigned).toBeNull();

    // e) Denied: Anonymous/null member -> returns null
    const accessAnon = await getPublishedYearbookBySlugForMember('cakrawala-published', null);
    expect(accessAnon).toBeNull();
  });
});
