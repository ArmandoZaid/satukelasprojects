import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMember, deleteMember, getMemberById, getMembers, updateMember, verifyMemberPassword, MemberValidationError } from './member-management';
import type { CreateMemberInput } from './member-management';

const mocks = vi.hoisted(() => ({
  client: vi.fn(),
  configured: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  readMembers: vi.fn(),
  delete: vi.fn(),
  eq: vi.fn(),
  deletedIds: vi.fn(),
  readLocal: vi.fn(),
  hasLocal: vi.fn(),
  writeLocal: vi.fn(),
}));

vi.mock('./supabase/server', () => ({
  createAdminServiceClient: mocks.client,
  isServerSupabaseConfigured: mocks.configured,
}));
vi.mock('./local-content-store', () => ({
  readLocalContent: mocks.readLocal,
  hasLocalContent: mocks.hasLocal,
  writeLocalContent: mocks.writeLocal,
}));

const memberRow = {
  id: 'c78d5ec4-2496-49dd-bbf6-b3e227e1ccbd',
  email: 'member@example.test',
  password_hash: 'stored-password-hash',
  full_name: 'Anggota Sekolah',
  school_id: 'school-cakrawala',
  school_name: 'Sekolah Demo Cakrawala',
  role: 'student',
  is_active: true,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  member_yearbook_assignments: [{ yearbook_id: 'demo-yb-01' }],
};

const createInput: CreateMemberInput = {
  email: ' New.Member@Example.Test ',
  name: ' Anggota Baru ',
  schoolId: 'school-cakrawala',
  schoolName: 'Sekolah Demo Cakrawala',
  role: 'committee',
  password: 'MemberPassword123!',
  assignedYearbookIds: ['demo-yb-01', 'cakrawala-2025'],
  isActive: false,
};

describe('atomic cloud member creation', () => {
  it('saves the member and the full assignment list in one verified RPC', async () => {
    mocks.rpc.mockImplementation(async (_name, args) => ({ data: args.p_member.id, error: null }));

    const created = await createMember(createInput);

    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith('admin_save_member', {
      p_member: {
        id: created.id,
        email: 'new.member@example.test',
        password_hash: created.password_hash,
        full_name: 'Anggota Baru',
        school_id: 'school-cakrawala',
        school_name: createInput.schoolName,
        role: 'committee',
        is_active: false,
        created_at: created.createdAt,
        updated_at: created.updatedAt,
      },
      p_yearbook_ids: createInput.assignedYearbookIds,
      p_create: true,
    });
    expect(await verifyMemberPassword(createInput.password, created.password_hash)).toBe(true);
    expect(created.assignedYearbookIds).toEqual(createInput.assignedYearbookIds);
    expect(mocks.from.mock.calls.every(([table]) => table === 'members')).toBe(true);
    expectNoLocalAccess();
  });

  it.each([
    ['database error', null, { message: 'assignment denied' }],
    ['missing result', null, null],
    ['zero affected rows', [], null],
    ['wrong member id', '00000000-0000-4000-8000-000000000001', null],
    ['non-scalar result', [memberRow.id], null],
  ])('rejects %s without persisting security state locally', async (_label, data, error) => {
    mocks.rpc.mockResolvedValue({ data, error });

    await expect(createMember(createInput)).rejects.toThrow();
    expectNoLocalAccess();
  });

  it('propagates a failed RPC transport without local persistence', async () => {
    mocks.rpc.mockRejectedValue(new Error('RPC unavailable'));

    await expect(createMember(createInput)).rejects.toThrow('RPC unavailable');
    expectNoLocalAccess();
  });
});

describe('cloud assignment input validation', () => {
  it.each(['P0001', '22023', '23503', '23514'])('classifies database validation %s without exposing database diagnostics', async (code) => {
    mocks.rpc.mockResolvedValue({ data: null, error: { code, message: 'private database diagnostic and password_hash' } });
    for (const save of [() => createMember(createInput), () => updateMember(memberRow.id, { assignedYearbookIds: ['missing'] })]) {
      await expect(save()).rejects.toBeInstanceOf(MemberValidationError);
      await expect(save()).rejects.not.toThrow('private database diagnostic');
    }
    expectNoLocalAccess();
  });
  it.each([null, 'demo-yb-01', {}, [''], [42]])('rejects malformed lists %# before any RPC', async (assignedYearbookIds) => {
    await expect(createMember({ ...createInput, assignedYearbookIds } as CreateMemberInput)).rejects.toThrow(/buku|yearbook/i);
    await expect(updateMember(memberRow.id, { assignedYearbookIds } as unknown as import('./member-management').UpdateMemberInput)).rejects.toThrow(/buku|yearbook/i);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expectNoLocalAccess();
  });

  it('deduplicates create assignments without replacing database school/existence validation', async () => {
    mocks.rpc.mockImplementation(async (_name, args) => ({ data: args.p_member.id, error: null }));
    const created = await createMember({ ...createInput, assignedYearbookIds: [' demo-yb-01 ', 'demo-yb-01'] });
    expect(created.assignedYearbookIds).toEqual(['demo-yb-01']);
    expect(mocks.rpc.mock.calls[0][1].p_yearbook_ids).toEqual(['demo-yb-01']);
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith('members');
    expectNoLocalAccess();
  });
});

