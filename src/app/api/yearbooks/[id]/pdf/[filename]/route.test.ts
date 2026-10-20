import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { NextRequest } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { saveYearbookPdf } from '@/lib/yearbook-pdf';
import { writeLocalContent } from '@/lib/local-content-store';
import { signMemberSessionToken, MEMBER_SESSION_COOKIE } from '@/lib/member-auth';
import type { MemberRecord } from '@/lib/member-management';
import type { MemberSessionData } from '@/lib/member-auth-shared';
import type { YearbookRecord } from '@/lib/yearbook-management';
import { GET } from './route';

vi.mock('@/lib/auth', () => ({ getAdminIdentity: vi.fn() }));
const cookieState = vi.hoisted(() => ({ token: '' }));
vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({ get: (name: string) => name === 'satukelas_member_session' && cookieState.token ? { value: cookieState.token } : undefined })),
}));

const PDF_MAGIC = Buffer.from('%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R>>endobj xref 0 4 0000000000 65535 f 0000000010 00000 n 0000000060 00000 n 0000000117 00000 n trailer<</Size 4/Root 1 0 R>>startxref 168 %%EOF');
let directory: string;
let filename: string;
let book: YearbookRecord;
let member: MemberRecord;

async function load(id = book.id, name = filename) {
  return GET(
    new NextRequest(`http://localhost/api/yearbooks/${id}/pdf/${name}`, {
      headers: cookieState.token ? { cookie: `${MEMBER_SESSION_COOKIE}=${cookieState.token}` } : {},
    }),
    { params: Promise.resolve({ id, filename: name }) }
  );
}

async function signInMember() {
  vi.mocked(getAdminIdentity).mockResolvedValue(null);
  const payload: MemberSessionData = {
    memberId: member.id,
    email: member.email,
    name: member.name,
    schoolId: member.schoolId,
    schoolName: member.schoolName,
    role: member.role,
    assignedYearbookIds: member.assignedYearbookIds,
    expiresAt: Date.now() + 60_000,
  };
  cookieState.token = await signMemberSessionToken(payload);
}

function expectPrivate(response: Response) {
  expect(response.headers.get('cache-control')).toBe('private, no-store, max-age=0');
  expect(response.headers.get('vary')).toBe('Cookie');
  expect(response.headers.get('x-content-type-options')).toBe('nosniff');
}

beforeEach(async () => {
  vi.clearAllMocks();
  cookieState.token = '';
  vi.mocked(getAdminIdentity).mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
  directory = await mkdtemp(join(process.cwd(), '.satukelas-data-test-pdf-proxy-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
  vi.stubEnv('MEMBER_SESSION_SECRET', 'test-only-private-pdf-session-secret');

  const savedPdf = await saveYearbookPdf('yb-school-2026', new File([PDF_MAGIC], 'kenangan.pdf', { type: 'application/pdf' }));
  filename = savedPdf.filename;

  book = {
    id: 'yb-school-2026',
    schoolId: 'school-one',
    schoolName: 'Sekolah Satu',
    slug: 'book-one',
    title: 'Buku',
    cohort: '2026',
    year: 2026,
    edition: 'PDF',
    description: '',
    accent: '#FD5392',
    secondary: '#4150B1',
    paper: '#FFF9F1',
    ink: '#111111',
    featured: false,
    tags: [],
    pages: [],
    pdf: savedPdf,
    isPublished: true,
    createdAt: new Date().toISOString(),
  };

  member = {
    id: 'member-one',
    email: 'member@example.test',
    name: 'Siswa',
    schoolId: book.schoolId,
    schoolName: book.schoolName,
    password_hash: 'not-used',
    role: 'student',
    assignedYearbookIds: [book.id],
    isActive: true,
    createdAt: '',
    updatedAt: '',
  };

  await writeLocalContent('yearbooks', [book]);
  await writeLocalContent('members', [member]);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true, force: true });
});

describe('private yearbook PDF proxy', () => {
  it.each([
    'guest',
    'unassigned',
    'cross-school',
    'draft',
    'detached',
    'url-mismatch',
    'filename-mismatch',
    'deleted-book',
    'missing-file',
    'inactive',
    'deleted-member',
    'expired',
    'invalid-token',
    'unsafe-id',
    'unsafe-filename',
  ])('returns uniform private 404 for unauthorized or non-matching access: %s', async (mode) => {
    await signInMember();
    let queryId = book.id;
    let queryFilename = filename;

    if (mode === 'guest') cookieState.token = '';
    if (mode === 'unassigned') member.assignedYearbookIds = [];
    if (mode === 'cross-school') member.schoolId = 'school-other';
    if (mode === 'draft') book.isPublished = false;
    if (mode === 'detached') book.pdf = undefined;
    if (mode === 'url-mismatch' && book.pdf) book.pdf = { ...book.pdf, url: '/api/yearbooks/other/pdf/' + filename };
    if (mode === 'filename-mismatch') queryFilename = '00000000-0000-4000-8000-000000000001.pdf';
    if (mode === 'inactive') member.isActive = false;
    if (mode === 'expired') {
      cookieState.token = await signMemberSessionToken({
        memberId: member.id,
        email: member.email,
        name: member.name,
        schoolId: member.schoolId,
        schoolName: member.schoolName,
        role: member.role,
        expiresAt: Date.now() - 1,
      });
    }
    if (mode === 'invalid-token') cookieState.token = 'invalid.session.token';
    if (mode === 'missing-file') await rm(join(directory, 'private-yearbooks', book.id, filename));
    if (mode === 'unsafe-id') queryId = '../escape';
    if (mode === 'unsafe-filename') queryFilename = '../escape.pdf';

    await writeLocalContent('yearbooks', mode === 'deleted-book' ? [] : [book]);
    await writeLocalContent('members', mode === 'deleted-member' ? [] : [member]);

    const response = await load(queryId, queryFilename);
    expect(response.status).toBe(404);
    expectPrivate(response);
    expect(await response.json()).toEqual({ error: 'Dokumen PDF buku tahunan tidak ditemukan.' });
  });

  it('serves the private PDF to an active assigned member of the same school for a published book', async () => {
    await signInMember();
    const response = await load();
    expect(response.status).toBe(200);
    expectPrivate(response);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  });

  it('allows an authenticated admin to read the PDF even if draft or not assigned', async () => {
    book.isPublished = false;
    await writeLocalContent('yearbooks', [book]);
    vi.mocked(getAdminIdentity).mockResolvedValue({ email: 'admin@example.test', provider: 'local' });

    const response = await load();
    expect(response.status).toBe(200);
    expectPrivate(response);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  });

  it('fails closed with uniform 404 for members on storage configuration error', async () => {
    await signInMember();
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'configured-without-url');
    const response = await load();
    expect(response.status).toBe(404);
    expectPrivate(response);
    expect(await response.json()).toEqual({ error: 'Dokumen PDF buku tahunan tidak ditemukan.' });
  });

  it('returns 500 for admin when storage configuration error occurs', async () => {
    vi.mocked(getAdminIdentity).mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'configured-without-url');
    const response = await load();
    expect(response.status).toBe(500);
    expectPrivate(response);
    expect(await response.json()).toEqual({ error: 'Penyimpanan PDF privat sementara tidak tersedia.' });
  });
});
