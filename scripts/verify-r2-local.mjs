/* Local-only R2 smoke check. Never prints credentials or session cookies. */
import nextEnv from '@next/env';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { S3Client, ListObjectsV2Command, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { PDFDocument } from 'pdf-lib';
const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());
const ORIGIN = 'http://127.0.0.1:3000';
const report = { checks: [], cleanup: [], failed: false };
const keys = [];
let bookId;
let cookie;
let client;
let publicBucket;
let privateBucket;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4//8/AAX+Av5Y8msOAAAAAElFTkSuQmCC', 'base64');
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
function check(name, condition, details = {}) {
  report.checks.push({ name, pass: Boolean(condition), ...details });
  if (!condition) throw Object.assign(new Error('SmokeCheckFailed'), { check: name });
}
async function send(command) {
  return client.send(command, { abortSignal: AbortSignal.timeout(30_000) });
}
async function request(path, options = {}, admin = true) {
  const url = new URL(path, ORIGIN);
  if (url.origin !== ORIGIN) throw new Error('ExternalApplicationURLRejected');
  return fetch(url, { ...options, redirect: 'manual', headers: { ...(options.headers || {}), ...(admin ? { Cookie: cookie } : {}) }, signal: AbortSignal.timeout(90_000) });
}
async function readObject(bucket, key) {
  const r = await send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!r.Body || r.ContentLength > 100_000) throw new Error('UnexpectedSmokeObject');
  return Buffer.from(await r.Body.transformToByteArray());
}
async function upload(path, file, fields = {}) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  form.set('file', file);
  const r = await request(path, { method: 'POST', body: form });
  if (![200, 201].includes(r.status)) throw Object.assign(new Error('UploadFailed'), { check: path.replace(/yb-[a-z0-9-]+/g, '<test-book>'), status: r.status });
  return { status: r.status, value: await r.json() };
}
function publicKey(value) {
  const u = new URL(value, ORIGIN);
  const key = u.pathname.replace(/^\/uploads\/r2\//, '').replace(/^\//, '');
  if (!/^(media|ar)\/[0-9a-f-]{36}\.(png|gltf)$/.test(key)) throw new Error('UnexpectedPublicKey');
  return key;
}
async function main() {
  const names = ['R2_ENDPOINT', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_PUBLIC_BUCKET', 'R2_PRIVATE_BUCKET', 'ADMIN_EMAIL', 'ADMIN_SESSION_SECRET'];
  check('required_environment_present', names.every(name => !!process.env[name]));
  publicBucket = process.env.R2_PUBLIC_BUCKET;
  privateBucket = process.env.R2_PRIVATE_BUCKET;
  check('distinct_buckets', publicBucket !== privateBucket);
  const endpoint = new URL(process.env.R2_ENDPOINT);
  check('valid_endpoint', endpoint.protocol === 'https:' && endpoint.hostname.endsWith('.r2.cloudflarestorage.com') && endpoint.pathname === '/' && !endpoint.username && !endpoint.password && !endpoint.search && !endpoint.hash);
  client = new S3Client({ endpoint: endpoint.origin, region: 'auto', credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY }, maxAttempts: 2 });
  for (const [label, bucket] of [['public', publicBucket], ['private', privateBucket]]) {
    const result = await send(new ListObjectsV2Command({ Bucket: bucket, MaxKeys: 1 }));
    check(label + '_bucket_list', result.$metadata.httpStatusCode === 200);
  }
  const payload = `${process.env.ADMIN_EMAIL}|${Date.now() + 10 * 60 * 1000}`;
  cookie = 'satukelas_admin_session=' + Buffer.from(payload + '|' + createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(payload).digest('hex')).toString('base64url');
  check('local_site_ready', (await request('/')).status === 200);
  const schools = await request('/api/admin/schools');
  check('local_admin_authorized', schools.status === 200);
  const schoolsData = await schools.json();
  check('local_school_available', Array.isArray(schoolsData) && !!schoolsData[0]?.id);
  const publicUpload = await upload('/api/admin/upload', new File([png], 'r2-smoke.png', { type: 'image/png' }));
  const imageKey = publicKey(publicUpload.value.url);
  keys.push({ bucket: publicBucket, key: imageKey });
  check('public_upload_uses_r2', publicUpload.value.storage === 'r2', { status: publicUpload.status });
  check('public_image_bytes_in_r2', hash(await readObject(publicBucket, imageKey)) === hash(png));
  const publicGet = await request('/uploads/r2/' + imageKey, {}, false);
  check('public_proxy_read', publicGet.status === 200 && hash(Buffer.from(await publicGet.arrayBuffer())) === hash(png), { status: publicGet.status });
  const arBytes = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'Satukelas local smoke check' }, scene: 0, scenes: [{ nodes: [] }] }));
  const arUpload = await upload('/api/admin/ar/upload', new File([arBytes], 'r2-smoke.gltf', { type: 'model/gltf+json' }));
  const arKey = publicKey(arUpload.value.url);
  keys.push({ bucket: publicBucket, key: arKey });
  check('ar_upload_uses_r2', arUpload.value.storage === 'r2' && arUpload.value.kind === 'model', { status: arUpload.status });
  check('ar_bytes_in_r2', hash(await readObject(publicBucket, arKey)) === hash(arBytes));
  const pdf = await PDFDocument.create(); pdf.addPage([100, 100]);
  const pdfBytes = Buffer.from(await pdf.save());
  const pdfUpload = await upload('/api/admin/yearbooks/pdf', new File([pdfBytes], 'R2 smoke 2099.pdf', { type: 'application/pdf' }), { schoolId: schoolsData[0].id, title: 'R2 smoke test ' + randomUUID() });
  bookId = pdfUpload.value.id;
  check('private_pdf_metadata_saved_locally', typeof bookId === 'string' && pdfUpload.value.pdf?.filename?.startsWith('r2-'), { status: pdfUpload.status });
  const pdfKey = bookId + '/' + pdfUpload.value.pdf.filename;
  keys.push({ bucket: privateBucket, key: pdfKey });
  check('private_pdf_bytes_in_r2', hash(await readObject(privateBucket, pdfKey)) === hash(pdfBytes));
  const cover = await upload('/api/admin/yearbooks/' + bookId + '/cover', new File([png], 'cover.png', { type: 'image/png' }));
  const coverUrl = cover.value.coverImage;
  const coverKey = bookId + '/' + new URL(coverUrl, ORIGIN).pathname.split('/').at(-1);
  keys.push({ bucket: privateBucket, key: coverKey });
  check('private_cover_bytes_in_r2', hash(await readObject(privateBucket, coverKey)) === hash(png));
  for (const [label, url, bytes] of [['pdf', pdfUpload.value.pdf.url, pdfBytes], ['image', coverUrl, png]]) {
    const r = await request(url);
    check('private_' + label + '_authorized_read', r.status === 200 && hash(Buffer.from(await r.arrayBuffer())) === hash(bytes), { status: r.status });
    check('private_' + label + '_no_store', (r.headers.get('cache-control') || '').includes('private, no-store') && (r.headers.get('vary') || '').split(',').some(token => token.trim().toLowerCase() === 'cookie'), { cache: r.headers.get('cache-control'), vary: r.headers.get('vary') });
    const denied = await request(url, {}, false);
    check('private_' + label + '_guest_denied', denied.status === 404, { status: denied.status });
  }
  const inaccessible = await request('/uploads/r2/' + coverKey, {}, false);
  check('private_key_rejected_by_public_proxy', inaccessible.status === 404, { status: inaccessible.status });
}
(async () => {
  try { await main(); }
  catch (e) { report.failed = true; report.failure = { name: e.name, check: e.check, status: e.status || e.$metadata?.httpStatusCode }; }
  finally {
    if (bookId) {
      try { const r = await request('/api/admin/yearbooks/' + bookId, { method: 'DELETE' }); report.cleanup.push({ target: 'temporary_local_yearbook', pass: r.status === 200, status: r.status }); }
      catch { report.cleanup.push({ target: 'temporary_local_yearbook', pass: false }); }
    }
    for (const { bucket, key } of keys) {
      try {
        await send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
        let removed = false;
        try { await send(new GetObjectCommand({ Bucket: bucket, Key: key })); }
        catch (e) { removed = e.name === 'NoSuchKey' || e.$metadata?.httpStatusCode === 404; }
        report.cleanup.push({ target: bucket === publicBucket ? 'public_test_object' : 'private_test_object', pass: removed });
      } catch { report.cleanup.push({ target: 'test_object', pass: false }); }
    }
    client?.destroy();
    report.failed ||= report.cleanup.some(x => !x.pass);
    console.log(JSON.stringify(report, null, 2));
    if (report.failed) process.exitCode = 1;
  }
})();
