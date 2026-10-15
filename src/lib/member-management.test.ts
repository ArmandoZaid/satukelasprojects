import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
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

vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: () => false,
  createAdminServiceClient: vi.fn(() => { throw new Error('Local tests cannot use Supabase'); }),
}));

let dataDirectory: string;
beforeEach(async () => {
  dataDirectory = await mkdtemp(join(process.env.TMPDIR!, 'satukelas-member-test-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDirectory);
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
