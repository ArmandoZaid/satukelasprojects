import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loginMemberAction, logoutMemberAction } from './actions';

const mockSet = vi.fn();
const mockDelete = vi.fn();
const mockRedirect = vi.fn();

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    set: mockSet,
    delete: mockDelete,
  })),
}));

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
    expect(result.error).toContain('tidak terdaftar');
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

  it('logs out member, deletes session cookie and redirects to login', async () => {
    await expect(logoutMemberAction()).rejects.toThrow(
      'NEXT_REDIRECT:/yearbooks/login',
    );

    expect(mockDelete).toHaveBeenCalledWith('satukelas_member_session');
    expect(mockRedirect).toHaveBeenCalledWith('/yearbooks/login');
  });
});
