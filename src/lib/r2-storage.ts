import 'server-only';
import { S3Client, ListObjectsV2Command, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

type Visibility = 'public' | 'private';
export type R2FileKind = 'IMAGE' | 'PDF' | 'MIND' | 'MODEL' | 'VIDEO' | 'AUDIO';
const FILE_DEFAULTS: Record<R2FileKind, number> = { IMAGE: 3 * 1024 ** 2, PDF: 50 * 1024 ** 2, MIND: 10 * 1024 ** 2, MODEL: 30 * 1024 ** 2, VIDEO: 50 * 1024 ** 2, AUDIO: 15 * 1024 ** 2 };
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const PUBLIC_KEY = new RegExp(`^(?:media/${UUID}\\.(?:jpg|png|webp|gif)|ar/${UUID}\\.(?:mind|glb|gltf|mp4|webm|mp3|wav|ogg|m4a))$`);
const PRIVATE_KEY = new RegExp(`^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}/r2-${UUID}\\.(?:jpg|png|webp|pdf)$`);

export function publicR2ObjectType(key: string): { contentType: string; maxBytes: number } | null {
  if (!PUBLIC_KEY.test(key)) return null;
  const extension = key.split('.').at(-1)!;
  const types: Record<string, [string, R2FileKind]> = {
    jpg: ['image/jpeg', 'IMAGE'], png: ['image/png', 'IMAGE'], webp: ['image/webp', 'IMAGE'], gif: ['image/gif', 'IMAGE'],
    mind: ['application/octet-stream', 'MIND'], glb: ['model/gltf-binary', 'MODEL'], gltf: ['model/gltf+json', 'MODEL'],
    mp4: ['video/mp4', 'VIDEO'], webm: ['video/webm', 'VIDEO'], mp3: ['audio/mpeg', 'AUDIO'], wav: ['audio/wav', 'AUDIO'], ogg: ['audio/ogg', 'AUDIO'], m4a: ['audio/mp4', 'AUDIO'],
  };
  const [contentType, kind] = types[extension];
  return { contentType, maxBytes: FILE_DEFAULTS[kind] };
}

function assertKey(visibility: Visibility, key: string) {
  if (!(visibility === 'public' ? PUBLIC_KEY : PRIVATE_KEY).test(key)) throw new Error('Invalid R2 object key.');
}

function byteLimit(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < 1) throw new Error('Invalid R2 byte limit.');
  return value;
}

export function r2PublicUrl(key: string): string {
  assertKey('public', key);
  getR2Config();
  const base = process.env.R2_PUBLIC_BASE_URL;
  if (!base) return `/uploads/r2/${key}`;
  const url = new URL(base);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('Invalid R2 public domain.');
  if (url.hostname.endsWith('.r2.cloudflarestorage.com')) throw new Error('Use a public custom domain, not the R2 API endpoint.');
  return `${url.origin}/${key}`;
}

function connection() {
  const config = getR2Config();
  const client = new S3Client({ endpoint: config.endpoint, region: 'auto', credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey }, maxAttempts: 2 });
  return { client, bucket: (visibility: Visibility) => visibility === 'public' ? config.publicBucket : config.privateBucket };
}

async function usage(client: S3Client, Bucket: string): Promise<number> {
  let total = 0;
  let ContinuationToken: string | undefined;
  const tokens = new Set<string>();
  do {
    const page = await client.send(new ListObjectsV2Command({ Bucket, ContinuationToken, MaxKeys: 1000 }), { abortSignal: AbortSignal.timeout(30_000) });
    for (const object of page.Contents ?? []) {
      if (!Number.isSafeInteger(object.Size) || object.Size! < 0) throw new Error('Invalid R2 usage response.');
      total += object.Size!;
      if (!Number.isSafeInteger(total)) throw new Error('R2 usage exceeds safe accounting range.');
    }
    if (!page.IsTruncated) break;
    if (!page.NextContinuationToken || tokens.has(page.NextContinuationToken)) throw new Error('Incomplete R2 usage pagination.');
    ContinuationToken = page.NextContinuationToken;
    tokens.add(ContinuationToken);
  } while (true);
  return total;
}

