import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@aws-sdk/client-s3', async (original) => ({
  ...await original<typeof import('@aws-sdk/client-s3')>(),
  S3Client: class { send = send; destroy() {} },
}));
import { isR2Storage, getR2Config, putR2Object, readR2Object, deleteR2Object, r2PublicUrl } from './r2-storage';
import { ListObjectsV2Command, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
const imageKey = 'media/11111111-1111-4111-8111-111111111111.png';
const privateKey = 'book-1/r2-11111111-1111-4111-8111-111111111111.pdf';
describe('bounded R2 object operations', () => {
  it('counts every page and both buckets including preexisting keys before public upload', async () => {
    send.mockResolvedValueOnce({ Contents: [{ Key: 'legacy', Size: 20 }], IsTruncated: true, NextContinuationToken: 'page2' })
      .mockResolvedValueOnce({ Contents: [{ Size: 30 }], IsTruncated: false })
      .mockResolvedValueOnce({ Contents: [{ Size: 40 }], IsTruncated: false })
      .mockResolvedValueOnce({});
    await putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE');
    expect(send.mock.calls.map(([c]) => c.constructor.name)).toEqual(['ListObjectsV2Command', 'ListObjectsV2Command', 'ListObjectsV2Command', 'PutObjectCommand']);
    expect(send.mock.calls[1][0].input).toMatchObject({ Bucket: 'test-public', ContinuationToken: 'page2' });
    expect(send.mock.calls[2][0].input).toMatchObject({ Bucket: 'test-private' });
    expect(send.mock.calls[3][0].input).toMatchObject({ Bucket: 'test-public', Key: imageKey, IfNoneMatch: '*', ContentType: 'image/png' });
  });
  it.each(['R2_TOTAL_LIMIT_BYTES', 'R2_PUBLIC_LIMIT_BYTES'])('rejects a full %s before PUT', async (setting) => {
    vi.stubEnv(setting, '10'); send.mockResolvedValue({ Contents: [{ Size: 8 }] });
    await expect(putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')).rejects.toThrow();
    expect(send.mock.calls.some(([c]) => c instanceof PutObjectCommand)).toBe(false);
  });
  it('enforces private bucket and per-file limits', async () => {
    vi.stubEnv('R2_PRIVATE_LIMIT_BYTES', '4'); send.mockResolvedValue({ Contents: [] });
    await expect(putR2Object('private', privateKey, Buffer.from('12345'), 'application/pdf', 'PDF')).rejects.toThrow();
    vi.stubEnv('R2_FILE_PDF_MAX_BYTES', '2');
    await expect(putR2Object('private', privateKey, Buffer.from('123'), 'application/pdf', 'PDF')).rejects.toThrow();
    expect(send.mock.calls.some(([c]) => c instanceof PutObjectCommand)).toBe(false);
  });
  it.each([
    { IsTruncated: true },
    { Contents: [{ Size: -1 }] },
    { Contents: [{}] },
  ])('fails closed on malformed listing %j', async (result) => {
    send.mockResolvedValue(result);
    await expect(putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')).rejects.toThrow();
    expect(send.mock.calls.some(([c]) => c instanceof PutObjectCommand)).toBe(false);
  });
  it('applies the default 9,000,000,000-byte aggregate guard', async () => {
    send.mockResolvedValueOnce({ Contents: [{ Size: 8_999_999_990 }] }).mockResolvedValueOnce({ Contents: [{ Size: 9 }] });
    await expect(putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')).rejects.toThrow();
    expect(send.mock.calls.some(([c]) => c instanceof PutObjectCommand)).toBe(false);
  });
  it.each(['0', '-1', 'NaN', '1.5', '9007199254740992'])('rejects invalid configured limit %s', async (limit) => {
    vi.stubEnv('R2_TOTAL_LIMIT_BYTES', limit); send.mockResolvedValue({ Contents: [] });
    await expect(putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')).rejects.toThrow();
    expect(send.mock.calls.some(([c]) => c instanceof PutObjectCommand)).toBe(false);
  });
  it('rejects repeating pagination tokens', async () => {
    send.mockResolvedValue({ Contents: [], IsTruncated: true, NextContinuationToken: 'same' });
    await expect(putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')).rejects.toThrow();
    expect(send).toHaveBeenCalledTimes(2);
  });
  it('never puts after a listing error', async () => {
    send.mockRejectedValue(new Error('network'));
    await expect(putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')).rejects.toThrow();
    expect(send).toHaveBeenCalledOnce();
  });
  it('propagates PUT failure rather than claiming success', async () => {
    send.mockImplementation((c) => c instanceof ListObjectsV2Command ? { Contents: [] } : Promise.reject(new Error('put failed')));
    await expect(putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')).rejects.toThrow();
  });
  it('serializes listing plus upload within one process', async () => {
    const events: string[] = [];
    send.mockImplementation(async (c) => { events.push(c.constructor.name); await new Promise((r) => setTimeout(r, 1)); return { Contents: [] }; });
    await Promise.all([1, 2].map(() => putR2Object('public', imageKey, Buffer.from('image'), 'image/png', 'IMAGE')));
    expect(events).toEqual(['ListObjectsV2Command', 'ListObjectsV2Command', 'PutObjectCommand', 'ListObjectsV2Command', 'ListObjectsV2Command', 'PutObjectCommand']);
  });
  it('maps public URLs but refuses private and traversal keys', () => {
    expect(r2PublicUrl(imageKey)).toBe('/uploads/r2/' + imageKey);
    vi.stubEnv('R2_PUBLIC_BASE_URL', 'https://media.example.test');
    expect(r2PublicUrl(imageKey)).toBe('https://media.example.test/' + imageKey);
    for (const key of [privateKey, '../secret.pdf', 'ar/%2e%2e/private', 'media/x.svg', 'ar/a.pdf', 'media//x.png', imageKey + '\n']) {
      expect(() => r2PublicUrl(key)).toThrow();
    }
  });
  it('reads and deletes only the selected private bucket with bounded reads', async () => {
    send.mockResolvedValue({ Body: new ReadableStream({ start(c) { c.enqueue(new Uint8Array([1, 2])); c.close(); } }), ContentLength: 2 });
    expect(await readR2Object('private', privateKey, 5)).toEqual(Buffer.from([1, 2]));
    expect(send.mock.calls[0][0]).toBeInstanceOf(GetObjectCommand);
    expect(send.mock.calls[0][0].input.Bucket).toBe('test-private');
    await deleteR2Object('private', privateKey);
    expect(send.mock.calls[1][0]).toBeInstanceOf(DeleteObjectCommand);
    await expect(readR2Object('public', privateKey, 5)).rejects.toThrow();
    await expect(deleteR2Object('private', imageKey)).rejects.toThrow();
  });
  it('returns null only for missing keys, not network errors', async () => {
    send.mockRejectedValueOnce(Object.assign(new Error('missing'), { name: 'NoSuchKey' })).mockRejectedValueOnce(new Error('offline'));
    expect(await readR2Object('public', imageKey, 5)).toBeNull();
    await expect(readR2Object('public', imageKey, 5)).rejects.toThrow();
  });
  it('rejects overlarge object streams and propagates delete errors', async () => {
    send.mockResolvedValueOnce({ Body: new ReadableStream({ start(c) { c.enqueue(new Uint8Array(8)); c.close(); } }) });
    await expect(readR2Object('private', privateKey, 5)).rejects.toThrow();
    send.mockRejectedValueOnce(new Error('delete failed'));
    await expect(deleteR2Object('private', privateKey)).rejects.toThrow();
  });
});

export function configureR2() {
  vi.stubEnv('STORAGE_PROVIDER', 'r2');
  vi.stubEnv('R2_ENDPOINT', 'https://test-account.r2.cloudflarestorage.com');
  vi.stubEnv('R2_ACCESS_KEY_ID', 'test-only-key');
  vi.stubEnv('R2_SECRET_ACCESS_KEY', 'test-only-secret');
  vi.stubEnv('R2_PUBLIC_BUCKET', 'test-public');
  vi.stubEnv('R2_PRIVATE_BUCKET', 'test-private');
}
beforeEach(() => { vi.resetAllMocks(); configureR2(); });
afterEach(() => vi.unstubAllEnvs());
describe('opt-in R2 configuration', () => {
  it('leaves existing storage untouched when provider is absent', () => {
    vi.stubEnv('STORAGE_PROVIDER', '');
    expect(isR2Storage()).toBe(false);
  });
  it('fails closed on incomplete explicit R2 without contacting storage', () => {
    vi.stubEnv('R2_SECRET_ACCESS_KEY', '');
    expect(() => getR2Config()).toThrow();
    expect(send).not.toHaveBeenCalled();
  });
});
