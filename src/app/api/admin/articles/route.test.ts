import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import * as collectionRoute from './route';
import { GET, POST } from './route';
import {
  GET as GET_ONE,
  PATCH,
  PUT as PUT_ONE,
  DELETE,
} from './[id]/route';
import type { Article } from '@/types';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  configured: vi.fn(),
  client: vi.fn(),
  from: vi.fn(),
  readLocal: vi.fn(),
  writeLocal: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.client,
}));
vi.mock('@/lib/local-content-store', () => ({
  readLocalContent: mocks.readLocal,
  writeLocalContent: mocks.writeLocal,
}));

const req = (url: string, method = 'GET', body?: unknown) =>
  new NextRequest(url, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

const idContext = (id: string) => ({ params: Promise.resolve({ id }) });

function expectPrivateNoStore(res: Response) {
  expect(res.headers.get('Cache-Control')).toBe('private, no-store');
}

const PUBLISHED_ARTICLE: Article = {
  id: 'art-pub',
  slug: 'artikel-terbit',
  title: 'Artikel Terbit',
  excerpt: 'Ringkasan terbit',
  content: 'Isi lengkap artikel terbit.',
  cover_image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200',
  status: 'published',
  published_at: '2026-04-01T00:00:00.000Z',
  created_at: '2026-04-01T00:00:00.000Z',
  updated_at: '2026-04-01T00:00:00.000Z',
};

const DRAFT_ARTICLE: Article = {
  id: 'art-draft',
  slug: 'artikel-draft',
  title: 'Artikel Draft Rahasia',
  excerpt: 'Ringkasan draft',
  content: 'Isi artikel masih draft.',
  cover_image: '/uploads/draft.webp',
  status: 'draft',
  created_at: '2026-04-02T00:00:00.000Z',
  updated_at: '2026-04-02T00:00:00.000Z',
};

const SLUG_UNIQUE_ERROR = {
  code: '23505',
  message: 'duplicate key value violates unique constraint "articles_slug_key"',
  details: 'Key (slug)=(artikel-terbit) already exists.',
};

describe('/api/admin/articles', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'supabase' });
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.readLocal.mockResolvedValue([DRAFT_ARTICLE, PUBLISHED_ARTICLE]);
    mocks.writeLocal.mockResolvedValue(undefined);
  });

  it('does not expose bulk PUT on /api/admin/articles', () => {
    expect('PUT' in collectionRoute).toBe(false);
  });

  it('rejects unauthenticated requests with 401 and private, no-store before touching storage or revalidating', async () => {
    mocks.identity.mockResolvedValue(null);

    const results = await Promise.all([
      GET(),
      POST(req('http://localhost/api/admin/articles', 'POST', PUBLISHED_ARTICLE)),
      GET_ONE(req('http://localhost/api/admin/articles/art-pub'), idContext('art-pub')),
      PATCH(req('http://localhost/api/admin/articles/art-pub', 'PATCH', { title: 'Edit' }), idContext('art-pub')),
      PUT_ONE(req('http://localhost/api/admin/articles/art-pub', 'PUT', { title: 'Edit' }), idContext('art-pub')),
      DELETE(req('http://localhost/api/admin/articles/art-pub', 'DELETE'), idContext('art-pub')),
    ]);

    expect(results.map((r) => r.status)).toEqual([401, 401, 401, 401, 401, 401]);
    results.forEach(expectPrivateNoStore);
    expect(mocks.configured).not.toHaveBeenCalled();
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.readLocal).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('reads both draft and published articles via service_role client with private, no-store', async () => {
    const order = vi.fn().mockResolvedValue({ data: [DRAFT_ARTICLE, PUBLISHED_ARTICLE], error: null });
    const select = vi.fn().mockReturnValue({ order });
    mocks.from.mockReturnValue({ select });

    const res = await GET();
    expect(res.status).toBe(200);
    expectPrivateNoStore(res);
    const items = await res.json();
    expect(items).toEqual([DRAFT_ARTICLE, PUBLISHED_ARTICLE]);
    expect(items.some((a: Article) => a.status === 'draft')).toBe(true);
    expect(items.some((a: Article) => a.status === 'published')).toBe(true);
    expect(mocks.from).toHaveBeenCalledWith('articles');
    expect(mocks.readLocal).not.toHaveBeenCalled();

    mocks.client.mockReturnValueOnce(null);
    const missingClientRes = await GET();
    expect(missingClientRes.status).toBe(500);
    expectPrivateNoStore(missingClientRes);

    mocks.from.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: null, error: { message: 'db down' } }),
      }),
    });
    const dbErrRes = await GET();
    expect(dbErrRes.status).toBe(500);
    expectPrivateNoStore(dbErrRes);
    expect(mocks.readLocal).not.toHaveBeenCalled();
  });

  it('rejects empty/malformed/invalid payloads with clear 400 errors and private, no-store before touching storage', async () => {
    const malformed = new NextRequest('http://localhost/api/admin/articles', {
      method: 'POST',
      body: '{',
    });
    const malformedRes = await POST(malformed);
    expect(malformedRes.status).toBe(400);
    expectPrivateNoStore(malformedRes);

    const emptyPostBody = new NextRequest('http://localhost/api/admin/articles', {
      method: 'POST',
      body: '',
    });
    const emptyPostBodyRes = await POST(emptyPostBody);
    expect(emptyPostBodyRes.status).toBe(400);
    expectPrivateNoStore(emptyPostBodyRes);

    const emptyPostObjRes = await POST(req('http://localhost/api/admin/articles', 'POST', {}));
    expect(emptyPostObjRes.status).toBe(400);
    expectPrivateNoStore(emptyPostObjRes);
    expect(await emptyPostObjRes.json()).toEqual({ error: 'Judul artikel wajib diisi.' });

    const invalidPosts = [
      { ...PUBLISHED_ARTICLE, title: '   ' },
      { ...PUBLISHED_ARTICLE, content: '' },
      { ...PUBLISHED_ARTICLE, slug: '!!!' },
      { ...PUBLISHED_ARTICLE, slug: 123 },
      { ...PUBLISHED_ARTICLE, status: 'archived' },
      { ...PUBLISHED_ARTICLE, cover_image: 'javascript:alert(1)' },
      { ...PUBLISHED_ARTICLE, cover_image: 'https://evil.example.com/pic.png' },
      { ...PUBLISHED_ARTICLE, cover_image: '/uploads/../secret.png' },
      { ...PUBLISHED_ARTICLE, seo_canonical_url: 'javascript:alert(1)' },
      { ...PUBLISHED_ARTICLE, seo_image: 'https://user:pass@example.com/og.png' },
      { ...PUBLISHED_ARTICLE, published_at: 'not-a-date' },
    ];

    for (const payload of invalidPosts) {
      const res = await POST(req('http://localhost/api/admin/articles', 'POST', payload));
      expect(res.status).toBe(400);
      expectPrivateNoStore(res);
    }

    const emptyPatchRes = await PATCH(req('http://localhost/api/admin/articles/art-pub', 'PATCH', {}), idContext('art-pub'));
    expect(emptyPatchRes.status).toBe(400);
    expectPrivateNoStore(emptyPatchRes);
    expect(await emptyPatchRes.json()).toEqual({ error: 'Tidak ada perubahan artikel yang dikirim.' });

    const invalidTitlePatch = await PATCH(req('http://localhost/api/admin/articles/art-pub', 'PATCH', { title: '' }), idContext('art-pub'));
    expect(invalidTitlePatch.status).toBe(400);
    expectPrivateNoStore(invalidTitlePatch);

    const invalidCoverPatch = await PATCH(req('http://localhost/api/admin/articles/art-pub', 'PATCH', { cover_image: 'javascript:alert(1)' }), idContext('art-pub'));
    expect(invalidCoverPatch.status).toBe(400);
    expectPrivateNoStore(invalidCoverPatch);

    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('always generates a server-side ID on POST, ignoring client-supplied id, and returns private, no-store', async () => {
    const select = vi.fn();
    const insert = vi.fn((row: Record<string, unknown> & { id: string }) => {
      select.mockResolvedValue({ data: [{ id: row.id }], error: null });
      return { select };
    });
    mocks.from.mockReturnValue({ insert });

    const res = await POST(
      req('http://localhost/api/admin/articles', 'POST', {
        ...DRAFT_ARTICLE,
        id: 'client-injected-id',
        published_at: '2026-04-01T00:00:00.000Z',
      }),
    );
    expect(res.status).toBe(201);
    expectPrivateNoStore(res);
    const created = await res.json();
    const insertedRow = insert.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(created.id).not.toBe('client-injected-id');
    expect(created.id).toMatch(/^article-/);
    expect(insertedRow?.id).toBe(created.id);
    expect(created.status).toBe('draft');
    expect(created.published_at).toBeUndefined();
    expect(insertedRow?.published_at).toBeNull();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('updates and deletes articles per-ID in cloud mode with private, no-store', async () => {
    const db = fakeArticlesTable([CLOUD_DRAFT]);
    const deleteSelect = vi.fn().mockResolvedValue({ data: [{ id: 'art-draft' }], error: null });
    const deleteEq = vi.fn().mockReturnValue({ select: deleteSelect });
    const del = vi.fn().mockReturnValue({ eq: deleteEq });

    mocks.from.mockReturnValue({ ...db.table, delete: del });

    const patchRes = await PATCH(
      req('http://localhost/api/admin/articles/art-draft', 'PATCH', { title: 'Judul Baru', status: 'published' }),
      idContext('art-draft'),
    );
    expect(patchRes.status).toBe(200);
    expectPrivateNoStore(patchRes);
    expect(db.updateCalls[0].filters[0]).toEqual({ col: 'id', op: 'eq', val: 'art-draft' });
    expect(db.updateCalls[0].patch).toEqual(
      expect.objectContaining({
        title: 'Judul Baru',
        status: 'published',
        published_at: expect.any(String),
      }),
    );

    const delRes = await DELETE(
      req('http://localhost/api/admin/articles/art-draft', 'DELETE'),
      idContext('art-draft'),
    );
    expect(delRes.status).toBe(200);
    expectPrivateNoStore(delRes);
    expect(deleteEq).toHaveBeenCalledWith('id', 'art-draft');
    expect(mocks.revalidatePath).toHaveBeenCalledTimes(2);
  });

  it('returns 404 with private, no-store on unknown article ID for GET/PATCH/PUT/DELETE without revalidating', async () => {
    const emptySelect = vi.fn().mockResolvedValue({ data: [], error: null });
    const eq = vi.fn().mockReturnValue({
      select: emptySelect,
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq }),
      update: vi.fn().mockReturnValue({ eq }),
      delete: vi.fn().mockReturnValue({ eq }),
    });

    const cloudGet = await GET_ONE(req('http://localhost/api/admin/articles/missing'), idContext('missing'));
    const cloudPatch = await PATCH(req('http://localhost/api/admin/articles/missing', 'PATCH', { title: 'X' }), idContext('missing'));
    const cloudPut = await PUT_ONE(req('http://localhost/api/admin/articles/missing', 'PUT', { title: 'X' }), idContext('missing'));
    const cloudDel = await DELETE(req('http://localhost/api/admin/articles/missing', 'DELETE'), idContext('missing'));
    expect([cloudGet.status, cloudPatch.status, cloudPut.status, cloudDel.status]).toEqual([404, 404, 404, 404]);
    [cloudGet, cloudPatch, cloudPut, cloudDel].forEach(expectPrivateNoStore);

    mocks.configured.mockReturnValue(false);
    const localGet = await GET_ONE(req('http://localhost/api/admin/articles/missing'), idContext('missing'));
    const localPatch = await PATCH(req('http://localhost/api/admin/articles/missing', 'PATCH', { title: 'X' }), idContext('missing'));
    const localDel = await DELETE(req('http://localhost/api/admin/articles/missing', 'DELETE'), idContext('missing'));
    expect([localGet.status, localPatch.status, localDel.status]).toEqual([404, 404, 404]);
    [localGet, localPatch, localDel].forEach(expectPrivateNoStore);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('supports per-ID CRUD in local mode and serializes concurrent mutations via per-resource lock', async () => {
    mocks.configured.mockReturnValue(false);
    let localStore: Article[] = [DRAFT_ARTICLE, PUBLISHED_ARTICLE];

    mocks.readLocal.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return localStore.map((a) => ({ ...a }));
    });
    mocks.writeLocal.mockImplementation(async (_name, nextList: Article[]) => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      localStore = nextList.map((a) => ({ ...a }));
    });

    const [createRes, patchRes, delRes] = await Promise.all([
      POST(
        req('http://localhost/api/admin/articles', 'POST', {
          title: 'Artikel Paralel',
          slug: 'artikel-paralel',
          excerpt: 'Ringkasan',
          content: 'Isi paralel.',
          cover_image: '',
          status: 'draft',
          id: 'client-id-should-be-ignored',
        }),
      ),
      PATCH(
        req('http://localhost/api/admin/articles/art-draft', 'PATCH', { title: 'Draft Diedit' }),
        idContext('art-draft'),
      ),
      DELETE(
        req('http://localhost/api/admin/articles/art-pub', 'DELETE'),
        idContext('art-pub'),
      ),
    ]);

    expect(createRes.status).toBe(201);
    expect(patchRes.status).toBe(200);
    expect(delRes.status).toBe(200);
    [createRes, patchRes, delRes].forEach(expectPrivateNoStore);

    const created = await createRes.json();
    expect(created.id).not.toBe('client-id-should-be-ignored');
    expect(localStore.map((a) => a.slug).sort()).toEqual(['artikel-draft', 'artikel-paralel']);
    expect(localStore.find((a) => a.id === 'art-draft')?.title).toBe('Draft Diedit');
    expect(localStore.find((a) => a.id === 'art-pub')).toBeUndefined();
    expect(mocks.revalidatePath).toHaveBeenCalledTimes(3);
  });

  it('rejects duplicate slugs with 409 and private, no-store in both cloud and local modes', async () => {
    const { id: _id, created_at: _c, updated_at: _u, ...payload } = PUBLISHED_ARTICLE;
    void _id;
    void _c;
    void _u;

    mocks.from.mockReturnValueOnce({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: null, error: SLUG_UNIQUE_ERROR }),
      }),
    });
    const cloudPostDup = await POST(req('http://localhost/api/admin/articles', 'POST', payload));
    expect(cloudPostDup.status).toBe(409);
    expectPrivateNoStore(cloudPostDup);

    mocks.from.mockReturnValueOnce({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockResolvedValue({ data: null, error: SLUG_UNIQUE_ERROR }),
        }),
      }),
    });
    const cloudPatchDup = await PATCH(req('http://localhost/api/admin/articles/art-draft', 'PATCH', { slug: 'artikel-terbit' }), idContext('art-draft'));
    expect(cloudPatchDup.status).toBe(409);
    expectPrivateNoStore(cloudPatchDup);

    mocks.configured.mockReturnValue(false);
    mocks.readLocal.mockResolvedValue([DRAFT_ARTICLE, PUBLISHED_ARTICLE]);
    const localPostDup = await POST(req('http://localhost/api/admin/articles', 'POST', payload));
    expect(localPostDup.status).toBe(409);
    expectPrivateNoStore(localPostDup);

    const localPatchDup = await PATCH(req('http://localhost/api/admin/articles/art-draft', 'PATCH', { slug: 'artikel-terbit' }), idContext('art-draft'));
    expect(localPatchDup.status).toBe(409);
    expectPrivateNoStore(localPatchDup);

    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('fails closed with 500 and private, no-store on POST/PATCH/DELETE when service client is missing or DB errors', async () => {
    const { id: _id, created_at: _c, updated_at: _u, ...payload } = DRAFT_ARTICLE;
    void _id;
    void _c;
    void _u;

    mocks.client.mockReturnValue(null);
    const postMissing = await POST(req('http://localhost/api/admin/articles', 'POST', payload));
    const patchMissing = await PATCH(req('http://localhost/api/admin/articles/art-draft', 'PATCH', { title: 'Edit' }), idContext('art-draft'));
    const delMissing = await DELETE(req('http://localhost/api/admin/articles/art-draft', 'DELETE'), idContext('art-draft'));
    expect([postMissing.status, patchMissing.status, delMissing.status]).toEqual([500, 500, 500]);
    [postMissing, patchMissing, delMissing].forEach(expectPrivateNoStore);

    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.from.mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: null, error: { message: 'insert failed' } }),
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockResolvedValue({ data: null, error: { message: 'update failed' } }),
        }),
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockResolvedValue({ data: null, error: { message: 'delete failed' } }),
        }),
      }),
    });

    const postErr = await POST(req('http://localhost/api/admin/articles', 'POST', payload));
    const patchErr = await PATCH(req('http://localhost/api/admin/articles/art-draft', 'PATCH', { title: 'Edit' }), idContext('art-draft'));
    const delErr = await DELETE(req('http://localhost/api/admin/articles/art-draft', 'DELETE'), idContext('art-draft'));
    expect([postErr.status, patchErr.status, delErr.status]).toEqual([500, 500, 500]);
    [postErr, patchErr, delErr].forEach(expectPrivateNoStore);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('maintains draft/published published_at semantics across PATCH transitions', async () => {
    const db = fakeArticlesTable([CLOUD_PUBLISHED]);
    mocks.from.mockReturnValue(db.table);

    const draftRes = await PATCH(
      req('http://localhost/api/admin/articles/art-pub', 'PATCH', {
        status: 'draft',
        published_at: '2026-04-01T00:00:00.000Z',
      }),
      idContext('art-pub'),
    );
    expect(draftRes.status).toBe(200);
    expectPrivateNoStore(draftRes);
    expect(db.updateCalls.at(-1)?.patch).toEqual(
      expect.objectContaining({
        status: 'draft',
        published_at: null,
      }),
    );

    const publishRes = await PATCH(
      req('http://localhost/api/admin/articles/art-pub', 'PATCH', {
        status: 'published',
        published_at: null,
      }),
      idContext('art-pub'),
    );
    expect(publishRes.status).toBe(200);
    expectPrivateNoStore(publishRes);
    expect(db.updateCalls.at(-1)?.patch).toEqual(
      expect.objectContaining({
        status: 'published',
        published_at: expect.any(String),
      }),
    );
  });
});

