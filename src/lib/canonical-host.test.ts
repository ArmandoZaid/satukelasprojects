import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';
import { buildCanonicalHostRedirects } from './canonical-host';

/** Next.js mencocokkan nilai `has` host sebagai regex yang di-anchor ke hostname tanpa port. */
function hostMatches(value: string, hostname: string): boolean {
  return new RegExp(`^${value}$`).test(hostname);
}

describe('canonical host redirect (www -> apex)', () => {
  const [rule] = buildCanonicalHostRedirects();

  it('permanently redirects every path on www to the apex domain with a 301', () => {
    expect(buildCanonicalHostRedirects()).toHaveLength(1);
    expect(rule).toEqual({
      source: '/:path*',
      has: [{ type: 'host', value: 'www\\.yearbooksurabaya\\.com' }],
      destination: 'https://yearbooksurabaya.com/:path*',
      statusCode: 301,
    });
    expect(rule).not.toHaveProperty('permanent');
  });

  it('only matches the www host, leaving the apex, localhost and other hosts alone', () => {
    const value = rule.has?.[0] && 'value' in rule.has[0] ? String(rule.has[0].value) : '';
    expect(hostMatches(value, 'www.yearbooksurabaya.com')).toBe(true);
    for (const host of ['yearbooksurabaya.com', 'localhost', '127.0.0.1', 'wwwxyearbooksurabaya.com', 'www.yearbooksurabaya.com.evil.test', 'staging.yearbooksurabaya.com']) {
      expect(hostMatches(value, host), host).toBe(false);
    }
  });

  it('is registered in next.config redirects', async () => {
    expect(await nextConfig.redirects?.()).toEqual(expect.arrayContaining(buildCanonicalHostRedirects()));
  });
});