describe('atomic cloud member updates', () => {
  it.each([
    ['unchanged assignments', { name: ' Nama Baru ' }, ['demo-yb-01']],
    ['replaced assignments', { assignedYearbookIds: ['cakrawala-2025'] }, ['cakrawala-2025']],
    ['revoked assignments', { assignedYearbookIds: [] }, []],
  ])('sends a complete member and %s through a verified RPC', async (_label, input, expectedIds) => {
    mocks.rpc.mockResolvedValue({ data: memberRow.id, error: null });

    const updated = await updateMember(memberRow.id, input);

    expect(updated).not.toBeNull();
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith('admin_save_member', {
      p_member: {
        id: memberRow.id,
        email: memberRow.email,
        password_hash: memberRow.password_hash,
        full_name: 'name' in input ? 'Nama Baru' : memberRow.full_name,
        school_id: memberRow.school_id,
        school_name: memberRow.school_name,
        role: memberRow.role,
        is_active: true,
        created_at: memberRow.created_at,
        updated_at: updated?.updatedAt,
      },
      p_yearbook_ids: expectedIds,
      p_create: false,
    });
    expect(updated?.assignedYearbookIds).toEqual(expectedIds);
    expect(mocks.from).toHaveBeenCalledTimes(1);
    expect(mocks.from).toHaveBeenCalledWith('members');
    expectNoLocalAccess();
  });

  it('clears old-school assignments when no new list is supplied, with no extra cloud reads', async () => {
    mocks.rpc.mockResolvedValue({ data: memberRow.id, error: null });
    const updated = await updateMember(memberRow.id, { schoolId: 'school-pelita' });
    expect(updated?.assignedYearbookIds).toEqual([]);
    expect(mocks.rpc.mock.calls[0][1].p_yearbook_ids).toEqual([]);
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith('members');
    expectNoLocalAccess();
  });

  it('normalizes explicit assignment IDs before the single validating database transaction', async () => {
    mocks.rpc.mockResolvedValue({ data: memberRow.id, error: null });
    const updated = await updateMember(memberRow.id, { assignedYearbookIds: [' demo-yb-01 ', 'demo-yb-01'] });
    expect(updated?.assignedYearbookIds).toEqual(['demo-yb-01']);
    expect(mocks.rpc.mock.calls[0][1].p_yearbook_ids).toEqual(['demo-yb-01']);
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith('members');
    expectNoLocalAccess();
  });

  it('hashes a replacement password before the atomic save', async () => {
    mocks.rpc.mockResolvedValue({ data: memberRow.id, error: null });

    const updated = await updateMember(memberRow.id, { password: 'ChangedPassword123!' });

    expect(updated?.password_hash).not.toBe(memberRow.password_hash);
    expect(await verifyMemberPassword('ChangedPassword123!', updated!.password_hash)).toBe(true);
    expect(mocks.rpc.mock.calls[0][1].p_member.password_hash).toBe(updated?.password_hash);
    expectNoLocalAccess();
  });

  it.each([
    ['database error', null, { message: 'assignment denied' }],
    ['missing result', null, null],
    ['zero affected rows', [], null],
    ['wrong member id', '00000000-0000-4000-8000-000000000001', null],
    ['non-scalar result', [memberRow.id], null],
  ])('rejects %s without persisting security state locally', async (_label, data, error) => {
    mocks.rpc.mockResolvedValue({ data, error });

    await expect(updateMember(memberRow.id, { assignedYearbookIds: [] })).rejects.toThrow();
    expectNoLocalAccess();
  });

  it('propagates a failed RPC transport without local persistence', async () => {
    mocks.rpc.mockRejectedValue(new Error('RPC unavailable'));

    await expect(updateMember(memberRow.id, { name: 'Changed' })).rejects.toThrow('RPC unavailable');
    expectNoLocalAccess();
  });

  it('returns null for a missing cloud member without resurrecting a local record', async () => {
    mocks.readMembers.mockResolvedValue({ data: [], error: null });

    await expect(updateMember('deleted-local-member', { name: 'Changed' })).resolves.toBeNull();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expectNoLocalAccess();
  });
});