type Row = Record<string, unknown> & { id: string };
type Filter = { col: string; op: 'eq' | 'is'; val: unknown };

/** Tabel `articles` palsu yang mengevaluasi filter eq/is sehingga guard compare-and-set teruji nyata. */
function fakeArticlesTable(initial: Row[], hooks: { beforeUpdate?: (rows: Row[]) => void } = {}) {
  const rows: Row[] = initial.map((r) => ({ ...r }));
  const updateCalls: { patch: Record<string, unknown>; filters: Filter[] }[] = [];
  const matches = (row: Row, filters: Filter[]) =>
    filters.every((f) => (f.op === 'is' ? row[f.col] == null : row[f.col] === f.val));

  const query = (kind: 'select' | 'update', patch?: Record<string, unknown>) => {
    const filters: Filter[] = [];
    const q = {
      eq: (col: string, val: unknown) => (filters.push({ col, op: 'eq', val }), q),
      is: (col: string, val: unknown) => (filters.push({ col, op: 'is', val }), q),
      maybeSingle: async () => {
        const found = rows.find((row) => matches(row, filters));
        return { data: found ? { ...found } : null, error: null };
      },
      select: async () => {
        if (kind !== 'update') throw new Error('unexpected select chain');
        updateCalls.push({ patch: patch!, filters: [...filters] });
        hooks.beforeUpdate?.(rows);
        const hit = rows.filter((row) => matches(row, filters));
        hit.forEach((row) => Object.assign(row, patch));
        return { data: hit.map((row) => ({ id: row.id })), error: null };
      },
    };
    return q;
  };

  return {
    rows,
    updateCalls,
    table: {
      select: () => query('select'),
      update: (patch: Record<string, unknown>) => query('update', patch),
    },
  };
}

