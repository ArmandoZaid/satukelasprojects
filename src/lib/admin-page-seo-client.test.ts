import { afterEach, expect, it, vi } from 'vitest';
import { getAdminPageSeo, saveAdminPageSeo } from './admin-page-seo-client';
import { INITIAL_PAGE_SEO } from './page-seo';

// Di browser R2_PUBLIC_BASE_URL tidak ada, jadi domain R2 tidak dikenali klien.
const stored = { ...INITIAL_PAGE_SEO, about: { ...INITIAL_PAGE_SEO.about, seo_image: 'https://cdn.contoh.test/media/og.webp' } };

afterEach(() => vi.unstubAllGlobals());

it('keeps server-validated R2 images on load and save, and passes the revalidation warning through', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(Response.json(stored))
    .mockResolvedValueOnce(Response.json({ ok: true, data: stored, revalidationFailed: true, warning: 'Cache gagal.' })));
  expect(await getAdminPageSeo()).toEqual(stored);
  expect(await saveAdminPageSeo(stored)).toEqual({ data: stored, warning: 'Cache gagal.' });
});

it('surfaces server errors', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => Response.json({ error: 'Sesi admin tidak valid.' }, { status: 401 })));
  await expect(getAdminPageSeo()).rejects.toThrow('Sesi admin tidak valid.');
  await expect(saveAdminPageSeo(stored)).rejects.toThrow('Sesi admin tidak valid.');
});
