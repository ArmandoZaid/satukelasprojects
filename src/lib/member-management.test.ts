import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  hashMemberPassword,
  verifyMemberPassword,
} from './member-management';
import { authenticateMemberCredentials } from './member-auth';
import { createYearbook } from './yearbook-management';
import { writeLocalContent } from './local-content-store';
import type { CreateMemberInput, UpdateMemberInput } from './member-management';

vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: () => false,
  createAdminServiceClient: vi.fn(() => { throw new Error('Local tests cannot use Supabase'); }),
}));

let dataDirectory: string;
beforeEach(async () => {
  dataDirectory = await mkdtemp(join(tmpdir(), 'satukelas-member-test-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDirectory);
  await writeLocalContent('yearbooks', [
    { id: 'demo-yb-01', schoolId: 'school-cakrawala', isPublished: true },
    { id: 'cakrawala-draft', schoolId: 'school-cakrawala', isPublished: false },
    { id: 'other-yb', schoolId: 'school-pelita', isPublished: true },
  ]);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dataDirectory, { recursive: true, force: true });
});

describe('local member email uniqueness', () => {
  const input = {
    email: 'new.member@example.test',
    name: 'Anggota Baru',
    schoolId: 'school-cakrawala',
    schoolName: 'Sekolah Demo Cakrawala',
    password: 'MemberPassword123!',
    assignedYearbookIds: ['demo-yb-01'],
  };

  it('rejects a duplicate normalized email on create without changing stored members', async () => {
    await getMembers();
    const before = await readFile(join(dataDirectory, 'members.json'), 'utf8');

    await expect(createMember({ ...input, email: ' CAKRAWALA@SATUKELAS.COM ' }))
      .rejects.toThrow(/email.*sudah/i);

    expect(await readFile(join(dataDirectory, 'members.json'), 'utf8')).toBe(before);
  });

  it('rejects a duplicate normalized email on update without changing stored members', async () => {
    const created = await createMember(input);
    const before = await readFile(join(dataDirectory, 'members.json'), 'utf8');

    await expect(updateMember(created.id, { email: ' CAKRAWALA@SATUKELAS.COM ' }))
      .rejects.toThrow(/email.*sudah/i);

    expect(await readFile(join(dataDirectory, 'members.json'), 'utf8')).toBe(before);
  });

  it('allows the same member to retain its email and persists atomically', async () => {
    const created = await createMember(input);
    const updated = await updateMember(created.id, { email: ' NEW.MEMBER@EXAMPLE.TEST ' });

    expect(updated?.email).toBe(input.email);
    const persisted = JSON.parse(await readFile(join(dataDirectory, 'members.json'), 'utf8'));
    expect(persisted.find((member: { id: string }) => member.id === created.id)).toEqual(updated);
    expect((await readdir(dataDirectory)).filter((file) => file.endsWith('.tmp'))).toEqual([]);
  });
});

describe('explicit school-safe local assignments', () => {
  const input = {
    email: 'assignment@example.test', name: 'Anggota',
    schoolId: 'school-cakrawala', schoolName: 'Cakrawala',
    password: 'Test-password-123', assignedYearbookIds: ['demo-yb-01'],
  };

  it.each(['missing-book', 'other-yb'])('rejects create with %s without modifying stored members', async (id) => {
    await getMembers();
    const before = await readFile(join(dataDirectory, 'members.json'), 'utf8');
    await expect(createMember({ ...input, assignedYearbookIds: [id] })).rejects.toThrow(/buku|yearbook/i);
    expect(await readFile(join(dataDirectory, 'members.json'), 'utf8')).toBe(before);
  });

  it.each(['missing-book', 'other-yb'])('rejects update with %s and preserves all original fields', async (id) => {
    const created = await createMember(input);
    const before = await readFile(join(dataDirectory, 'members.json'), 'utf8');
    await expect(updateMember(created.id, {
      name: 'Must not persist', password: 'New-password-123', assignedYearbookIds: [id],
    })).rejects.toThrow(/buku|yearbook/i);
    expect(await readFile(join(dataDirectory, 'members.json'), 'utf8')).toBe(before);
    expect(await getMemberById(created.id)).toEqual(created);
  });

  it.each([null, 'demo-yb-01', {}, [null], [2], [''], ['   '], ['demo-yb-01', false]])('rejects malformed assignment shape %# on create and update', async (ids) => {
    const created = await createMember(input);
    const before = await readFile(join(dataDirectory, 'members.json'), 'utf8');
    await expect(createMember({ ...input, email: 'another@example.test', assignedYearbookIds: ids } as CreateMemberInput)).rejects.toThrow(/buku|yearbook/i);
    await expect(updateMember(created.id, { assignedYearbookIds: ids } as UpdateMemberInput)).rejects.toThrow(/buku|yearbook/i);
    expect(await readFile(join(dataDirectory, 'members.json'), 'utf8')).toBe(before);
  });

  it.each(['missing', 'empty'])('never recreates demo rights from a %s stored catalog', async (state) => {
    await getMembers();
    if (state === 'missing') await rm(join(dataDirectory, 'yearbooks.json'));
    else await writeLocalContent('yearbooks', []);
    const before = await readFile(join(dataDirectory, 'members.json'), 'utf8');
    await expect(createMember(input)).rejects.toThrow(/buku|yearbook/i);
    expect(await readFile(join(dataDirectory, 'members.json'), 'utf8')).toBe(before);
    if (state === 'missing') await expect(readFile(join(dataDirectory, 'yearbooks.json'))).rejects.toThrow();
    else expect(JSON.parse(await readFile(join(dataDirectory, 'yearbooks.json'), 'utf8'))).toEqual([]);
  });

  it('normalizes and deduplicates explicit real published and draft book IDs', async () => {
    const created = await createMember({ ...input, assignedYearbookIds: [' demo-yb-01 ', 'demo-yb-01', 'cakrawala-draft'] });
    expect(created.assignedYearbookIds).toEqual(['demo-yb-01', 'cakrawala-draft']);
    const updated = await updateMember(created.id, { assignedYearbookIds: [' cakrawala-draft ', 'cakrawala-draft'] });
    expect(updated?.assignedYearbookIds).toEqual(['cakrawala-draft']);
    expect((await getMemberById(created.id))?.assignedYearbookIds).toEqual(['cakrawala-draft']);
  });

  it('grants nothing when a new member omits assignments', async () => {
    const created = await createMember({ ...input, assignedYearbookIds: undefined });
    expect(created.assignedYearbookIds).toEqual([]);
  });

  it('clears old rights when school changes without a replacement list', async () => {
    const created = await createMember(input);
    const updated = await updateMember(created.id, { schoolId: 'school-pelita', schoolName: 'Pelita' });
    expect(updated?.assignedYearbookIds).toEqual([]);
    expect((await getMemberById(created.id))?.assignedYearbookIds).toEqual([]);
  });

  it('accepts only explicit new-school assignments on a school change', async () => {
    const created = await createMember(input);
    const before = await readFile(join(dataDirectory, 'members.json'), 'utf8');
    await expect(updateMember(created.id, { schoolId: 'school-pelita', assignedYearbookIds: ['demo-yb-01'] })).rejects.toThrow(/buku|yearbook/i);
    expect(await readFile(join(dataDirectory, 'members.json'), 'utf8')).toBe(before);
    const updated = await updateMember(created.id, { schoolId: 'school-pelita', assignedYearbookIds: ['other-yb'] });
    expect(updated?.assignedYearbookIds).toEqual(['other-yb']);
  });

  it('preserves rights on same-school edits until an explicit revocation', async () => {
    const created = await createMember(input);
    expect((await updateMember(created.id, { schoolId: ' school-cakrawala ', name: 'Edited' }))?.assignedYearbookIds).toEqual(['demo-yb-01']);
    expect((await updateMember(created.id, { assignedYearbookIds: [] }))?.assignedYearbookIds).toEqual([]);
  });

  it('accepts dynamically created schools for member creation and updates without hardcoded bounds', async () => {
    const created = await createMember({
      email: 'siswa.dynamis@example.test',
      name: 'Siswa Dynamis',
      schoolId: 'school-dynamis-baru',
      schoolName: 'SMA Dynamis Baru',
      password: 'Password123!',
    });
    expect(created.schoolId).toBe('school-dynamis-baru');
    expect(created.schoolName).toBe('SMA Dynamis Baru');
    expect(created.assignedYearbookIds).toEqual([]);

    const updated = await updateMember(created.id, {
      schoolId: 'school-lain-dinamis',
      schoolName: 'SMA Lain Dinamis',
    });
    expect(updated?.schoolId).toBe('school-lain-dinamis');
    expect(updated?.schoolName).toBe('SMA Lain Dinamis');
  });
});

describe('member management and assignment service', () => {
  const testEmail = 'siswa.baru@cakrawala.sch.id';
  const testPassword = 'PasswordBaru123!';

  it('hashes and verifies passwords securely', async () => {
    const hash = await hashMemberPassword(testPassword);
    expect(hash).toBeDefined();
    expect(hash).not.toBe(testPassword);
    expect(hash.length).toBeGreaterThan(20);

    const isValid = await verifyMemberPassword(testPassword, hash);
    expect(isValid).toBe(true);

    const isInvalid = await verifyMemberPassword('WrongPassword!', hash);
    expect(isInvalid).toBe(false);
  });

  it('lists members with initial demo fallback if empty', async () => {
    const members = await getMembers();
    expect(Array.isArray(members)).toBe(true);
    expect(members.length).toBeGreaterThanOrEqual(3);
    const cakrawala = members.find((m) => m.email === 'cakrawala@satukelas.com');
    expect(cakrawala).toBeDefined();
    expect(cakrawala?.schoolId).toBe('school-cakrawala');
    expect(cakrawala?.assignedYearbookIds).toContain('demo-yb-01');
  });

  it('creates, updates, and deletes a member account with yearbook assignments', async () => {
    // 1. Create
    const created = await createMember({
      email: testEmail,
      name: 'Budi Santoso',
      schoolId: 'school-cakrawala',
      schoolName: 'Sekolah Demo Cakrawala',
      role: 'student',
      password: testPassword,
      assignedYearbookIds: ['demo-yb-01'],
      isActive: true,
    });

    expect(created.id).toBeDefined();
    expect(created.email).toBe(testEmail);
    expect(created.name).toBe('Budi Santoso');
    expect(created.schoolId).toBe('school-cakrawala');
    expect(created.assignedYearbookIds).toEqual(['demo-yb-01']);
    expect(created.isActive).toBe(true);

    // 2. Fetch by ID
    const fetched = await getMemberById(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.id).toBe(created.id);
    expect(fetched?.assignedYearbookIds).toEqual(['demo-yb-01']);

    // 3. Authenticate with newly created member credentials
    const authResult = await authenticateMemberCredentials(testEmail, testPassword);
    expect(authResult.success).toBe(true);
    expect(authResult.member).toBeDefined();
    expect(authResult.member?.email).toBe(testEmail);
    expect(authResult.member?.assignedYearbookIds).toEqual(['demo-yb-01']);

    const extraYearbook = await createYearbook({
      id: 'demo-yb-extra',
      schoolId: created.schoolId,
      schoolName: created.schoolName,
      title: 'Buku Tambahan Cakrawala',
      cohort: '2026',
      year: 2026,
    });
    expect(extraYearbook.id).toBe('demo-yb-extra');

    // 4. Update member details and change assigned yearbooks
    const updated = await updateMember(created.id, {
      name: 'Budi Santoso S.Kom',
      assignedYearbookIds: ['demo-yb-01', 'demo-yb-extra'],
      isActive: true,
    });
    expect(updated).not.toBeNull();
    expect(updated?.name).toBe('Budi Santoso S.Kom');
    expect(updated?.assignedYearbookIds).toEqual(['demo-yb-01', 'demo-yb-extra']);

    // 5. Authenticate again and check updated session assignedYearbookIds
    const updatedAuth = await authenticateMemberCredentials(testEmail, testPassword);
    expect(updatedAuth.success).toBe(true);
    expect(updatedAuth.member?.assignedYearbookIds).toEqual(['demo-yb-01', 'demo-yb-extra']);

    // 6. Delete member
    const deleted = await deleteMember(created.id);
    expect(deleted).toBe(true);

    const reFetched = await getMemberById(created.id);
    expect(reFetched).toBeNull();

    // 7. Authenticate after deletion must fail
    const deletedAuth = await authenticateMemberCredentials(testEmail, testPassword);
    expect(deletedAuth.success).toBe(false);
  });
});