const CLOUD_PUBLISHED: Row = { ...PUBLISHED_ARTICLE, published_at: '2026-04-01T00:00:00+00:00' };
const CLOUD_DRAFT: Row = { ...DRAFT_ARTICLE, published_at: null };

describe('/api/admin/articles published_at semantics, slug rename, and local mode', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'supabase' });
    mocks.configured.mockReturnValue(true);
    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.writeLocal.mockResolvedValue(undefined);
  });

  const patchArticle = (id: string, body: unknown) =>
    PATCH(req(`http://localhost/api/admin/articles/${id}`, 'PATCH', body), idContext(id));

  it('cloud: published -> published with omitted/null/empty published_at keeps the existing date', async () => {
    for (const body of [{ status: 'published' }, { status: 'published', published_at: null }, { status: 'published', published_at: '' }]) {
      const db = fakeArticlesTable([CLOUD_PUBLISHED, CLOUD_DRAFT]);
      mocks.from.mockReturnValue(db.table);
      const res = await patchArticle('art-pub', body);
      expect(res.status).toBe(200);
      expect(db.rows.find((r) => r.id === 'art-pub')?.published_at).toBe('2026-04-01T00:00:00+00:00');
      expect(db.rows.find((r) => r.id === 'art-pub')?.status).toBe('published');
      expect(db.updateCalls[0].patch).not.toHaveProperty('published_at');
    }
  });

  it('cloud: draft -> published without a date stamps now; legacy published without a date stamps now', async () => {
    const before = Date.now();
    const db = fakeArticlesTable([CLOUD_PUBLISHED, CLOUD_DRAFT, { ...CLOUD_PUBLISHED, id: 'legacy', slug: 'legacy', published_at: null }]);
    mocks.from.mockReturnValue(db.table);

    expect((await patchArticle('art-draft', { status: 'published' })).status).toBe(200);
    const promoted = db.rows.find((r) => r.id === 'art-draft')!;
    expect(promoted.status).toBe('published');
    expect(new Date(promoted.published_at as string).getTime()).toBeGreaterThanOrEqual(before);

    expect((await patchArticle('legacy', { status: 'published', published_at: null })).status).toBe(200);
    const legacy = db.rows.find((r) => r.id === 'legacy')!;
    expect(new Date(legacy.published_at as string).getTime()).toBeGreaterThanOrEqual(before);

    // Guard compare-and-set memakai (status, published_at) yang dibaca.
    expect(db.updateCalls[0].filters).toEqual([
      { col: 'id', op: 'eq', val: 'art-draft' },
      { col: 'status', op: 'eq', val: 'draft' },
      { col: 'published_at', op: 'is', val: null },
    ]);
  });

  it('cloud: explicit published_at on a published article is applied; draft forces published_at null even for date-only PATCH', async () => {
    const db = fakeArticlesTable([CLOUD_PUBLISHED, CLOUD_DRAFT]);
    mocks.from.mockReturnValue(db.table);

    expect((await patchArticle('art-pub', { status: 'published', published_at: '2026-05-05T00:00:00.000Z' })).status).toBe(200);
    expect(db.rows.find((r) => r.id === 'art-pub')?.published_at).toBe('2026-05-05T00:00:00.000Z');

    expect((await patchArticle('art-draft', { published_at: '2026-05-05T00:00:00.000Z' })).status).toBe(200);
    expect(db.rows.find((r) => r.id === 'art-draft')?.published_at).toBeNull();
    expect(db.rows.find((r) => r.id === 'art-draft')?.status).toBe('draft');

    expect((await patchArticle('art-pub', { status: 'draft' })).status).toBe(200);
    expect(db.rows.find((r) => r.id === 'art-pub')).toMatchObject({ status: 'draft', published_at: null });
  });

  it('cloud: PATCH of unrelated fields never rewrites status or published_at and needs no pre-read', async () => {
    for (const body of [{ title: 'Judul Lain' }, { slug: 'slug-lain' }, { content: 'Isi lain.' }]) {
      const db = fakeArticlesTable([CLOUD_PUBLISHED]);
      const select = vi.spyOn(db.table, 'select');
      mocks.from.mockReturnValue(db.table);
      expect((await patchArticle('art-pub', body)).status).toBe(200);
      expect(db.updateCalls[0].patch).not.toHaveProperty('status');
      expect(db.updateCalls[0].patch).not.toHaveProperty('published_at');
      expect(select).not.toHaveBeenCalled();
      expect(db.rows[0]).toMatchObject({ status: 'published', published_at: '2026-04-01T00:00:00+00:00' });
    }
  });

  it('cloud: a concurrent published -> draft between read and write is detected and the publish retries on fresh state', async () => {
    let raced = false;
    const db = fakeArticlesTable([CLOUD_PUBLISHED], {
      beforeUpdate: (rows) => {
        if (raced) return;
        raced = true;
        Object.assign(rows[0], { status: 'draft', published_at: null });
      },
    });
    mocks.from.mockReturnValue(db.table);
    const before = Date.now();

    const res = await patchArticle('art-pub', { status: 'published' });
    expect(res.status).toBe(200);
    expect(db.updateCalls).toHaveLength(2);
    expect(db.updateCalls[0].filters).toContainEqual({ col: 'published_at', op: 'eq', val: '2026-04-01T00:00:00+00:00' });
    expect(db.updateCalls[1].filters).toContainEqual({ col: 'status', op: 'eq', val: 'draft' });
    expect(db.rows[0].status).toBe('published');
    expect(new Date(db.rows[0].published_at as string).getTime()).toBeGreaterThanOrEqual(before);
  });

  it('cloud: persistent races fail with 409 and a row deleted mid-race returns 404, both without revalidating', async () => {
    let flip = false;
    const busy = fakeArticlesTable([CLOUD_PUBLISHED], {
      beforeUpdate: (rows) => {
        flip = !flip;
        Object.assign(rows[0], flip ? { status: 'draft', published_at: null } : { status: 'published', published_at: '2026-04-01T00:00:00+00:00' });
      },
    });
    mocks.from.mockReturnValue(busy.table);
    const conflict = await patchArticle('art-pub', { status: 'published' });
    expect(conflict.status).toBe(409);
    expectPrivateNoStore(conflict);

    const gone = fakeArticlesTable([CLOUD_PUBLISHED], { beforeUpdate: (rows) => void rows.splice(0, 1) });
    mocks.from.mockReturnValue(gone.table);
    const missing = await patchArticle('art-pub', { status: 'published' });
    expect(missing.status).toBe(404);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('cloud: only slug unique violations map to the slug message; other 23505 violations do not', async () => {
    const failingUpdate = (error: Record<string, unknown>) => ({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: null, error }) }),
      }),
      insert: vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: null, error }) }),
    });

    mocks.from.mockReturnValue(failingUpdate({
      code: '23505',
      message: 'duplicate key value violates unique constraint "articles_pkey"',
      details: 'Key (id)=(art-draft) already exists.',
      constraint: 'articles_pkey',
    }));
    const pkeyPatch = await patchArticle('art-draft', { title: 'X' });
    expect(pkeyPatch.status).toBe(500);
    expect((await pkeyPatch.json()).error).not.toBe('Slug artikel sudah digunakan.');
    const pkeyPost = await POST(req('http://localhost/api/admin/articles', 'POST', { title: 'Baru', content: 'Isi.' }));
    expect((await pkeyPost.json()).error).not.toBe('Slug artikel sudah digunakan.');

    mocks.from.mockReturnValue(failingUpdate({
      code: '23505',
      message: 'duplicate key value violates unique constraint "articles_slug_key"',
      details: 'Key (slug)=(artikel-terbit) already exists.',
    }));
    const slugPatch = await patchArticle('art-draft', { slug: 'artikel-terbit' });
    expect(slugPatch.status).toBe(409);
    expect(await slugPatch.json()).toEqual({ error: 'Slug artikel sudah digunakan.' });
  });

  it('renames a slug via PATCH in cloud and local mode and revalidates public content', async () => {
    const db = fakeArticlesTable([CLOUD_PUBLISHED]);
    mocks.from.mockReturnValue(db.table);
    const cloudRes = await patchArticle('art-pub', { slug: 'Slug Baru Terbit' });
    expect(cloudRes.status).toBe(200);
    expect(db.rows[0].slug).toBe('slug-baru-terbit');
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');

    mocks.configured.mockReturnValue(false);
    let store: Article[] = [DRAFT_ARTICLE, PUBLISHED_ARTICLE];
    mocks.readLocal.mockImplementation(async () => store.map((a) => ({ ...a })));
    mocks.writeLocal.mockImplementation(async (_n, next: Article[]) => void (store = next));
    const localRes = await patchArticle('art-pub', { slug: 'slug-lokal-baru' });
    expect(localRes.status).toBe(200);
    expect(store.find((a) => a.id === 'art-pub')).toMatchObject({
      slug: 'slug-lokal-baru',
      status: 'published',
      published_at: '2026-04-01T00:00:00.000Z',
    });
    expect(mocks.revalidatePath).toHaveBeenCalledTimes(2);
  });

  it('local: published_at transitions follow the same rules inside the resource lock', async () => {
    mocks.configured.mockReturnValue(false);
    const legacy: Article = { ...PUBLISHED_ARTICLE, id: 'legacy', slug: 'legacy' };
    delete legacy.published_at;
    let store: Article[] = [DRAFT_ARTICLE, PUBLISHED_ARTICLE, legacy];
    mocks.readLocal.mockImplementation(async () => store.map((a) => ({ ...a })));
    mocks.writeLocal.mockImplementation(async (_n, next: Article[]) => void (store = next));
    const before = Date.now();

    await patchArticle('art-pub', { status: 'published', published_at: '' });
    expect(store.find((a) => a.id === 'art-pub')?.published_at).toBe('2026-04-01T00:00:00.000Z');

    await patchArticle('art-draft', { published_at: '2026-06-01T00:00:00.000Z' });
    expect(store.find((a) => a.id === 'art-draft')?.published_at).toBeUndefined();

    await patchArticle('art-draft', { status: 'published' });
    expect(new Date(store.find((a) => a.id === 'art-draft')!.published_at!).getTime()).toBeGreaterThanOrEqual(before);

    await patchArticle('legacy', { status: 'published' });
    expect(new Date(store.find((a) => a.id === 'legacy')!.published_at!).getTime()).toBeGreaterThanOrEqual(before);

    await patchArticle('art-pub', { status: 'draft' });
    expect(store.find((a) => a.id === 'art-pub')?.status).toBe('draft');
    expect(store.find((a) => a.id === 'art-pub')).not.toHaveProperty('published_at');

    // Race lokal: draft lalu publish paralel tetap konsisten (status & tanggal sejalan).
    const [toDraft, toPub] = await Promise.all([
      patchArticle('art-draft', { status: 'draft' }),
      patchArticle('art-draft', { status: 'published' }),
    ]);
    expect([toDraft.status, toPub.status]).toEqual([200, 200]);
    const final = store.find((a) => a.id === 'art-draft')!;
    expect(final.status).toBe('published');
    expect(final.published_at).toEqual(expect.any(String));
  });

  it('local: POST generates a server ID and GET lists drafts for the admin', async () => {
    mocks.configured.mockReturnValue(false);
    let store: Article[] = [PUBLISHED_ARTICLE];
    mocks.readLocal.mockImplementation(async () => store.map((a) => ({ ...a })));
    mocks.writeLocal.mockImplementation(async (_n, next: Article[]) => void (store = next));

    const created = await POST(req('http://localhost/api/admin/articles', 'POST', {
      id: 'client-id',
      title: 'Draft Lokal Baru',
      content: 'Isi draft lokal.',
      status: 'draft',
    }));
    expect(created.status).toBe(201);
    const body = await created.json();
    expect(body.id).toMatch(/^article-/);
    expect(body.id).not.toBe('client-id');
    expect(body.slug).toBe('draft-lokal-baru');

    const list = await GET();
    expect(list.status).toBe(200);
    expectPrivateNoStore(list);
    const items: Article[] = await list.json();
    expect(items.find((a) => a.id === body.id)).toMatchObject({ status: 'draft', title: 'Draft Lokal Baru' });
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it('cloud: metadata edits keep a microsecond-precision published_at byte-identical', async () => {
    const precise = '2026-04-01T08:30:00.123456+00:00';
    const db = fakeArticlesTable([{ ...CLOUD_PUBLISHED, published_at: precise }]);
    mocks.from.mockReturnValue(db.table);

    expect((await patchArticle('art-pub', { title: 'Judul Metadata' })).status).toBe(200);
    expect((await patchArticle('art-pub', { status: 'published', seo_title: 'SEO Baru' })).status).toBe(200);
    expect(db.rows[0].published_at).toBe(precise);
    expect(db.updateCalls.every((call) => !('published_at' in call.patch))).toBe(true);
    // Guard CAS memakai string tanggal persis seperti yang dibaca.
    expect(db.updateCalls[1].filters).toContainEqual({ col: 'published_at', op: 'eq', val: precise });
  });

  it('cloud: a title edit from a stale tab after unpublish keeps the article draft', async () => {
    const db = fakeArticlesTable([{ ...CLOUD_PUBLISHED, status: 'draft', published_at: null }]);
    mocks.from.mockReturnValue(db.table);
    expect((await patchArticle('art-pub', { title: 'Judul Tab Lama' })).status).toBe(200);
    expect(db.rows[0]).toMatchObject({ title: 'Judul Tab Lama', status: 'draft', published_at: null });
  });
});
