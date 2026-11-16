import { createHmac } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as memberManagement from './member-management';
import { writeLocalContent } from './local-content-store';
import {
  MEMBER_SESSION_COOKIE,
  DEMO_MEMBERS,
  signMemberSessionToken,
  verifyMemberSessionToken,
  authenticateMemberCredentials,
  getMemberSession,
  INVALID_MEMBER_CREDENTIALS_MESSAGE,
  INACTIVE_MEMBER_MESSAGE,
  type MemberSessionData,
} from './member-auth';

const { cookiesMock, cookieGet } = vi.hoisted(() => ({
  cookiesMock: vi.fn(),
  cookieGet: vi.fn(),
}));

vi.mock('next/headers', () => ({ cookies: cookiesMock }));

let dataDirectory: string;

beforeEach(async () => {
  dataDirectory = await mkdtemp(join(process.env.TMPDIR || tmpdir(), 'satukelas-member-auth-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDirectory);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
  vi.stubEnv('MEMBER_SESSION_SECRET', 'member-auth-test-secret');
  vi.stubEnv('ADMIN_SESSION_SECRET', '');
  await writeLocalContent('yearbooks', [
    { id: 'demo-yb-01', schoolId: 'school-cakrawala', isPublished: true },
    { id: 'demo-yb-02', schoolId: 'school-arunika', isPublished: true },
    { id: 'demo-yb-03', schoolId: 'school-nawasena', isPublished: true },
  ]);
  cookieGet.mockReset();
  cookiesMock.mockReset();
  cookiesMock.mockResolvedValue({ get: cookieGet });
});

afterEach(async () => {
  try {
    await rm(dataDirectory, { recursive: true, force: true });
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  }
});

describe('member session token management', () => {
  const sampleMember: MemberSessionData = {
    memberId: 'mem-cakrawala-1',
    email: 'cakrawala@satukelas.com',
    name: 'Budi Cakrawala',
    schoolId: 'school-cakrawala',
    schoolName: 'Sekolah Demo Cakrawala',
    role: 'student',
    expiresAt: Date.now() + 1000 * 60 * 60 * 24, // 24 hours
  };

  it('uses a dedicated member cookie distinct from admin', () => {
    expect(MEMBER_SESSION_COOKIE).toBe('satukelas_member_session');
    expect(MEMBER_SESSION_COOKIE).not.toBe('satukelas_admin_session');
  });

  it('signs and verifies a valid member session token', async () => {
    const token = await signMemberSessionToken(sampleMember);
    expect(token).toBeTypeOf('string');
    expect(token.length).toBeGreaterThan(32);

    const verified = await verifyMemberSessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.memberId).toBe(sampleMember.memberId);
    expect(verified?.schoolId).toBe('school-cakrawala');
    expect(verified?.schoolName).toBe('Sekolah Demo Cakrawala');
    expect(verified?.email).toBe(sampleMember.email);
    expect(verified?.role).toBe('student');
  });

  it.each(['development', 'test', 'production'])(
    'refuses to sign without a configured secret in %s',
    async (environment) => {
      vi.stubEnv('NODE_ENV', environment);
      vi.stubEnv('MEMBER_SESSION_SECRET', undefined);
      vi.stubEnv('ADMIN_SESSION_SECRET', undefined);

      await expect(signMemberSessionToken(sampleMember)).rejects.toThrow(
        'Konfigurasi sesi member belum tersedia. Hubungi administrator.',
      );
    },
  );

  it.each(['development', 'test', 'production'])(
    'returns null when verification has no configured secret in %s',
    async (environment) => {
      const token = await signMemberSessionToken(sampleMember);
      vi.stubEnv('NODE_ENV', environment);
      vi.stubEnv('MEMBER_SESSION_SECRET', undefined);
      vi.stubEnv('ADMIN_SESSION_SECRET', undefined);

      await expect(verifyMemberSessionToken(token)).resolves.toBeNull();
    },
  );

  it('rejects a token forged with the former hard-coded signing key when secrets are absent', async () => {
    const encoded = Buffer.from(JSON.stringify(sampleMember)).toString('base64url');
    const signature = createHmac('sha256', 'satukelas_secret_member_session_fallback_key_2026')
      .update(encoded)
      .digest('hex');
    vi.stubEnv('MEMBER_SESSION_SECRET', undefined);
    vi.stubEnv('ADMIN_SESSION_SECRET', undefined);

    await expect(verifyMemberSessionToken(`${encoded}.${signature}`)).resolves.toBeNull();
  });

  it.each([
    { label: 'member override', memberSecret: 'member-auth-primary-test-secret', adminSecret: 'admin-auth-secondary-test-secret' },
    { label: 'admin fallback', memberSecret: undefined, adminSecret: 'admin-auth-secondary-test-secret' },
    { label: 'empty member setting', memberSecret: '', adminSecret: 'admin-auth-secondary-test-secret' },
  ])('uses the configured secret for $label', async ({ memberSecret, adminSecret }) => {
    vi.stubEnv('MEMBER_SESSION_SECRET', memberSecret);
    vi.stubEnv('ADMIN_SESSION_SECRET', adminSecret);
    const token = await signMemberSessionToken(sampleMember);
    const [encoded, signature] = token.split('.');

    expect(signature).toBe(createHmac('sha256', memberSecret || adminSecret).update(encoded).digest('hex'));
    await expect(verifyMemberSessionToken(token)).resolves.toEqual(sampleMember);
  });

  it('fails closed when both signing secrets are empty', async () => {
    const token = await signMemberSessionToken(sampleMember);
    vi.stubEnv('MEMBER_SESSION_SECRET', '');
    vi.stubEnv('ADMIN_SESSION_SECRET', '');

    await expect(signMemberSessionToken(sampleMember)).rejects.toThrow(
      'Konfigurasi sesi member belum tersedia. Hubungi administrator.',
    );
    await expect(verifyMemberSessionToken(token)).resolves.toBeNull();
  });

  it('rejects tokens signed before the configured secret was changed', async () => {
    const token = await signMemberSessionToken(sampleMember);
    vi.stubEnv('MEMBER_SESSION_SECRET', 'member-auth-rotated-test-secret');

    await expect(verifyMemberSessionToken(token)).resolves.toBeNull();
  });

  it('rejects tampered member tokens', async () => {
    const token = await signMemberSessionToken(sampleMember);
    const parts = token.split('.');
    expect(parts.length).toBe(2);

    // Tamper with payload
    const tamperedPayload = Buffer.from(
      JSON.stringify({ ...sampleMember, schoolId: 'school-arunika' }),
    ).toString('base64url');
    const tamperedToken = `${tamperedPayload}.${parts[1]}`;

    const verified = await verifyMemberSessionToken(tamperedToken);
    expect(verified).toBeNull();
  });

  it('rejects expired member tokens', async () => {
    const expiredMember: MemberSessionData = {
      ...sampleMember,
      expiresAt: Date.now() - 5000,
    };
    const token = await signMemberSessionToken(expiredMember);
    const verified = await verifyMemberSessionToken(token);
    expect(verified).toBeNull();
  });

  it('rejects empty or malformed tokens', async () => {
    expect(await verifyMemberSessionToken('')).toBeNull();
    expect(await verifyMemberSessionToken('not-a-token')).toBeNull();
    expect(await verifyMemberSessionToken('invalid.signature.parts')).toBeNull();
  });
});

describe('member credential authentication', () => {
  it.each(DEMO_MEMBERS)('fails closed when persistence rejects credentials for $email', async (demo) => {
    const getMembers = vi.spyOn(memberManagement, 'getMembers').mockRejectedValue(
      new Error('private persistence connection failure'),
    );

    const result = await authenticateMemberCredentials(demo.email, demo.password);

    expect(result).toEqual({
      success: false,
      error: 'Layanan login sementara tidak tersedia. Silakan coba lagi nanti.',
    });
    expect(result.member).toBeUndefined();
    expect(getMembers).toHaveBeenCalledOnce();
  });

  it.each([
    { email: DEMO_MEMBERS[0].email, password: 'incorrect-password' },
    { email: 'unknown@example.com', password: 'incorrect-password' },
  ])('returns the same generic outage error for $email', async ({ email, password }) => {
    vi.spyOn(memberManagement, 'getMembers').mockRejectedValue(new Error('private store failure'));

    await expect(authenticateMemberCredentials(email, password)).resolves.toEqual({
      success: false,
      error: 'Layanan login sementara tidak tersedia. Silakan coba lagi nanti.',
    });
  });

  it('rejects a persisted inactive demo account', async () => {
    const demo = DEMO_MEMBERS[0];
    const updated = await memberManagement.updateMember(demo.id, { isActive: false });
    expect(updated?.isActive).toBe(false);

    const result = await authenticateMemberCredentials(demo.email, demo.password);

    expect(result.success).toBe(false);
    expect(result.member).toBeUndefined();
    expect(result.error).toBe(INACTIVE_MEMBER_MESSAGE);
  });

  it('does not reveal the inactive status when the password is wrong', async () => {
    const demo = DEMO_MEMBERS[0];
    await memberManagement.updateMember(demo.id, { isActive: false });

    const result = await authenticateMemberCredentials(demo.email, 'incorrect-password');

    expect(result.success).toBe(false);
    expect(result.error).toBe(INVALID_MEMBER_CREDENTIALS_MESSAGE);
  });

  it('returns the identical message for unknown emails and wrong passwords', async () => {
    const unknown = await authenticateMemberCredentials('stranger@external.com', 'somepassword');
    const wrongPassword = await authenticateMemberCredentials(DEMO_MEMBERS[0].email, 'incorrect-password');

    expect(unknown).toEqual({ success: false, error: INVALID_MEMBER_CREDENTIALS_MESSAGE });
    expect(wrongPassword).toEqual(unknown);
    expect(unknown.error).not.toMatch(/tidak terdaftar|dinonaktifkan/i);
  });

  it('rejects a persisted deleted demo account', async () => {
    const demo = DEMO_MEMBERS[0];
    expect(await memberManagement.deleteMember(demo.id)).toBe(true);

    const result = await authenticateMemberCredentials(demo.email, demo.password);

    expect(result.success).toBe(false);
    expect(result.member).toBeUndefined();
    expect(result.error).toBe(INVALID_MEMBER_CREDENTIALS_MESSAGE);
  });

  it('authenticates valid demo member from school Cakrawala with assigned yearbooks', async () => {
    const result = await authenticateMemberCredentials('cakrawala@satukelas.com', 'cakrawala123');
    expect(result.success).toBe(true);
    expect(result.member).toBeDefined();
    expect(result.member?.schoolId).toBe('school-cakrawala');
    expect(result.member?.schoolName).toBe('Sekolah Demo Cakrawala');
    expect(result.member?.assignedYearbookIds).toContain('demo-yb-01');
  });

  it('authenticates valid demo member from school Arunika', async () => {
    const result = await authenticateMemberCredentials('arunika@satukelas.com', 'arunika123');
    expect(result.success).toBe(true);
    expect(result.member).toBeDefined();
    expect(result.member?.schoolId).toBe('school-arunika');
    expect(result.member?.schoolName).toBe('Sekolah Demo Arunika');
  });

  it('rejects invalid password for known member email', async () => {
    const result = await authenticateMemberCredentials('cakrawala@satukelas.com', 'wrongpassword');
    expect(result.success).toBe(false);
    expect(result.member).toBeUndefined();
    expect(result.error).toBeTruthy();
  });

  it('rejects unknown member email', async () => {
    const result = await authenticateMemberCredentials('stranger@external.com', 'somepassword');
    expect(result.success).toBe(false);
    expect(result.member).toBeUndefined();
    expect(result.error).toBeTruthy();
  });
});

describe('member session live validation', () => {
  async function setDemoSessionCookie(): Promise<MemberSessionData> {
    const demo = DEMO_MEMBERS[0];
    const result = await authenticateMemberCredentials(demo.email, demo.password);
    expect(result.success).toBe(true);
    if (!result.member) throw new Error('Expected a valid persisted demo member');
    cookieGet.mockReturnValue({
      name: MEMBER_SESSION_COOKIE,
      value: await signMemberSessionToken(result.member),
    });
    return result.member;
  }

  it('denies a missing session cookie without reading member persistence', async () => {
    const getMemberById = vi.spyOn(memberManagement, 'getMemberById');

    await expect(getMemberSession()).resolves.toBeNull();
    expect(cookieGet).toHaveBeenCalledWith(MEMBER_SESSION_COOKIE);
    expect(getMemberById).not.toHaveBeenCalled();
  });

  it('denies an invalid session cookie without reading member persistence', async () => {
    cookieGet.mockReturnValue({ name: MEMBER_SESSION_COOKIE, value: 'invalid.token' });
    const getMemberById = vi.spyOn(memberManagement, 'getMemberById');

    await expect(getMemberSession()).resolves.toBeNull();
    expect(getMemberById).not.toHaveBeenCalled();
  });

  it('denies a signed session when signing configuration is missing', async () => {
    await setDemoSessionCookie();
    vi.stubEnv('MEMBER_SESSION_SECRET', undefined);
    vi.stubEnv('ADMIN_SESSION_SECRET', undefined);
    const getMemberById = vi.spyOn(memberManagement, 'getMemberById');

    await expect(getMemberSession()).resolves.toBeNull();
    expect(getMemberById).not.toHaveBeenCalled();
  });

  it('denies a signed session when live persistence is unavailable', async () => {
    const session = await setDemoSessionCookie();
    const getMemberById = vi.spyOn(memberManagement, 'getMemberById').mockRejectedValue(
      new Error('private persistence connection failure'),
    );

    await expect(getMemberSession()).resolves.toBeNull();
    expect(getMemberById).toHaveBeenCalledWith(session.memberId);
  });

  it('denies an existing session after its member is deactivated', async () => {
    const session = await setDemoSessionCookie();
    const updated = await memberManagement.updateMember(session.memberId, { isActive: false });
    expect(updated?.isActive).toBe(false);

    await expect(getMemberSession()).resolves.toBeNull();
  });

  it('denies an existing session after its member is deleted', async () => {
    const session = await setDemoSessionCookie();
    expect(await memberManagement.deleteMember(session.memberId)).toBe(true);

    await expect(getMemberSession()).resolves.toBeNull();
  });

  it('refreshes member details and revoked assignments from live persistence, not the cookie', async () => {
    const session = await setDemoSessionCookie();
    expect(session.assignedYearbookIds).toContain('demo-yb-01');
    const updated = await memberManagement.updateMember(session.memberId, {
      name: 'Updated member name',
      role: 'committee',
      assignedYearbookIds: [],
    });
    expect(updated?.assignedYearbookIds).toEqual([]);

    await expect(getMemberSession()).resolves.toEqual({
      ...session,
      name: 'Updated member name',
      role: 'committee',
      assignedYearbookIds: [],
    });
  });
});
