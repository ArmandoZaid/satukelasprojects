import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { NextRequest } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { saveYearbookAsset } from '@/lib/yearbook-assets';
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

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4//8/AAX+Av5Y8msOAAAAAElFTkSuQmCC', 'base64');
let directory: string;
let filename: string;
let book: YearbookRecord;
let member: MemberRecord;

async function load(id = book.id, name = filename) {
  return GET(new NextRequest(`http://localhost/api/yearbooks/${id}/assets/${name}`, { headers: cookieState.token ? { cookie: `${MEMBER_SESSION_COOKIE}=${cookieState.token}` } : {} }), { params: Promise.resolve({ id, filename: name }) });
}

async function signInMember() {
  vi.mocked(getAdminIdentity).mockResolvedValue(null);
  const payload: MemberSessionData = {
    memberId: member.id, email: member.email, name: member.name, schoolId: member.schoolId, schoolName: member.schoolName,
    role: member.role, assignedYearbookIds: member.assignedYearbookIds, expiresAt: Date.now() + 60_000,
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
  directory = await mkdtemp(join(process.cwd(), '.satukelas-data-test-private-proxy-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
  vi.stubEnv('MEMBER_SESSION_SECRET', 'test-only-private-assets-session-secret');
  const asset = await saveYearbookAsset('yb-school-2026', new File([PNG], 'picture.png', { type: 'image/png' }));
  filename = asset.name;
  book = {
    id: 'yb-school-2026', schoolId: 'school-one', schoolName: 'Sekolah Satu', slug: 'book-one', title: 'Buku', cohort: '2026', year: 2026,
    edition: '', description: '', accent: '#FD5392', secondary: '#4150B1', paper: '#FFF9F1', ink: '#111111', featured: false, tags: [],
    pages: [], isPublished: false, createdAt: new Date().toISOString(),
  };
  member = {
    id: 'member-one', email: 'member@example.test', name: 'Siswa', schoolId: book.schoolId, schoolName: book.schoolName,
    password_hash: 'not-used', role: 'student', assignedYearbookIds: [book.id], isActive: true, createdAt: '', updatedAt: '',
  };
  await writeLocalContent('yearbooks', [book]);
  await writeLocalContent('members', [member]);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true, force: true });
});

describe('private yearbook image proxy', () => {
  it.each(['guest', 'unassigned', 'cross-school', 'draft', 'detached', 'deleted-book', 'missing-asset', 'inactive', 'deleted-member', 'expired', 'invalid-token'])('returns the same private 404 for %s access', async (mode) => {
    book.isPublished = true;
    book.coverImage = `/api/yearbooks/${book.id}/assets/${filename}`;
    await signInMember();
    if (mode === 'guest') cookieState.token = '';
    if (mode === 'unassigned') member.assignedYearbookIds = [];
    if (mode === 'cross-school') member.schoolId = 'school-other';
    if (mode === 'draft') book.isPublished = false;
    if (mode === 'detached') book.coverImage = undefined;
    if (mode === 'inactive') member.isActive = false;
    if (mode === 'expired') cookieState.token = await signMemberSessionToken({ memberId: member.id, email: member.email, name: member.name, schoolId: member.schoolId, schoolName: member.schoolName, role: member.role, expiresAt: Date.now() - 1 });
    if (mode === 'invalid-token') cookieState.token = 'invalid.session';
    if (mode === 'missing-asset') await rm(join(directory, 'private-yearbooks', book.id, filename));
    await writeLocalContent('yearbooks', mode === 'deleted-book' ? [] : [book]);
    await writeLocalContent('members', mode === 'deleted-member' ? [] : [member]);
    const response = await load();
    expect(response.status).toBe(404);
    expectPrivate(response);
    expect(await response.json()).toEqual({ error: 'Gambar buku tahunan tidak ditemukan.' });
  });

  it.each(['assignment', 'school', 'inactive', 'deleted-member', 'draft', 'detached', 'deleted-book'])('revokes %s access on the next request with the same session token', async (mode) => {
    book.isPublished = true;
    book.coverImage = `/api/yearbooks/${book.id}/assets/${filename}`;
    await writeLocalContent('yearbooks', [book]);
    await signInMember();
    const token = cookieState.token;
    expect((await load()).status).toBe(200);
    if (mode === 'assignment') member.assignedYearbookIds = [];
    if (mode === 'school') member.schoolId = 'school-other';
    if (mode === 'inactive') member.isActive = false;
    if (mode === 'draft') book.isPublished = false;
    if (mode === 'detached') book.coverImage = undefined;
    await writeLocalContent('members', mode === 'deleted-member' ? [] : [member]);
    await writeLocalContent('yearbooks', mode === 'deleted-book' ? [] : [book]);
    expect(cookieState.token).toBe(token);
    const response = await load();
    expect(response.status).toBe(404);
    expectPrivate(response);
    expect(await response.json()).toEqual({ error: 'Gambar buku tahunan tidak ditemukan.' });
  });

  it.each(['member', 'admin'])('fails closed for %s when storage configuration breaks', async (identity) => {
    book.isPublished = true;
    book.coverImage = `/api/yearbooks/${book.id}/assets/${filename}`;
    await writeLocalContent('yearbooks', [book]);
    if (identity === 'member') await signInMember();
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'configured-without-url');
    const response = await load();
    expect(response.status).toBe(identity === 'member' ? 404 : 500);
    expectPrivate(response);
    expect(await response.json()).toEqual({ error: identity === 'member' ? 'Gambar buku tahunan tidak ditemukan.' : 'Penyimpanan gambar privat sementara tidak tersedia.' });
  });

  it.each(['cover', 'photo'])('serves a %s referenced by an assigned published school book to a live member', async (where) => {
    const src = `/api/yearbooks/${book.id}/assets/${filename}`;
    book.isPublished = true;
    if (where === 'cover') book.coverImage = src;
    else book.pages = [{ number: 0, kind: 'gallery', layout: 'photo-grid', kicker: '', title: 'Foto', photos: [{ src, alt: 'Foto kelas' }] }];
    await writeLocalContent('yearbooks', [book]);
    await signInMember();
    const response = await load();
    expect(response.status).toBe(200);
    expectPrivate(response);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(Buffer.from(await response.arrayBuffer())).toEqual(PNG);
  });

  it('allows an admin to preview a draft image before it is attached', async () => {
    const response = await load();
    expect(response.status).toBe(200);
    expectPrivate(response);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(Buffer.from(await response.arrayBuffer())).toEqual(PNG);
  });
});
