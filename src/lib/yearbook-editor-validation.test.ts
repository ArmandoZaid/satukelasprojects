import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createYearbook, getYearbookById, updateYearbook } from './yearbook-management';
import type { YearbookPage } from '@/features/yearbooks/yearbook-data';

vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: () => false,
  createAdminServiceClient: vi.fn(),
}));

let directory: string;
beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'satukelas-editor-validation-'));
  vi.stubEnv('SATUKELAS_LOCAL_DATA_DIR', directory);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true, force: true });
});

const draft = {
  id: 'yb-editor-test', schoolId: 'school-cakrawala', title: 'Buku Editor',
  cohort: '2026', year: 2026,
};
const covers: YearbookPage[] = [
  { number: 0, kind: 'front-cover', layout: 'cover', kicker: '2026', title: 'Depan' },
  { number: 1, kind: 'back-cover', layout: 'cover', kicker: 'Penutup', title: 'Belakang' },
];

describe('server-side yearbook editor validation', () => {
  it('rejects publishing a blank book without persisting it', async () => {
    await expect(createYearbook({ ...draft, isPublished: true })).rejects.toThrow(/halaman|cover/i);
    expect(await getYearbookById(draft.id)).toBeNull();
  });

  it('only accepts private image references belonging to the same book', async () => {
    await createYearbook(draft);
    const src = `/api/yearbooks/${draft.id}/assets/12345678-1234-4234-9234-123456789abc.png`;
    const photo = { src, alt: 'Siswa berpose bersama', caption: 'Kenangan kelas' };
    const pages = [{ ...covers[0], photos: [photo] }, covers[1]];
    await expect(updateYearbook(draft.id, { pages, coverImage: src })).resolves.toMatchObject({ pages, coverImage: src });
    const before = await getYearbookById(draft.id);
    const invalidPhotos = [
      { ...photo, src: 'https://tracker.test/photo.png' },
      { ...photo, src: src.replace(draft.id, 'another-book') },
      { ...photo, src: src + '?download=true' },
      { ...photo, src: '/api/yearbooks/yb-editor-test/assets/../../private.png' },
      { ...photo, alt: '' },
      { ...photo, caption: 10 },
    ];
    for (const invalidPhoto of invalidPhotos) {
      await expect(updateYearbook(draft.id, { pages: [{ ...covers[0], photos: [invalidPhoto] }, covers[1]] as YearbookPage[] })).rejects.toThrow();
      expect(await getYearbookById(draft.id)).toEqual(before);
    }
    await expect(updateYearbook(draft.id, { coverImage: 'https://public.test/cover.jpg' })).rejects.toThrow();
    await expect(updateYearbook(draft.id, { pages: [{ ...covers[0], photos: Array(13).fill(photo) }, covers[1]] })).rejects.toThrow();
    await expect(updateYearbook(draft.id, { coverImage: '' })).resolves.toMatchObject({ coverImage: '' });
  });

  it('persists editable cover-to-cover content and rejects malformed updates atomically', async () => {
    await createYearbook({ ...draft, pages: covers, isPublished: true });
    const before = await getYearbookById(draft.id);
    const invalidPages = [
      [{ ...covers[0], number: 5 }, covers[1]],
      [{ ...covers[0], kind: 'unknown' }, covers[1]],
      [{ ...covers[0], layout: 'unknown' }, covers[1]],
      [{ ...covers[0], title: '' }, covers[1]],
      [{ ...covers[0], items: [12] }, covers[1]],
      [{ ...covers[0], accent: 'url(https://tracker.test)' }, covers[1]],
      [covers[1], covers[0]],
      Array.from({ length: 301 }, (_, number) => ({ ...covers[0], number })),
    ];
    for (const pages of invalidPages) {
      await expect(updateYearbook(draft.id, { pages: pages as YearbookPage[] })).rejects.toThrow();
      expect(await getYearbookById(draft.id)).toEqual(before);
    }
    const updated = await updateYearbook(draft.id, {
      pages: [covers[0], { number: 1, kind: 'message', layout: 'quote', kicker: '', title: 'Pesan', body: 'Narasi', quote: 'Tetap berkarya', items: ['Satu', 'Dua'] }, { ...covers[1], number: 2 }],
    });
    expect(updated?.pages[1]).toMatchObject({ body: 'Narasi', quote: 'Tetap berkarya', items: ['Satu', 'Dua'] });
    expect((await getYearbookById(draft.id))?.pages).toEqual(updated?.pages);
  });
});
