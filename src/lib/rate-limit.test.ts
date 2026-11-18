import { describe, expect, it, vi } from 'vitest';
import {
  createFixedWindowLimiter,
  formatLoginRateLimitMessage,
  getClientIpFromHeaders,
  getLoginRateLimitKey,
  getRequestClientIp,
} from './rate-limit';

vi.mock('next/headers', () => ({
  headers: vi.fn(async () => {
    throw new Error('headers() dipanggil di luar konteks request');
  }),
}));

function headerList(values: Record<string, string>) {
  return { get: (name: string) => values[name.toLowerCase()] ?? null };
}

describe('createFixedWindowLimiter', () => {
  it('allows up to the limit and then blocks until the window expires', () => {
    let now = 1_000;
    const limiter = createFixedWindowLimiter({ limit: 3, windowMs: 10_000, now: () => now });

    expect(limiter.check('k')).toEqual({ allowed: true, remaining: 3, retryAfterMs: 0 });
    expect(limiter.hit('k')).toMatchObject({ allowed: true, remaining: 2 });
    limiter.hit('k');
    expect(limiter.hit('k')).toEqual({ allowed: false, remaining: 0, retryAfterMs: 10_000 });

    now += 4_000;
    expect(limiter.check('k')).toEqual({ allowed: false, remaining: 0, retryAfterMs: 6_000 });

    now += 6_000;
    expect(limiter.check('k')).toEqual({ allowed: true, remaining: 3, retryAfterMs: 0 });
    expect(limiter.size()).toBe(0);
  });

  it('tracks keys independently and supports reset/clear', () => {
    const limiter = createFixedWindowLimiter({ limit: 1, windowMs: 60_000 });
    limiter.hit('a');
    expect(limiter.check('a').allowed).toBe(false);
    expect(limiter.check('b').allowed).toBe(true);

    limiter.reset('a');
    expect(limiter.check('a').allowed).toBe(true);

    limiter.hit('a');
    limiter.hit('b');
    limiter.clear();
    expect(limiter.size()).toBe(0);
  });

  it('bounds memory by evicting expired and then oldest keys', () => {
    let now = 0;
    const limiter = createFixedWindowLimiter({ limit: 1, windowMs: 100, now: () => now, maxKeys: 3 });
    limiter.hit('a');
    limiter.hit('b');
    limiter.hit('c');
    limiter.hit('d');
    expect(limiter.size()).toBe(3);
    expect(limiter.check('a').allowed).toBe(true);

    now = 200;
    limiter.hit('e');
    expect(limiter.size()).toBe(1);
  });

  it('rejects invalid configuration', () => {
    expect(() => createFixedWindowLimiter({ limit: 0, windowMs: 1 })).toThrow();
    expect(() => createFixedWindowLimiter({ limit: 1, windowMs: 0 })).toThrow();
  });
});

describe('getClientIpFromHeaders', () => {
  it('uses the right-most X-Forwarded-For entry written by the nearest proxy', () => {
    expect(getClientIpFromHeaders(headerList({ 'x-forwarded-for': '1.1.1.1, 203.0.113.9' }))).toBe('203.0.113.9');
    expect(getClientIpFromHeaders(headerList({ 'x-forwarded-for': ' 203.0.113.9 ' }))).toBe('203.0.113.9');
  });

  it('falls back to X-Real-IP and then to unknown', () => {
    expect(getClientIpFromHeaders(headerList({ 'x-real-ip': '198.51.100.2' }))).toBe('198.51.100.2');
    expect(getClientIpFromHeaders(headerList({ 'x-forwarded-for': ' , ' }))).toBe('unknown');
    expect(getClientIpFromHeaders(headerList({}))).toBe('unknown');
    expect(getClientIpFromHeaders(null)).toBe('unknown');
  });

  it('returns unknown when headers() is unavailable', async () => {
    await expect(getRequestClientIp()).resolves.toBe('unknown');
  });
});

describe('login rate limit helpers', () => {
  it('normalizes email in the key and separates scopes', () => {
    expect(getLoginRateLimitKey('member', '1.2.3.4', ' User@Example.com ')).toBe('member:1.2.3.4:user@example.com');
    expect(getLoginRateLimitKey('admin', '1.2.3.4', 'user@example.com')).not.toBe(
      getLoginRateLimitKey('member', '1.2.3.4', 'user@example.com'),
    );
  });

  it('formats a polite Indonesian message rounded up to whole minutes', () => {
    expect(formatLoginRateLimitMessage(14 * 60_000 + 1)).toContain('15 menit');
    expect(formatLoginRateLimitMessage(0)).toContain('1 menit');
  });
});
