import { describe, expect, it } from 'vitest';
import { createLeadRateLimiter, getLeadClientIp } from './lead-rate-limit';

describe('lead rate limiter', () => {
  it('blocks after the limit and recovers once the window passes', () => {
    let now = 1_000_000;
    const limiter = createLeadRateLimiter({ limit: 2, windowMs: 60_000, now: () => now });

    expect(limiter.check('1.1.1.1')).toEqual({ allowed: true });
    expect(limiter.check('1.1.1.1')).toEqual({ allowed: true });
    expect(limiter.check('1.1.1.1')).toEqual({ allowed: false, retryAfterSeconds: 60 });
    // Another IP is tracked separately.
    expect(limiter.check('2.2.2.2')).toEqual({ allowed: true });

    now += 30_000;
    expect(limiter.check('1.1.1.1')).toEqual({ allowed: false, retryAfterSeconds: 30 });

    now += 30_001;
    expect(limiter.check('1.1.1.1')).toEqual({ allowed: true });
  });

  it('reset clears all tracked keys', () => {
    const limiter = createLeadRateLimiter({ limit: 1, windowMs: 60_000 });
    limiter.check('a');
    expect(limiter.check('a').allowed).toBe(false);
    limiter.reset();
    expect(limiter.check('a').allowed).toBe(true);
  });
});

describe('getLeadClientIp', () => {
  it('uses the proxy-written (rightmost) x-forwarded-for entry, then x-real-ip', () => {
    expect(getLeadClientIp(new Headers({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' }))).toBe('10.0.0.1');
    // Entri palsu di depan tidak mengubah kunci rate limit.
    expect(getLeadClientIp(new Headers({ 'x-forwarded-for': '1.2.3.4, 198.51.100.9' }))).toBe('198.51.100.9');
    expect(getLeadClientIp(new Headers({ 'x-real-ip': '198.51.100.7' }))).toBe('198.51.100.7');
    expect(getLeadClientIp(new Headers())).toBe('unknown');
  });
});
