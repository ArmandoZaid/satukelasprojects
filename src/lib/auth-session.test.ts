import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { cookies } from 'next/headers';
import { createServerSupabaseClient, isServerSupabaseConfigured } from './supabase/server';
import {
  isLocalAdminConfigured,
  signSessionToken,
  verifySessionToken,
  getAdminIdentity,
  signInAdmin,
  signOutAdmin,
} from './auth';

vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}));

vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: vi.fn(),
  createServerSupabaseClient: vi.fn(),
}));

describe('auth session and identity', () => {
  const secret = 'test-secret-that-is-at-least-32-chars-long';
  const cookieStore = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  };

  function mockSupabaseUser(user: { email?: string; app_metadata?: { role?: string } } | null) {
    const auth = {
      getUser: vi.fn().mockResolvedValue({ data: { user }, error: null }),
      signInWithPassword: vi.fn().mockResolvedValue({ data: { user }, error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    };
    vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
    vi.mocked(createServerSupabaseClient).mockResolvedValue({ auth } as unknown as Awaited<ReturnType<typeof createServerSupabaseClient>>);
    return auth;
  }

  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('ADMIN_SESSION_SECRET', secret);
    vi.stubEnv('ADMIN_EMAIL', 'admin@satukelas.com');
    vi.stubEnv('ADMIN_PASSWORD', 'password123');
    vi.stubEnv('ADMIN_ALLOWLIST', '');
    vi.mocked(isServerSupabaseConfigured).mockReturnValue(false);
    vi.mocked(cookies).mockResolvedValue(cookieStore as unknown as Awaited<ReturnType<typeof cookies>>);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('denies an unmarked Supabase user when no admin emails are configured', async () => {
    vi.stubEnv('ADMIN_EMAIL', '');
    mockSupabaseUser({ email: 'visitor@satukelas.com' });

    expect(await getAdminIdentity()).toBeNull();
  });

  it('does not report admin sign-in success for an unmarked Supabase user', async () => {
    mockSupabaseUser({ email: 'visitor@satukelas.com' });

    expect(await signInAdmin('visitor@satukelas.com', 'cloud-password')).toEqual({
      ok: false,
      message: 'Email atau password tidak sesuai.',
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it.each([
    {
      name: 'explicit admin without configured admin emails',
      email: 'cloud-admin@satukelas.com',
      role: 'admin',
      adminEmail: '',
      allowlist: '',
      allowed: true,
    },
    {
      name: 'explicit admin outside the configured emails',
      email: 'cloud-admin@satukelas.com',
      role: 'admin',
      adminEmail: 'other@satukelas.com',
      allowlist: 'another@satukelas.com',
      allowed: true,
    },
    {
      name: 'explicit member matching ADMIN_EMAIL',
      email: 'admin@satukelas.com',
      role: 'member',
      adminEmail: 'admin@satukelas.com',
      allowlist: '',
      allowed: false,
    },
    {
      name: 'explicit member in ADMIN_ALLOWLIST',
      email: 'member@satukelas.com',
      role: 'member',
      adminEmail: '',
      allowlist: 'member@satukelas.com',
      allowed: false,
    },
    {
      name: 'unmarked user matching normalized ADMIN_EMAIL',
      email: 'Admin@Satukelas.com',
      role: undefined,
      adminEmail: '  ADMIN@satukelas.com  ',
      allowlist: '',
      allowed: true,
    },
    {
      name: 'unmarked user matching a normalized ADMIN_ALLOWLIST entry',
      email: 'Editor@Satukelas.com',
      role: undefined,
      adminEmail: '',
      allowlist: 'first@satukelas.com, , EDITOR@satukelas.com  ,',
      allowed: true,
    },
    {
      name: 'unmarked user outside configured admin emails',
      email: 'visitor@satukelas.com',
      role: undefined,
      adminEmail: 'admin@satukelas.com',
      allowlist: 'editor@satukelas.com',
      allowed: false,
    },
    {
      name: 'unmarked user with blank allowlist entries',
      email: 'visitor@satukelas.com',
      role: undefined,
      adminEmail: '',
      allowlist: ' , , ',
      allowed: false,
    },
    {
      name: 'unknown role without an admin email match',
      email: 'visitor@satukelas.com',
      role: 'editor',
      adminEmail: '',
      allowlist: '',
      allowed: false,
    },
    {
      name: 'non-member role explicitly allowlisted',
      email: 'editor@satukelas.com',
      role: 'editor',
      adminEmail: '',
      allowlist: 'editor@satukelas.com',
      allowed: true,
    },
  ])('uses the same admin policy for identity and sign-in: $name', async ({ email, role, adminEmail, allowlist, allowed }) => {
    vi.stubEnv('ADMIN_EMAIL', adminEmail);
    vi.stubEnv('ADMIN_ALLOWLIST', allowlist);
    mockSupabaseUser({ email, app_metadata: { role } });

    expect(await getAdminIdentity()).toEqual(allowed ? { email, provider: 'supabase' } : null);
    expect(await signInAdmin(email, 'cloud-password')).toEqual(allowed ? { ok: true } : {
      ok: false,
      message: 'Email atau password tidak sesuai.',
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it('does not replace a denied member identity with a valid local admin cookie', async () => {
    cookieStore.get.mockReturnValue({ value: signSessionToken({ email: 'admin@satukelas.com' }) });
    mockSupabaseUser({ email: 'admin@satukelas.com', app_metadata: { role: 'member' } });

    expect(await getAdminIdentity()).toBeNull();
    expect(cookieStore.get).not.toHaveBeenCalled();
  });

  it('does not replace a denied member sign-in with matching local credentials', async () => {
    mockSupabaseUser({ email: 'admin@satukelas.com', app_metadata: { role: 'member' } });

    expect(await signInAdmin('admin@satukelas.com', 'password123')).toEqual({
      ok: false,
      message: 'Email atau password tidak sesuai.',
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it.each([null, { app_metadata: { role: 'admin' } }])('denies a successful cloud sign-in without a user email: %j', async (user) => {
    mockSupabaseUser(user);

    expect(await signInAdmin('admin@satukelas.com', 'password123')).toEqual({
      ok: false,
      message: 'Email atau password tidak sesuai.',
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it('checks if local admin is configured', () => {
    expect(isLocalAdminConfigured()).toBe(true);
    delete process.env.ADMIN_EMAIL;
    expect(isLocalAdminConfigured()).toBe(false);
  });

  it('signs and verifies a valid session token', () => {
    const token = signSessionToken({ email: 'admin@satukelas.com' });
    const verified = verifySessionToken(token);
    expect(verified).toEqual({
      email: 'admin@satukelas.com',
      provider: 'local',
    });
  });

  it('revokes a local token when the configured admin email changes', async () => {
    const token = signSessionToken({ email: 'admin@satukelas.com' });
    cookieStore.get.mockReturnValue({ value: token });
    vi.stubEnv('ADMIN_EMAIL', 'replacement@satukelas.com');

    expect(verifySessionToken(token)).toBeNull();
    expect(await getAdminIdentity()).toBeNull();
  });

  it('rejects an expired session token', () => {
    const past = Date.now() - 1000;
    const token = signSessionToken({ email: 'admin@satukelas.com', expiresAt: past });
    expect(verifySessionToken(token)).toBeNull();
  });

  it('rejects a tampered session token', () => {
    const token = signSessionToken({ email: 'admin@satukelas.com' });
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const tampered = Buffer.from(decoded.replace('admin@satukelas.com', 'hacker@satukelas.com')).toString('base64url');
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it('keeps a local token valid when only the configured admin email casing changes', () => {
    const token = signSessionToken({ email: 'admin@satukelas.com' });
    vi.stubEnv('ADMIN_EMAIL', 'ADMIN@SATUKELAS.COM');

    expect(verifySessionToken(token)).toEqual({ email: 'admin@satukelas.com', provider: 'local' });
  });

  it('rejects a previously signed local token when ADMIN_EMAIL is removed', () => {
    const token = signSessionToken({ email: 'admin@satukelas.com' });
    vi.stubEnv('ADMIN_EMAIL', '');

    expect(verifySessionToken(token)).toBeNull();
  });

  it.each([undefined, null, '', 'not-a-session'])('rejects absent or malformed local tokens: %j', (token) => {
    expect(verifySessionToken(token)).toBeNull();
  });

  it('rejects a local token when the signing secret is removed', () => {
    const token = signSessionToken({ email: 'admin@satukelas.com' });
    vi.stubEnv('ADMIN_SESSION_SECRET', '');

    expect(verifySessionToken(token)).toBeNull();
  });

  it('handles Supabase throwing AuthApiError (refresh_token_not_found) gracefully and falls back to local cookie', async () => {
    const { isServerSupabaseConfigured, createServerSupabaseClient } = await import('./supabase/server');
    const { cookies } = await import('next/headers');

    vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
    vi.mocked(createServerSupabaseClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockRejectedValue(new Error('Invalid Refresh Token: Refresh Token Not Found')),
      },
    } as unknown as Awaited<ReturnType<typeof createServerSupabaseClient>>);

    const validLocalToken = signSessionToken({ email: 'admin@satukelas.com' });
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn().mockReturnValue({ value: validLocalToken }),
    } as unknown as Awaited<ReturnType<typeof cookies>>);

    const identity = await getAdminIdentity();
    expect(identity).toEqual({
      email: 'admin@satukelas.com',
      provider: 'local',
    });
  });

  it.each(['returned auth error', 'client creation failure', 'missing client', 'no cloud user'])('uses a valid local cookie after %s', async (failure) => {
    const auth = mockSupabaseUser(null);
    if (failure === 'returned auth error') {
      auth.getUser.mockResolvedValue({ data: { user: null }, error: { code: 'refresh_token_not_found' } });
    } else if (failure === 'client creation failure') {
      vi.mocked(createServerSupabaseClient).mockRejectedValue(new Error('client unavailable'));
    } else if (failure === 'missing client') {
      vi.mocked(createServerSupabaseClient).mockResolvedValue(null);
    }
    cookieStore.get.mockReturnValue({ value: signSessionToken({ email: 'admin@satukelas.com' }) });

    expect(await getAdminIdentity()).toEqual({ email: 'admin@satukelas.com', provider: 'local' });
  });

  it('denies a stale Supabase session when there is no valid local cookie', async () => {
    const auth = mockSupabaseUser(null);
    auth.getUser.mockRejectedValue(new Error('Invalid Refresh Token: Refresh Token Not Found'));

    expect(await getAdminIdentity()).toBeNull();
  });

  it('does not revive a revoked local token during a Supabase outage', async () => {
    const auth = mockSupabaseUser(null);
    auth.getUser.mockRejectedValue(new Error('Invalid Refresh Token: Refresh Token Not Found'));
    cookieStore.get.mockReturnValue({ value: signSessionToken({ email: 'admin@satukelas.com' }) });
    vi.stubEnv('ADMIN_EMAIL', 'replacement@satukelas.com');

    expect(await getAdminIdentity()).toBeNull();
  });

  it.each(['thrown auth error', 'returned auth error', 'client creation failure', 'missing client'])('allows local sign-in after %s', async (failure) => {
    const auth = mockSupabaseUser(null);
    if (failure === 'thrown auth error') {
      auth.signInWithPassword.mockRejectedValue(new Error('Invalid Refresh Token: Refresh Token Not Found'));
    } else if (failure === 'returned auth error') {
      auth.signInWithPassword.mockResolvedValue({ data: { user: null }, error: { code: 'refresh_token_not_found' } });
    } else if (failure === 'client creation failure') {
      vi.mocked(createServerSupabaseClient).mockRejectedValue(new Error('client unavailable'));
    } else {
      vi.mocked(createServerSupabaseClient).mockResolvedValue(null);
    }

    expect(await signInAdmin('ADMIN@satukelas.com', 'password123')).toEqual({ ok: true });
    const [name, token, options] = cookieStore.set.mock.calls[0];
    expect(name).toBe('satukelas_admin_session');
    expect(verifySessionToken(token)).toEqual({ email: 'admin@satukelas.com', provider: 'local' });
    expect(options).toEqual({ httpOnly: true, sameSite: 'lax', secure: false, path: '/', maxAge: 60 * 60 * 8 });
  });

  it('rejects incorrect local credentials after a Supabase failure', async () => {
    const auth = mockSupabaseUser(null);
    auth.signInWithPassword.mockRejectedValue(new Error('Invalid Refresh Token: Refresh Token Not Found'));

    expect(await signInAdmin('admin@satukelas.com', 'wrong-password')).toEqual({
      ok: false,
      message: 'Email atau password tidak sesuai.',
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it('returns a safe failure after a Supabase error when local auth is disabled', async () => {
    const auth = mockSupabaseUser(null);
    auth.signInWithPassword.mockRejectedValue(new Error('Invalid Refresh Token: Refresh Token Not Found'));
    vi.stubEnv('ADMIN_PASSWORD', '');

    expect(await signInAdmin('admin@satukelas.com', 'password123')).toEqual({
      ok: false,
      message: 'Email atau password tidak sesuai.',
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it('signs out the local session even when Supabase sign-out throws', async () => {
    const auth = mockSupabaseUser(null);
    auth.signOut.mockRejectedValue(new Error('Invalid Refresh Token: Refresh Token Not Found'));

    await expect(signOutAdmin()).resolves.toBeUndefined();
    expect(cookieStore.delete).toHaveBeenCalledWith('satukelas_admin_session');
  });
});
