import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loginAction } from './actions';
import { LOGIN_MAX_FAILED_ATTEMPTS, resetLoginRateLimits } from '@/lib/rate-limit';

const mocks = vi.hoisted(() => ({
  signInAdmin: vi.fn(),
  redirect: vi.fn(),
  headers: new Map<string, string>(),
}));

vi.mock('@/lib/auth', () => ({ signInAdmin: mocks.signInAdmin }));
vi.mock('next/headers', () => ({
  headers: vi.fn(async () => ({ get: (name: string) => mocks.headers.get(name.toLowerCase()) ?? null })),
}));
vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    mocks.redirect(url);
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

function form(email: string, password: string) {
  const data = new FormData();
  data.set('email', email);
  data.set('password', password);
  data.set('next', '/admin');
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  resetLoginRateLimits();
  mocks.headers.clear();
  mocks.headers.set('x-forwarded-for', '203.0.113.20');
  mocks.signInAdmin.mockImplementation(async (_email: string, password: string) =>
    password === 'correct'
      ? { ok: true }
      : { ok: false, message: 'Email atau password tidak sesuai.' });
});

describe('admin loginAction rate limit', () => {
  it('blocks the sixth attempt without calling signInAdmin', async () => {
    for (let i = 0; i < LOGIN_MAX_FAILED_ATTEMPTS; i += 1) {
      expect((await loginAction({ error: '' }, form('admin@example.test', 'wrong'))).error)
        .toBe('Email atau password tidak sesuai.');
    }
    mocks.signInAdmin.mockClear();

    const blocked = await loginAction({ error: '' }, form('admin@example.test', 'correct'));

    expect(blocked.error).toMatch(/Terlalu banyak percobaan masuk/);
    expect(mocks.signInAdmin).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it('works when proxy headers are missing', async () => {
    mocks.headers.clear();
    await expect(loginAction({ error: '' }, form('admin@example.test', 'correct'))).rejects.toThrow('NEXT_REDIRECT:/admin');
  });

  it('does not count empty submissions', async () => {
    for (let i = 0; i < LOGIN_MAX_FAILED_ATTEMPTS + 1; i += 1) {
      await loginAction({ error: '' }, form('admin@example.test', ''));
    }
    await expect(loginAction({ error: '' }, form('admin@example.test', 'correct'))).rejects.toThrow('NEXT_REDIRECT');
  });
});
