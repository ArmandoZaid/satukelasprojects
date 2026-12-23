import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { INITIAL_PAGE_SEO } from '@/lib/page-seo';

const mocks = vi.hoisted(() => ({ tasks: [] as Array<() => Promise<unknown>> }));
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (task: () => Promise<unknown>) => { mocks.tasks.push(task); },
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: async () => ({ email: 'admin@example.test', provider: 'local' }) }));
vi.mock('@/lib/supabase/server', () => ({ isServerSupabaseConfigured: () => false, createAdminServiceClient: () => null }));

import { resetIndexNowDedupeCache } from '@/lib/indexnow';
import { PUT } from './route';

// Penyimpanan lokal sungguhan (tanpa mock) di folder sementara.
let dir: string;
const fetchMock = vi.fn();

async function save(resource: string, body: unknown) {
  const response = await PUT(
    new NextRequest(`http://localhost/api/admin/content/${resource}`, { method: 'PUT', body: JSON.stringify(body) }),
    { params: Promise.resolve({ resource }) },
  );
  while (mocks.tasks.length) await mocks.tasks.shift()!();
  return response.status;
}

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'page-seo-'));
  mocks.tasks.length = 0;
  resetIndexNowDedupeCache();
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', dir);
  vi.stubEnv('INDEXNOW_KEY', 'deadbeef1234567890abcdef12345678');
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://yearbooksurabaya.com');
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  await rm(dir, { recursive: true, force: true });
});

const changed = { ...INITIAL_PAGE_SEO, about: { seo_title: 'Tentang Baru' } };

it.each(['{ "about": { "seo_title": ', '', 'null', '[]', '"teks"'])('a corrupt page_seo.json (%j) cancels the notification but not the save', async (content) => {
  await writeFile(join(dir, 'page_seo.json'), content, 'utf8');
  expect(await save('portfolio_categories', [{ id: 'a', label: 'A' }])).toBe(200);
  expect(await save('page_seo', changed)).toBe(200);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(JSON.parse(await readFile(join(dir, 'page_seo.json'), 'utf8')).about.seo_title).toBe('Tentang Baru');
});

it('a missing file counts as defaults, so the first save is notified', async () => {
  expect(await save('page_seo', changed)).toBe(200);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(JSON.parse(String(fetchMock.mock.calls[0][1].body)).urlList).toEqual(['https://yearbooksurabaya.com/about']);
});
