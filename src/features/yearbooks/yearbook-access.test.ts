import { describe, expect, it } from 'vitest';
import {
  getYearbooksForMember,
  getYearbookBySlugForMember,
  DEMO_YEARBOOKS,
} from './yearbook-data';
import type { MemberSessionData } from '@/lib/member-auth';

describe('school-scoped yearbook access and isolation', () => {
  const memberCakrawala: MemberSessionData = {
    memberId: 'mem-cakrawala-1',
    email: 'cakrawala@satukelas.com',
    name: 'Budi Cakrawala',
    schoolId: 'school-cakrawala',
    schoolName: 'Sekolah Demo Cakrawala',
    role: 'student',
    assignedYearbookIds: ['demo-yb-01'],
    expiresAt: Date.now() + 86400000,
  };

  const memberArunika: MemberSessionData = {
    memberId: 'mem-arunika-1',
    email: 'arunika@satukelas.com',
    name: 'Siti Arunika',
    schoolId: 'school-arunika',
    schoolName: 'Sekolah Demo Arunika',
    role: 'student',
    assignedYearbookIds: ['demo-yb-02'],
    expiresAt: Date.now() + 86400000,
  };

  const memberNawasena: MemberSessionData = {
    memberId: 'mem-nawasena-1',
    email: 'nawasena@satukelas.com',
    name: 'Reza Nawasena',
    schoolId: 'school-nawasena',
    schoolName: 'Sekolah Demo Nawasena',
    role: 'student',
    assignedYearbookIds: ['demo-yb-03'],
    expiresAt: Date.now() + 86400000,
  };

  const memberCakrawalaUnassigned: MemberSessionData = {
    memberId: 'mem-cakrawala-unassigned',
    email: 'unassigned@cakrawala.com',
    name: 'Siswa Belum Di-assign',
    schoolId: 'school-cakrawala',
    schoolName: 'Sekolah Demo Cakrawala',
    role: 'student',
    assignedYearbookIds: [],
    expiresAt: Date.now() + 86400000,
  };

  it('ensures every yearbook has a schoolId and schoolName', () => {
    for (const book of DEMO_YEARBOOKS) {
      expect(book.schoolId).toBeDefined();
      expect(book.schoolId).toBeTypeOf('string');
      expect(book.schoolId.length).toBeGreaterThan(0);
      expect(book.schoolName).toBeDefined();
      expect(book.schoolName.length).toBeGreaterThan(0);
    }
  });

  describe('catalog filtering (getYearbooksForMember)', () => {
    it('returns ONLY yearbooks matching Member Cakrawala school', () => {
      const books = getYearbooksForMember(memberCakrawala);
      expect(books.length).toBeGreaterThan(0);
      expect(books.every((b) => b.schoolId === 'school-cakrawala')).toBe(true);
      expect(books.some((b) => b.slug === 'ruang-bertumbuh-2026')).toBe(true);
      // Must NOT include books from Arunika or Nawasena
      expect(books.some((b) => b.slug === 'frekuensi-kita-2025')).toBe(false);
      expect(books.some((b) => b.slug === 'arsip-hari-ini-2024')).toBe(false);
    });

    it('returns ONLY yearbooks matching Member Arunika school', () => {
      const books = getYearbooksForMember(memberArunika);
      expect(books.length).toBeGreaterThan(0);
      expect(books.every((b) => b.schoolId === 'school-arunika')).toBe(true);
      expect(books.some((b) => b.slug === 'frekuensi-kita-2025')).toBe(true);
      // Must NOT include books from Cakrawala or Nawasena
      expect(books.some((b) => b.slug === 'ruang-bertumbuh-2026')).toBe(false);
      expect(books.some((b) => b.slug === 'arsip-hari-ini-2024')).toBe(false);
    });

    it('returns ONLY yearbooks matching Member Nawasena school', () => {
      const books = getYearbooksForMember(memberNawasena);
      expect(books.length).toBeGreaterThan(0);
      expect(books.every((b) => b.schoolId === 'school-nawasena')).toBe(true);
      expect(books.some((b) => b.slug === 'arsip-hari-ini-2024')).toBe(true);
      // Must NOT include books from Cakrawala or Arunika
      expect(books.some((b) => b.slug === 'ruang-bertumbuh-2026')).toBe(false);
      expect(books.some((b) => b.slug === 'frekuensi-kita-2025')).toBe(false);
    });

    it('returns empty array when member session is null (anonymous)', () => {
      const books = getYearbooksForMember(null);
      expect(books).toEqual([]);
    });

    it('returns empty array when member has NO assigned yearbooks (assignedYearbookIds is empty)', () => {
      const books = getYearbooksForMember(memberCakrawalaUnassigned);
      expect(books).toEqual([]);
    });

    it('returns empty array when member has undefined assignedYearbookIds', () => {
      const books = getYearbooksForMember({
        ...memberCakrawala,
        assignedYearbookIds: undefined,
      });
      expect(books).toEqual([]);
    });

    it('does NOT return books from another school even if foreign id is injected into assignedYearbookIds', () => {
      const tamperedMember: MemberSessionData = {
        ...memberCakrawala,
        assignedYearbookIds: ['demo-yb-02'], // demo-yb-02 is from Arunika, member is from Cakrawala
      };
      const books = getYearbooksForMember(tamperedMember);
      expect(books).toEqual([]);
    });
  });

  describe('single yearbook slug access (getYearbookBySlugForMember)', () => {
    it('allows access to yearbook belonging to member own school', () => {
      const book = getYearbookBySlugForMember('ruang-bertumbuh-2026', memberCakrawala);
      expect(book).not.toBeNull();
      expect(book?.slug).toBe('ruang-bertumbuh-2026');
      expect(book?.schoolId).toBe('school-cakrawala');
    });

    it('returns null (uniform 404 denial) when member accesses unassigned yearbook in own school', () => {
      const book = getYearbookBySlugForMember('ruang-bertumbuh-2026', memberCakrawalaUnassigned);
      expect(book).toBeNull();
    });

    it('returns null (uniform 404 denial) when member accesses another school yearbook', () => {
      // Member Cakrawala tries to access Arunika's book
      const foreignBook1 = getYearbookBySlugForMember('frekuensi-kita-2025', memberCakrawala);
      expect(foreignBook1).toBeNull();

      // Member Arunika tries to access Cakrawala's book
      const foreignBook2 = getYearbookBySlugForMember('ruang-bertumbuh-2026', memberArunika);
      expect(foreignBook2).toBeNull();

      // Member Nawasena tries to access Arunika's book
      const foreignBook3 = getYearbookBySlugForMember('frekuensi-kita-2025', memberNawasena);
      expect(foreignBook3).toBeNull();
    });

    it('returns null for completely non-existent slug (identical response to cross-school denial)', () => {
      const nonExistent = getYearbookBySlugForMember('buku-tidak-pernah-ada', memberCakrawala);
      expect(nonExistent).toBeNull();
    });

    it('returns null when anonymous user tries to access any slug', () => {
      const anonymous1 = getYearbookBySlugForMember('ruang-bertumbuh-2026', null);
      expect(anonymous1).toBeNull();

      const anonymous2 = getYearbookBySlugForMember('frekuensi-kita-2025', null);
      expect(anonymous2).toBeNull();
    });
  });
});
