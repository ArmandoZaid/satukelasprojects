import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createYearbook, getYearbookById, getYearbooks, updateYearbook } from './yearbook-management';
import { writeLocalContent } from './local-content-store';
import { createAdminServiceClient } from './supabase/server';
import type { YearbookPdf } from './yearbook-pdf-shared';

vi.mock('./supabase/server', async (load) => ({ ...await load<typeof import('./supabase/server')>(), createAdminServiceClient: vi.fn() }));
const pdf: YearbookPdf = { url: '/api/yearbooks/yb-pdf/pdf/00000000-0000-4000-8000-000000000000.pdf', filename: '00000000-0000-4000-8000-000000000000.pdf', originalName: 'Kenangan 2026.pdf', pageCount: 1, size: 100 };
const input = { id: 'yb-pdf', schoolId: 'school-cakrawala', title: 'Kenangan', cohort: '2026', year: 2026, pages: [], pdf, isPublished: true };
let directory: string;
beforeEach(async () => {
  vi.clearAllMocks();
  directory = await mkdtemp(join(tmpdir(), 'satukelas-pdf-management-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ''); vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', ''); vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
  await writeLocalContent('yearbooks', []);
});
afterEach(async () => { vi.unstubAllEnvs(); await rm(directory, { recursive: true, force: true }); });

describe('yearbook PDF persistence', () => {
  it('creates published PDF-only books, roundtrips the descriptor, and preserves it on updates', async () => {
    const book = await createYearbook(input);
    expect(book.pdf).toEqual(pdf);
    expect((await getYearbookById(book.id))?.pdf).toEqual(pdf);
    expect((await updateYearbook(book.id, { title: 'Revisi' }))?.pdf).toEqual(pdf);
  });
  it('keeps ordinary published page validation strict without a PDF', async () => {
    await expect(createYearbook({ ...input, pdf: undefined })).rejects.toThrow();
  });
  it('rejects cross-book and additional descriptor properties on create and update', async () => {
    for (const bad of [{ ...pdf, url: pdf.url.replace('yb-pdf', 'other') }, { ...pdf, extra: true }]) {
      await expect(createYearbook({ ...input, pdf: bad })).rejects.toThrow();
    }
    await createYearbook(input);
    await expect(updateYearbook(input.id, { pdf: { ...pdf, url: 'https://evil.test/book.pdf' } })).rejects.toThrow();
    expect((await getYearbookById(input.id))?.pdf).toEqual(pdf);
  });
  it('maps the PDF JSONB value in cloud reads, inserts, and updates', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    let rows: Record<string, unknown>[] = [];
    const order = vi.fn(async () => ({ data: rows, error: null }));
    const insert = vi.fn((value) => { rows = [value]; return { select: async () => ({ data: [{ id: value.id }], error: null }) }; });
    const update = vi.fn((value) => ({ eq: (_key: string, id: string) => { rows = rows.map((row) => row.id === id ? { ...row, ...value } : row); return { select: async () => ({ data: [{ id }], error: null }) }; } }));
    vi.mocked(createAdminServiceClient).mockReturnValue({ from: () => ({ select: () => ({ order }), insert, update }) } as unknown as ReturnType<typeof createAdminServiceClient>);
    expect((await createYearbook(input)).pdf).toEqual(pdf);
    expect(insert.mock.calls[0][0].pdf).toEqual(pdf);
    expect((await getYearbooks())[0].pdf).toEqual(pdf);
    await updateYearbook(input.id, { isPublished: false });
    expect(update.mock.calls[0][0].pdf).toEqual(pdf);
  });
});