// This lock guards only this Node process, not other replicas or out-of-band writers.
let writeQueue: Promise<unknown> = Promise.resolve();
export async function putR2Object(visibility: Visibility, key: string, bytes: Buffer, contentType: string, kind: R2FileKind): Promise<void> {
  assertKey(visibility, key);
  const fileLimit = Math.min(FILE_DEFAULTS[kind], byteLimit(`R2_FILE_${kind}_MAX_BYTES`, FILE_DEFAULTS[kind]));
  if (!bytes.length || bytes.length > fileLimit) throw new Error('R2 per-file limit exceeded.');
  // Validate delivery configuration before allocating a client or writing an object.
  if (visibility === 'public') r2PublicUrl(key);
  const { client, bucket } = connection();
  const operation = writeQueue.then(async () => {
    try {
      const publicUsed = await usage(client, bucket('public'));
      const privateUsed = await usage(client, bucket('private'));
      const publicLimit = byteLimit('R2_PUBLIC_LIMIT_BYTES', Number.MAX_SAFE_INTEGER);
      const privateLimit = byteLimit('R2_PRIVATE_LIMIT_BYTES', Number.MAX_SAFE_INTEGER);
      const totalLimit = byteLimit('R2_TOTAL_LIMIT_BYTES', 9_000_000_000);
      if (publicUsed + privateUsed + bytes.length > totalLimit || publicUsed + (visibility === 'public' ? bytes.length : 0) > publicLimit || privateUsed + (visibility === 'private' ? bytes.length : 0) > privateLimit) throw new Error('R2 application capacity guard exceeded.');
      await client.send(new PutObjectCommand({ Bucket: bucket(visibility), Key: key, Body: bytes, ContentType: contentType, ContentLength: bytes.length, CacheControl: visibility === 'private' ? 'private, no-store' : 'public, max-age=3600', IfNoneMatch: '*' }), { abortSignal: AbortSignal.timeout(60_000) });
    } finally { client.destroy(); }
  });
  writeQueue = operation.catch(() => {});
  await operation;
}

export async function readR2Object(visibility: Visibility, key: string, maxBytes: number): Promise<Buffer | null> {
  assertKey(visibility, key);
  const { client, bucket } = connection();
  try {
    const result = await client.send(new GetObjectCommand({ Bucket: bucket(visibility), Key: key }), { abortSignal: AbortSignal.timeout(30_000) });
    if (!result.Body) throw new Error('Missing R2 response body.');
    const stream = result.Body instanceof ReadableStream ? result.Body : result.Body.transformToWebStream();
    const reader = stream.getReader();
    let total = 0;
    const chunks: Uint8Array[] = [];
    try {
      if (result.ContentLength !== undefined && result.ContentLength > maxBytes) throw new Error('R2 object is too large.');
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) throw new Error('R2 object is too large.');
        chunks.push(value);
      }
      return Buffer.concat(chunks, total);
    } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
  } catch (error) {
    if ((error as { name?: string }).name === 'NoSuchKey') return null;
    throw error;
  } finally { client.destroy(); }
}

export async function deleteR2Object(visibility: Visibility, key: string): Promise<void> {
  assertKey(visibility, key);
  const { client, bucket } = connection();
  try { await client.send(new DeleteObjectCommand({ Bucket: bucket(visibility), Key: key }), { abortSignal: AbortSignal.timeout(30_000) }); }
  finally { client.destroy(); }
}

export function isR2Storage(): boolean {
  return process.env.STORAGE_PROVIDER === 'r2';
}

export function getR2Config() {
  if (!isR2Storage()) throw new Error('R2 storage is not enabled.');
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const publicBucket = process.env.R2_PUBLIC_BUCKET;
  const privateBucket = process.env.R2_PRIVATE_BUCKET;
  if (!endpoint || !accessKeyId || !secretAccessKey || !publicBucket || !privateBucket || publicBucket === privateBucket) {
    throw new Error('R2 storage configuration is incomplete.');
  }
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.r2.cloudflarestorage.com') || url.username || url.password || url.port || url.search || url.hash || url.pathname !== '/') {
    throw new Error('R2 endpoint is invalid.');
  }
  for (const bucket of [publicBucket, privateBucket]) {
    if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) throw new Error('R2 bucket name is invalid.');
  }
  return { endpoint, accessKeyId, secretAccessKey, publicBucket, privateBucket };
}
