import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  isLocalAdminConfigured,
  signSessionToken,
  verifySessionToken,
  getAdminIdentity,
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

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    process.env.ADMIN_SESSION_SECRET = secret;
    process.env.ADMIN_EMAIL = 'admin@satukelas.com';
    process.env.ADMIN_PASSWORD = 'password123';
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
});
