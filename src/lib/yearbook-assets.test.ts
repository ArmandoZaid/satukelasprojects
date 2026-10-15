import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readYearbookAsset, saveYearbookAsset, isSafeYearbookAssetFilename } from './yearbook-assets';
import { createAdminServiceClient } from './supabase/server';

vi.mock('./supabase/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./supabase/server')>();
  return { ...actual, createAdminServiceClient: vi.fn() };
});

const upload = vi.fn();
const getBucket = vi.fn();
const asStream = vi.fn();
const download = vi.fn(() => ({ asStream }));
const from = vi.fn(() => ({ upload, download }));
const FILENAME = '00000000-0000-4000-8000-000000000000.png';

function imageStream(chunks: Uint8Array[]) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
}
function mockCloud(publicBucket = false) {
  getBucket.mockResolvedValue({ data: { public: publicBucket }, error: null });
  upload.mockResolvedValue({ data: { path: 'stored' }, error: null });
  vi.mocked(createAdminServiceClient).mockReturnValue({ storage: { getBucket, from } } as unknown as ReturnType<typeof createAdminServiceClient>);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
}

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4//8/AAX+Av5Y8msOAAAAAElFTkSuQmCC', 'base64');
let directory: string;

beforeEach(async () => {
  vi.clearAllMocks();
  vi.mocked(createAdminServiceClient).mockReturnValue(null);
  directory = await mkdtemp(join(process.cwd(), '.satukelas-data-test-private-assets-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true, force: true });
  await rm(join(process.cwd(), 'public', 'unsafe-assets-test'), { recursive: true, force: true });
});

describe('private yearbook assets', () => {
  it('rejects even a valid GIF because private yearbooks support only JPEG, PNG, and WebP', async () => {
    const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    await expect(saveYearbookAsset('yb-school-2026', new File([gif], 'photo.gif', { type: 'image/gif' }))).rejects.toThrow();
    expect(isSafeYearbookAssetFilename(FILENAME.replace('.png', '.gif'))).toBe(false);
    expect(await readdir(directory)).toEqual([]);
  });

  it.each([
    ['zero bytes', Buffer.alloc(0), 'image/png'],
    ['truncated signature', PNG.subarray(0, 8), 'image/png'],
    ['truncated raster data', PNG.subarray(0, 67), 'image/png'],
    ['missing PNG terminator', PNG.subarray(0, -1), 'image/png'],
    ['missing PNG IEND chunk', PNG.subarray(0, -12), 'image/png'],
    ['MIME mismatch', PNG, 'image/jpeg'],
    ['SVG', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), 'image/svg+xml'],
    ['spoofed raster', Buffer.from('GIF89a<script>alert(1)</script>;'), 'image/gif'],
    ['oversized image', Buffer.alloc(3 * 1024 * 1024 + 1), 'image/png'],
  ])('rejects %s without writing to disk', async (_label, bytes, type) => {
    await expect(saveYearbookAsset('yb-school-2026', new File([bytes], 'image.png', { type }))).rejects.toThrow();
    expect(await readdir(directory)).toEqual([]);
  });

  it.each(['../outside', '..', 'a/b', 'a\\b', 'a%2fb', 'a%252fb', 'C:', 'a.', 'CON', 'a'.repeat(129)])('rejects unsafe book ID %s before storage', async (bookId) => {
    await expect(saveYearbookAsset(bookId, new File([PNG], 'image.png', { type: 'image/png' }))).rejects.toThrow();
    expect(await readYearbookAsset(bookId, '00000000-0000-4000-8000-000000000000.png')).toBeNull();
    expect(await readdir(directory)).toEqual([]);
  });

  it('does not read unsafe filenames or missing files', async () => {
    for (const filename of ['../../members.json', 'a\\b.png', '%2e%2e.png', 'image.svg', 'photo.png', '00000000-0000-4000-8000-000000000000.png']) {
      expect(await readYearbookAsset('yb-school-2026', filename)).toBeNull();
    }
  });

  it('refuses to persist assets under the public webroot', async () => {
    vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', join(process.cwd(), 'public', 'unsafe-assets-test'));
    await expect(saveYearbookAsset('yb-school-2026', new File([PNG], 'image.png', { type: 'image/png' }))).rejects.toThrow();
  });

  it('uploads only through the service client to a confirmed private bucket without upsert', async () => {
    mockCloud();
    const result = await saveYearbookAsset('yb-school-2026', new File([PNG], 'photo.png', { type: 'image/png' }));
    expect(result.storage).toBe('supabase');
    expect(result.url).toBe(`/api/yearbooks/yb-school-2026/assets/${result.name}`);
    expect(getBucket).toHaveBeenCalledWith('satukelas-yearbooks-private');
    expect(from).toHaveBeenCalledWith('satukelas-yearbooks-private');
    expect(upload).toHaveBeenCalledWith(`yb-school-2026/${result.name}`, PNG, { contentType: 'image/png', upsert: false, cacheControl: '0' });
    expect(await readdir(directory)).toEqual([]);
  });

  it.each(['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'])('fails closed when only %s is configured', async (key) => {
    vi.stubEnv(key, 'configured');
    await expect(saveYearbookAsset('yb-school-2026', new File([PNG], 'photo.png', { type: 'image/png' }))).rejects.toThrow();
    expect(await readdir(directory)).toEqual([]);
  });

  it.each(['public', 'missing', 'error', 'thrown', 'write-error'])('never falls back to disk on cloud %s failure', async (mode) => {
    mockCloud(mode === 'public');
    if (mode === 'missing') getBucket.mockResolvedValue({ data: null, error: null });
    if (mode === 'error') getBucket.mockResolvedValue({ data: { public: false }, error: { message: 'bucket error' } });
    if (mode === 'thrown') getBucket.mockRejectedValue(new Error('storage offline'));
    if (mode === 'write-error') upload.mockResolvedValue({ data: null, error: { message: 'write denied' } });
    await expect(saveYearbookAsset('yb-school-2026', new File([PNG], 'photo.png', { type: 'image/png' }))).rejects.toThrow();
    if (mode !== 'write-error') expect(upload).not.toHaveBeenCalled();
    expect(await readdir(directory)).toEqual([]);
  });

  it('downloads verified raster bytes from the private bucket with caching disabled', async () => {
    mockCloud();
    asStream.mockResolvedValue({ data: imageStream([PNG.subarray(0, 15), PNG.subarray(15)]), error: null });
    const loaded = await readYearbookAsset('yb-school-2026', FILENAME);
    expect(loaded?.contentType).toBe('image/png');
    expect(Buffer.from(loaded!.bytes)).toEqual(PNG);
    expect(getBucket).toHaveBeenCalledWith('satukelas-yearbooks-private');
    expect(download).toHaveBeenCalledWith(`yb-school-2026/${FILENAME}`, {}, { cache: 'no-store', signal: expect.any(AbortSignal) });
    expect(asStream).toHaveBeenCalledOnce();
    expect(await readdir(directory)).toEqual([]);
  });

  it('cancels an oversized cloud stream before returning bytes', async () => {
    mockCloud();
    const cancel = vi.fn();
    let delivered = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        delivered += 1;
        controller.enqueue(Buffer.alloc(1024 * 1024));
        if (delivered === 6) controller.close();
      },
      cancel,
    });
    asStream.mockResolvedValue({ data: stream, error: null });
    await expect(readYearbookAsset('yb-school-2026', FILENAME)).rejects.toThrow();
    expect(cancel).toHaveBeenCalledOnce();
    expect(delivered).toBeLessThanOrEqual(5);
  });

  it.each(['oversized', 'truncated', 'wrong extension'])('rejects %s private bytes on disk reads', async (mode) => {
    const folder = join(directory, 'private-yearbooks', 'yb-school-2026');
    await mkdir(folder, { recursive: true });
    const bytes = mode === 'oversized' ? Buffer.concat([PNG, Buffer.alloc(3 * 1024 * 1024)]) : mode === 'truncated' ? PNG.subarray(0, -12) : PNG;
    const filename = mode === 'wrong extension' ? FILENAME.replace('.png', '.jpg') : FILENAME;
    await writeFile(join(folder, filename), bytes);
    await expect(readYearbookAsset('yb-school-2026', filename)).rejects.toThrow();
  });

  it('never reads a local copy when the cloud configuration is incomplete', async () => {
    const saved = await saveYearbookAsset('yb-school-2026', new File([PNG], 'photo.png', { type: 'image/png' }));
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'configured');
    await expect(readYearbookAsset('yb-school-2026', saved.name)).rejects.toThrow();
  });

  it('persists image bytes in private local storage with an opaque canonical URL', async () => {
    const result = await saveYearbookAsset('yb-school-2026', new File([PNG], '../../photo.html', { type: 'image/png' }));
    expect(result).toEqual({
      url: expect.stringMatching(/^\/api\/yearbooks\/yb-school-2026\/assets\/[0-9a-f-]{36}\.png$/),
      name: expect.stringMatching(/^[0-9a-f-]{36}\.png$/),
      size: PNG.length,
      storage: 'local',
    });
    expect(await readdir(directory)).toEqual(['private-yearbooks']);
    const bytes = await readFile(join(directory, 'private-yearbooks', 'yb-school-2026', result.name));
    expect(bytes).toEqual(PNG);
    const loaded = await readYearbookAsset('yb-school-2026', result.name);
    expect(loaded?.contentType).toBe('image/png');
    expect(Buffer.from(loaded!.bytes)).toEqual(PNG);
  });
});
