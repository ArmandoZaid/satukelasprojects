import { beforeEach, describe, expect, it, vi } from 'vitest';

const crypto = vi.hoisted(() => ({ timingSafeEqual: vi.fn(), createHash: vi.fn() }));
vi.mock('node:crypto', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:crypto')>();
  crypto.timingSafeEqual.mockImplementation(actual.timingSafeEqual);
  crypto.createHash.mockImplementation(actual.createHash);
  return { ...actual, default: actual, timingSafeEqual: crypto.timingSafeEqual, createHash: crypto.createHash };
});
import { getIndexNowKey, getIndexNowKeyPath, resolveIndexNowKeyFile } from './indexnow-key';

const KEY = 'a1b2c3d4e5f67890abcdef1234567890';

describe('IndexNow key file at /{key}.txt', () => {
  beforeEach(() => {
    crypto.timingSafeEqual.mockClear();
    crypto.createHash.mockClear();
  });

  it('compares the path in constant time over fixed-size SHA-256 digests', () => {
    for (const path of [`/${KEY}.txt`, '/x.txt', `/${'z'.repeat(500)}.txt`]) {
      crypto.timingSafeEqual.mockClear();
      resolveIndexNowKeyFile(path, KEY);
      expect(crypto.timingSafeEqual).toHaveBeenCalledTimes(1);
      const [a, b] = crypto.timingSafeEqual.mock.calls[0] as [Buffer, Buffer];
      expect(a.length).toBe(32);
      expect(b.length).toBe(32);
    }
    expect(crypto.createHash).toHaveBeenCalledWith('sha256');
  });

  it('validates the key format (8-128 chars of [A-Za-z0-9-])', () => {
    expect(getIndexNowKey(undefined)).toBeNull();
    expect(getIndexNowKey('')).toBeNull();
    expect(getIndexNowKey('abc1234')).toBeNull();
    expect(getIndexNowKey('bad_key!')).toBeNull();
    expect(getIndexNowKey(`  ${KEY}  `)).toBe(KEY);
    expect(getIndexNowKeyPath(KEY)).toBe(`/${KEY}.txt`);
  });

  it('serves the key (text/plain, no-store, nosniff) only on the exact /{key}.txt path', async () => {
    const res = resolveIndexNowKeyFile(`/${KEY}.txt`, KEY);
    expect(res).not.toBeNull();
    expect(res!.status).toBe(200);
    expect(res!.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(res!.headers.get('Cache-Control')).toBe('no-store');
    expect(res!.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(await res!.text()).toBe(KEY);
  });

  it.each([
    '/indexnow-key.txt',
    `/${KEY.toUpperCase()}.txt`,
    `/${KEY}.TXT`,
    `/${KEY}`,
    `/${KEY}.txt/`,
    `/x/${KEY}.txt`,
    `/${KEY.slice(0, -1)}.txt`,
    `/${KEY}0.txt`,
    '/robots.txt',
    '/llms.txt',
  ])('does not serve the key on %s (falls through to normal routing / 404)', (path) => {
    expect(resolveIndexNowKeyFile(path, KEY)).toBeNull();
  });

  it.each([undefined, '', '   ', 'short', 'bad_key!'])(
    'never serves anything when INDEXNOW_KEY is %j',
    (raw) => {
      expect(resolveIndexNowKeyFile(`/${raw ?? ''}.txt`, raw)).toBeNull();
      expect(resolveIndexNowKeyFile('/indexnow-key.txt', raw)).toBeNull();
    },
  );
});
