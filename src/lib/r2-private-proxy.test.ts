import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
const state = vi.hoisted(() => ({ admin: false, member: null as unknown, book: null as unknown, send: vi.fn() }));
vi.mock('./auth', () => ({ getAdminIdentity: vi.fn(async () => state.admin ? { email: 'admin@example.test' } : null) }));
vi.mock('./member-auth', () => ({ getMemberSession: vi.fn(async () => state.member) }));
vi.mock('./yearbook-management', () => ({ getYearbookById: vi.fn(async () => state.book) }));
vi.mock('@aws-sdk/client-s3', async (original) => ({ ...await original<typeof import('@aws-sdk/client-s3')>(), S3Client: class { send = state.send; destroy() {} } }));
import { GET as imageGet } from '@/app/api/yearbooks/[id]/assets/[filename]/route';
import { GET as pdfGet } from '@/app/api/yearbooks/[id]/pdf/[filename]/route';
const stem = 'r2-11111111-1111-4111-8111-111111111111';
const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4//8/AAX+Av5Y8msOAAAAAElFTkSuQmCC', 'base64');
const pdf = Buffer.from('%PDF-1.7\nprivate fixture\n%%EOF');
function load(kind: 'image' | 'pdf', id = 'book-1') {
  return (kind === 'image' ? imageGet : pdfGet)(new NextRequest('http://localhost/private'), { params: Promise.resolve({ id, filename: stem + (kind === 'image' ? '.png' : '.pdf') }) });
}
beforeEach(() => {
  vi.resetAllMocks(); state.admin = false;
  state.member = { schoolId: 'school-1', assignedYearbookIds: ['book-1'] };
  state.book = { id: 'book-1', schoolId: 'school-1', isPublished: true, pages: [], coverImage: `/api/yearbooks/book-1/assets/${stem}.png`, pdf: { filename: stem + '.pdf', url: `/api/yearbooks/book-1/pdf/${stem}.pdf` } };
  vi.stubEnv('STORAGE_PROVIDER', 'r2'); vi.stubEnv('R2_ENDPOINT', 'https://test-account.r2.cloudflarestorage.com');
  vi.stubEnv('R2_ACCESS_KEY_ID', 'test-only'); vi.stubEnv('R2_SECRET_ACCESS_KEY', 'test-only');
  vi.stubEnv('R2_PUBLIC_BUCKET', 'test-public'); vi.stubEnv('R2_PRIVATE_BUCKET', 'test-private');
  state.send.mockImplementation(async (command) => ({ Body: new ReadableStream({ start(c) { c.enqueue(command.input.Key.endsWith('.pdf') ? pdf : image); c.close(); } }) }));
});
afterEach(() => vi.unstubAllEnvs());
it.each(['image', 'pdf'] as const)('serves authorized R2 %s only through private no-store proxy', async (kind) => {
  const response = await load(kind); expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toContain('private, no-store'); expect(response.headers.get('vary')).toBe('Cookie');
  expect(state.send.mock.calls[0][0].input).toMatchObject({ Bucket: 'test-private', Key: `book-1/${stem}.${kind === 'pdf' ? 'pdf' : 'png'}` });
});
it.each(['guest', 'cross-school', 'unassigned', 'detached', 'draft', 'same-name-other-book'])('denies %s before any R2 read for both proxies', async (mode) => {
  if (mode === 'guest') state.member = null;
  if (mode === 'cross-school') state.member = { schoolId: 'other-school', assignedYearbookIds: ['book-1'] };
  if (mode === 'unassigned') state.member = { schoolId: 'school-1', assignedYearbookIds: [] };
  if (mode === 'draft') (state.book as { isPublished: boolean }).isPublished = false;
  if (mode === 'detached') { (state.book as { coverImage: string }).coverImage = ''; (state.book as { pdf: unknown }).pdf = undefined; }
  for (const kind of ['image', 'pdf'] as const) {
    const response = await load(kind, mode === 'same-name-other-book' ? 'book-2' : 'book-1');
    expect(response.status).toBe(404); expect(response.headers.get('cache-control')).toContain('private, no-store');
  }
  expect(state.send).not.toHaveBeenCalled();
});
it('does not fall through to legacy storage after a private R2 error', async () => {
  state.send.mockRejectedValue(new Error('internal detail'));
  for (const kind of ['image', 'pdf'] as const) {
    const response = await load(kind); expect(response.status).toBe(404); expect(await response.text()).not.toContain('internal detail');
  }
  state.admin = true; expect((await load('pdf')).status).toBe(500);
});
