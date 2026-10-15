import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { getAdminIdentity, LOCAL_ADMIN_COOKIE, signSessionToken, verifySessionToken } from '@/lib/auth';
import { MemberValidationError } from '@/lib/member-management';
import { GET as getMembersRoute, POST as createMemberRoute } from './route';
import {
  GET as getMemberByIdRoute,
  PUT as updateMemberRoute,
  DELETE as deleteMemberRoute,
} from './[id]/route';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(), list: vi.fn(), get: vi.fn(),
  create: vi.fn(), update: vi.fn(), delete: vi.fn(),
}));
vi.mock('@/lib/auth', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/auth')>(),
  getAdminIdentity: mocks.identity,
}));
vi.mock('@/lib/member-management', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/member-management')>(),
  getMembers: mocks.list, getMemberById: mocks.get,
  createMember: mocks.create, updateMember: mocks.update, deleteMember: mocks.delete,
}));

const member = {
  id: 'member-1', email: 'member@example.test', name: 'Anggota',
  schoolId: 'school-cakrawala', schoolName: 'Cakrawala', role: 'student',
  password_hash: 'must-never-be-in-an-api-response', assignedYearbookIds: [],
  isActive: true, createdAt: '2026-01-01', updatedAt: '2026-01-01',
};
const createInput = {
  email: member.email, name: member.name, schoolId: member.schoolId,
  schoolName: member.schoolName, password: 'Test-only-password', assignedYearbookIds: [],
};
const context = () => ({ params: Promise.resolve({ id: member.id }) });
function request(method: string, body?: unknown, token?: string) {
  return new NextRequest('http://localhost/api/admin/members/member-1', {
    method,
    headers: token ? { Cookie: `${LOCAL_ADMIN_COOKIE}=${token}` } : undefined,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('ADMIN_EMAIL', 'admin@example.test');
  vi.stubEnv('ADMIN_SESSION_SECRET', 'test-only-admin-secret');
  mocks.identity.mockResolvedValue(null);
  mocks.list.mockResolvedValue([]);
  mocks.get.mockResolvedValue(member);
  mocks.create.mockResolvedValue(member);
  mocks.update.mockResolvedValue(member);
  mocks.delete.mockResolvedValue(true);
});
afterEach(() => vi.unstubAllEnvs());

const routes = [
  ['list', () => getMembersRoute(request('GET'))],
  ['create', () => createMemberRoute(request('POST', createInput))],
  ['detail', () => getMemberByIdRoute(request('GET'), context())],
  ['update', () => updateMemberRoute(request('PUT', { name: 'Baru' }), context())],
  ['delete', () => deleteMemberRoute(request('DELETE'), context())],
] as const;

describe('central admin authorization', () => {
  it.each(routes)('denies an unauthenticated %s request before accessing members', async (_name, call) => {
    const response = await call();
    expect(response.status).toBe(401);
    expect((await response.json()).error).toBeTruthy();
    expectNoMemberAccess();
  });

  it.each(['list', 'create', 'detail', 'update', 'delete'])('does not let a valid local cookie override a denied central identity for %s', async (route) => {
    const token = signSessionToken({ email: 'admin@example.test' });
    expect(verifySessionToken(token)).not.toBeNull();
    const response = route === 'list' ? await getMembersRoute(request('GET', undefined, token))
      : route === 'create' ? await createMemberRoute(request('POST', createInput, token))
      : route === 'detail' ? await getMemberByIdRoute(request('GET', undefined, token), context())
      : route === 'update' ? await updateMemberRoute(request('PUT', { name: 'Baru' }, token), context())
      : await deleteMemberRoute(request('DELETE', undefined, token), context());
    expect(response.status).toBe(401);
    expect(getAdminIdentity).toHaveBeenCalledOnce();
    expectNoMemberAccess();
  });

  it.each(routes)('honors an approved central cloud admin for %s', async (name, call) => {
    mocks.identity.mockResolvedValue({ email: 'cloud-admin@example.test', provider: 'supabase' });
    mocks.list.mockResolvedValue(name === 'list' ? [member] : []);
    const response = await call();
    expect(response.status).toBe(name === 'create' ? 201 : 200);
    expect(getAdminIdentity).toHaveBeenCalledOnce();
    expect(JSON.stringify(await response.json())).not.toContain(member.password_hash);
  });
});

describe('member request validation and safe errors', () => {
  beforeEach(() => mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'local' }));

  it.each([null, [], 'not an object', 42])('rejects a non-object JSON body %# on create and update', async (body) => {
    for (const response of [await createMemberRoute(request('POST', body)), await updateMemberRoute(request('PUT', body), context())]) {
      expect(response.status).toBe(400);
      expect((await response.json()).error).toBeTruthy();
    }
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it.each([null, 'book-id', {}, [null], [42], [''], ['   '], ['demo-yb-01', false]])('rejects malformed assignment IDs %# instead of silently resetting or retaining rights', async (assignedYearbookIds) => {
    const created = await createMemberRoute(request('POST', { ...createInput, assignedYearbookIds }));
    const updated = await updateMemberRoute(request('PUT', { assignedYearbookIds }), context());
    expect(created.status).toBe(400);
    expect(updated.status).toBe(400);
    expect((await created.json()).error).toMatch(/buku|yearbook/i);
    expect((await updated.json()).error).toMatch(/buku|yearbook/i);
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it.each([{ name: '' }, { schoolId: '  ' }, { schoolId: 42 }, { schoolName: null }, { role: 'admin' }, { isActive: 'true' }])('rejects invalid update fields %#', async (body) => {
    const response = await updateMemberRoute(request('PUT', body), context());
    expect(response.status).toBe(400);
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it('normalizes and deduplicates explicit create and update assignment lists', async () => {
    const assignedYearbookIds = [' demo-yb-01 ', 'demo-yb-01'];
    expect((await createMemberRoute(request('POST', { ...createInput, assignedYearbookIds }))).status).toBe(201);
    expect(mocks.create.mock.calls[0][0].assignedYearbookIds).toEqual(['demo-yb-01']);
    expect((await updateMemberRoute(request('PUT', { assignedYearbookIds }), context())).status).toBe(200);
    expect(mocks.update.mock.calls[0][1].assignedYearbookIds).toEqual(['demo-yb-01']);
  });

  it('keeps an omitted update assignment list distinct from an explicit empty list', async () => {
    await updateMemberRoute(request('PUT', { name: 'Edited' }), context());
    expect(mocks.update.mock.calls[0][1].assignedYearbookIds).toBeUndefined();
    await updateMemberRoute(request('PUT', { assignedYearbookIds: [] }), context());
    expect(mocks.update.mock.calls[1][1].assignedYearbookIds).toEqual([]);
  });

  it('returns meaningful 400 assignment errors from the service', async () => {
    const message = 'Buku tahunan tidak ditemukan atau bukan milik sekolah member.';
    mocks.create.mockRejectedValue(new MemberValidationError(message));
    mocks.update.mockRejectedValue(new MemberValidationError(message));
    const responses = [await createMemberRoute(request('POST', createInput)), await updateMemberRoute(request('PUT', { assignedYearbookIds: ['missing'] }), context())];
    for (const response of responses) {
      expect(response.status).toBe(400);
      expect((await response.json()).error).toBe(message);
    }
  });

  it('returns safe JSON for detail-read failure without leaking password hashes', async () => {
    mocks.get.mockRejectedValue(new Error(member.password_hash));
    const response = await getMemberByIdRoute(request('GET'), context());
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain(member.password_hash);
  });

  it('does not leak service diagnostics or password hashes on mutation failure', async () => {
    mocks.create.mockRejectedValue(new Error(member.password_hash));
    mocks.update.mockRejectedValue(new Error(member.password_hash));
    for (const response of [await createMemberRoute(request('POST', createInput)), await updateMemberRoute(request('PUT', { name: 'Edited' }), context())]) {
      expect(response.status).toBe(500);
      expect(JSON.stringify(await response.json())).not.toContain(member.password_hash);
    }
  });
});

function expectNoMemberAccess() {
  for (const fn of [mocks.list, mocks.get, mocks.create, mocks.update, mocks.delete]) {
    expect(fn).not.toHaveBeenCalled();
  }
}