describe('atomic cloud member deletion', () => {
  beforeEach(() => {
    mocks.from.mockReturnValue({ select: mocks.readMembers, delete: mocks.delete });
    mocks.delete.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockReturnValue({ select: mocks.deletedIds });
    mocks.deletedIds.mockResolvedValue({ data: [{ id: memberRow.id }], error: null });
  });

  it('uses one member delete and verifies its id while the database cascades assignments', async () => {
    await expect(deleteMember(memberRow.id)).resolves.toBe(true);

    expect(mocks.from).toHaveBeenCalledExactlyOnceWith('members');
    expect(mocks.delete).toHaveBeenCalledTimes(1);
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith('id', memberRow.id);
    expect(mocks.deletedIds).toHaveBeenCalledExactlyOnceWith('id');
    expect(mocks.rpc).not.toHaveBeenCalled();
    expectNoLocalAccess();
  });

  it.each([
    ['database error', null, { message: 'delete denied' }],
    ['missing result', null, null],
    ['zero affected rows', [], null],
    ['wrong member id', [{ id: 'another-member' }], null],
    ['too many rows', [{ id: memberRow.id }, { id: 'another-member' }], null],
  ])('rejects %s without deleting local member state', async (_label, data, error) => {
    mocks.deletedIds.mockResolvedValue({ data, error });

    await expect(deleteMember(memberRow.id)).rejects.toThrow();
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith('members');
    expectNoLocalAccess();
  });

  it('does not read members before deleting', async () => {
    mocks.readMembers.mockRejectedValue(new Error('reads unavailable'));

    await expect(deleteMember(memberRow.id)).resolves.toBe(true);
    expect(mocks.readMembers).not.toHaveBeenCalled();
    expectNoLocalAccess();
  });

  it('requires the service client without falling back to a local delete', async () => {
    mocks.client.mockReturnValue(null);

    await expect(deleteMember(memberRow.id)).rejects.toThrow(/service.role/i);
    expectNoLocalAccess();
  });

  it('propagates delete transport failures without local persistence', async () => {
    mocks.deletedIds.mockRejectedValue(new Error('delete unavailable'));

    await expect(deleteMember(memberRow.id)).rejects.toThrow('delete unavailable');
    expectNoLocalAccess();
  });
});

function expectNoLocalAccess() {
  expect(mocks.hasLocal).not.toHaveBeenCalled();
  expect(mocks.readLocal).not.toHaveBeenCalled();
  expect(mocks.writeLocal).not.toHaveBeenCalled();
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.configured.mockReturnValue(true);
  mocks.client.mockReturnValue({ from: mocks.from, rpc: mocks.rpc });
  mocks.from.mockReturnValue({ select: mocks.readMembers });
  mocks.readMembers.mockResolvedValue({ data: [memberRow], error: null });
  mocks.hasLocal.mockResolvedValue(true);
  mocks.readLocal.mockResolvedValue([{ id: 'deleted-local-member', isActive: true }]);
  mocks.writeLocal.mockResolvedValue(undefined);
});

describe('configured member reads fail closed', () => {
  it('rejects a cloud error instead of resurrecting stale local members', async () => {
    mocks.readMembers.mockResolvedValue({ data: null, error: { message: 'read denied' } });

    await expect(getMembers()).rejects.toThrow('read denied');
    expectNoLocalAccess();
  });

  it('propagates transport failures without consulting the local store', async () => {
    mocks.readMembers.mockRejectedValue(new Error('network unavailable'));

    await expect(getMemberById('deleted-local-member')).rejects.toThrow('network unavailable');
    expectNoLocalAccess();
  });

  it('requires an admin service client when cloud mode is configured', async () => {
    mocks.client.mockReturnValue(null);

    await expect(getMembers()).rejects.toThrow(/service.role/i);
    expectNoLocalAccess();
  });

  it.each([
    null,
    {},
    [null],
    [{}],
    [{ ...memberRow, id: '' }],
    [{ ...memberRow, password_hash: null }],
    [{ ...memberRow, role: 'admin' }],
    [{ ...memberRow, is_active: null }],
    [{ ...memberRow, member_yearbook_assignments: null }],
    [{ ...memberRow, member_yearbook_assignments: [{ yearbook_id: null }] }],
  ])('rejects invalid cloud member data %#', async (data) => {
    mocks.readMembers.mockResolvedValue({ data, error: null });

    await expect(getMembers()).rejects.toThrow(/data.*member/i);
    expectNoLocalAccess();
  });

  it('keeps a successful empty cloud response authoritative', async () => {
    mocks.readMembers.mockResolvedValue({ data: [], error: null });

    await expect(getMembers()).resolves.toEqual([]);
    await expect(getMemberById('deleted-local-member')).resolves.toBeNull();
    expectNoLocalAccess();
  });

  it('maps the full member and explicit assignments without mirroring them locally', async () => {
    await expect(getMembers()).resolves.toEqual([{
      id: memberRow.id,
      email: memberRow.email,
      password_hash: memberRow.password_hash,
      name: memberRow.full_name,
      schoolId: memberRow.school_id,
      schoolName: memberRow.school_name,
      role: memberRow.role,
      isActive: memberRow.is_active,
      assignedYearbookIds: ['demo-yb-01'],
      createdAt: memberRow.created_at,
      updatedAt: memberRow.updated_at,
    }]);
    expectNoLocalAccess();
  });
});
