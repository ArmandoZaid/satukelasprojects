import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const { read } = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('@/lib/r2-storage', async (original) => ({ ...await original<typeof import('@/lib/r2-storage')>(), readR2Object: read }));
import { GET } from './route';
const filename = '11111111-1111-4111-8111-111111111111.png';
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv('STORAGE_PROVIDER', 'r2'); });
afterEach(() => vi.unstubAllEnvs());
function load(key = ['media', filename]) { return GET(new Request('http://localhost/uploads/r2/' + key.join('/')), { params: Promise.resolve({ key }) }); }
it('serves only allowlisted public keys with deterministic MIME and nosniff', async () => {
  read.mockResolvedValue(Buffer.from('image'));
  const response = await load();
  expect(response.status).toBe(200); expect(response.headers.get('content-type')).toBe('image/png');
  expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  expect(read).toHaveBeenCalledWith('public', 'media/' + filename, 3 * 1024 * 1024);
});
it.each([['book-1', 'r2-' + filename], ['media', '..', filename], ['media', 'x.svg'], ['ar', filename], ['media', '%2e%2e']])('rejects non-public key %j before storage', async (...key) => {
  expect((await load(key)).status).toBe(404); expect(read).not.toHaveBeenCalled();
});
it('returns 404 when disabled or missing, 503 on provider errors without leaking internals', async () => {
  vi.stubEnv('STORAGE_PROVIDER', ''); expect((await load()).status).toBe(404); expect(read).not.toHaveBeenCalled();
  vi.stubEnv('STORAGE_PROVIDER', 'r2'); read.mockResolvedValue(null); expect((await load()).status).toBe(404);
  read.mockRejectedValue(new Error('sensitive details')); const response = await load(); expect(response.status).toBe(503);
  expect(await response.text()).not.toContain('sensitive details'); expect(response.headers.get('cache-control')).toContain('no-store');
});
