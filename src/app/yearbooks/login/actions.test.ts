import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loginMemberAction, logoutMemberAction } from './actions';
import { LOGIN_MAX_FAILED_ATTEMPTS, resetLoginRateLimits } from '@/lib/rate-limit';

const mockSet = vi.fn();
const mockDelete = vi.fn();
const mockRedirect = vi.fn();
const requestHeaders = new Map<string, string>();

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    set: mockSet,
    delete: mockDelete,
  })),
  headers: vi.fn(async () => ({
    get: (name: string) => requestHeaders.get(name.toLowerCase()) ?? null,
  })),
}));

function credentials(email: string, password: string, next = '/yearbooks') {
  const formData = new FormData();
  formData.set('email', email);
  formData.set('password', password);
  formData.set('next', next);
  return formData;
}

vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    mockRedirect(url);
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

describe('member login actions', () => {
  let dataDirectory: string;
  beforeEach(async () => {
    vi.clearAllMocks();
    resetLoginRateLimits();
    requestHeaders.clear();
    requestHeaders.set('x-forwarded-for', '203.0.113.10');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    vi.stubEnv('MEMBER_SESSION_SECRET', 'member-test-secret-at-least-32-characters');
    vi.stubEnv('ADMIN_SESSION_SECRET', '');
    dataDirectory = await mkdtemp(join(tmpdir(), 'yearbook-login-'));
    vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dataDirectory);
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(dataDirectory, { recursive: true, force: true });
  });

  it('rejects empty credentials', async () => {
    const formData = new FormData();
    formData.append('email', '');
    formData.append('password', '');
    formData.append('next', '/yearbooks');

    const result = await loginMemberAction({ error: '' }, formData);
    expect(result.error).toContain('Email dan kata sandi wajib diisi');
    expect(mockSet).not.toHaveBeenCalled();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('rejects invalid member credentials', async () => {
    const formData = new FormData();
    formData.append('email', 'unknown@satukelas.com');
    formData.append('password', 'wrongpassword');
    formData.append('next', '/yearbooks');

    const result = await loginMemberAction({ error: '' }, formData);
    expect(result.error).toContain('Email atau kata sandi tidak sesuai');
    expect(result.error).not.toContain('tidak terdaftar');
    expect(mockSet).not.toHaveBeenCalled();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('authenticates valid demo member and redirects to destination', async () => {
    const formData = new FormData();
    formData.append('email', 'cakrawala@satukelas.com');
    formData.append('password', 'cakrawala123');
    formData.append('next', '/yearbooks/ruang-bertumbuh-2026');

    await expect(loginMemberAction({ error: '' }, formData)).rejects.toThrow(
      'NEXT_REDIRECT:/yearbooks/ruang-bertumbuh-2026',
    );

    expect(mockSet).toHaveBeenCalledTimes(1);
    const [cookieName, cookieValue] = mockSet.mock.calls[0];
    expect(cookieName).toBe('satukelas_member_session');
    expect(typeof cookieValue).toBe('string');
    expect(mockRedirect).toHaveBeenCalledWith('/yearbooks/ruang-bertumbuh-2026');
  });

  it('cleanses malicious redirect parameter', async () => {
    const formData = new FormData();
    formData.append('email', 'arunika@satukelas.com');
    formData.append('password', 'arunika123');
    formData.append('next', 'https://malicious.site/phish');

    await expect(loginMemberAction({ error: '' }, formData)).rejects.toThrow(
      'NEXT_REDIRECT:/yearbooks',
    );

    expect(mockRedirect).toHaveBeenCalledWith('/yearbooks');
  });

  it('returns an inline error without a cookie or redirect when signing is unavailable', async () => {
    vi.stubEnv('MEMBER_SESSION_SECRET', '');
    const formData = new FormData();
    formData.set('email', 'cakrawala@satukelas.com');
    formData.set('password', 'cakrawala123');

    const result = await loginMemberAction({ error: '' }, formData);

    expect(result.error).toMatch(/sementara tidak tersedia/i);
    expect(mockSet).not.toHaveBeenCalled();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('blocks further attempts after repeated failures, even with the correct password', async () => {
    for (let i = 0; i < LOGIN_MAX_FAILED_ATTEMPTS; i += 1) {
      const failed = await loginMemberAction({ error: '' }, credentials('cakrawala@satukelas.com', 'wrong'));
      expect(failed.error).toContain('Email atau kata sandi tidak sesuai');
    }

    const blocked = await loginMemberAction({ error: '' }, credentials('Cakrawala@Satukelas.com', 'cakrawala123'));
    expect(blocked.error).toMatch(/Terlalu banyak percobaan masuk.*15 menit/);
    expect(mockSet).not.toHaveBeenCalled();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('keeps the limit scoped to the client IP and email', async () => {
    for (let i = 0; i < LOGIN_MAX_FAILED_ATTEMPTS; i += 1) {
      await loginMemberAction({ error: '' }, credentials('cakrawala@satukelas.com', 'wrong'));
    }

    const otherEmail = await loginMemberAction({ error: '' }, credentials('arunika@satukelas.com', 'wrong'));
    expect(otherEmail.error).not.toMatch(/Terlalu banyak/);

    requestHeaders.set('x-forwarded-for', '198.51.100.7');
    await expect(
      loginMemberAction({ error: '' }, credentials('cakrawala@satukelas.com', 'cakrawala123')),
    ).rejects.toThrow('NEXT_REDIRECT:/yearbooks');
  });

  it('resets the failure counter after a successful login', async () => {
    for (let i = 0; i < LOGIN_MAX_FAILED_ATTEMPTS - 1; i += 1) {
      await loginMemberAction({ error: '' }, credentials('cakrawala@satukelas.com', 'wrong'));
    }
    await expect(
      loginMemberAction({ error: '' }, credentials('cakrawala@satukelas.com', 'cakrawala123')),
    ).rejects.toThrow('NEXT_REDIRECT');

    for (let i = 0; i < LOGIN_MAX_FAILED_ATTEMPTS - 1; i += 1) {
      const result = await loginMemberAction({ error: '' }, credentials('cakrawala@satukelas.com', 'wrong'));
      expect(result.error).not.toMatch(/Terlalu banyak/);
    }
  });

  it('logs out member, deletes session cookie and redirects to login', async () => {
    await expect(logoutMemberAction()).rejects.toThrow(
      'NEXT_REDIRECT:/yearbooks/login',
    );

    expect(mockDelete).toHaveBeenCalledWith('satukelas_member_session');
    expect(mockRedirect).toHaveBeenCalledWith('/yearbooks/login');
  });
});
