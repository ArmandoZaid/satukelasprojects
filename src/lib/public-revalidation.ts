import { revalidatePath } from 'next/cache';

/**
 * Tandai seluruh halaman publik (root layout ke bawah) untuk dirender ulang
 * pada kunjungan berikutnya. Dipanggil setelah admin menyimpan konten CMS
 * supaya perubahan tidak menunggu revalidasi berkala (300 detik).
 */
export function revalidatePublicContent(): boolean {
  try {
    revalidatePath('/', 'layout');
    return true;
  } catch (error) {
    // Di luar runtime Next (mis. unit test) store revalidasi tidak tersedia.
    console.warn('Revalidasi halaman publik dilewati', error);
    return false;
  }
}

/** Bungkus route handler mutasi: revalidasi halaman publik bila respons sukses. */
export function revalidateOnSuccess<Args extends unknown[], R extends Response>(
  handler: (...args: Args) => Promise<R>,
): (...args: Args) => Promise<R> {
  return async (...args: Args) => {
    const response = await handler(...args);
    if (response.ok) revalidatePublicContent();
    return response;
  };
}

export const REVALIDATION_FAILED_WARNING =
  'Perubahan sudah tersimpan di database, tetapi invalidasi cache halaman publik gagal. ' +
  'Halaman publik (beranda, /portfolio, detail, sitemap) mungkin masih menampilkan versi lama ' +
  'sampai render ulang berhasil. Simpan ulang atau minta developer memeriksa log server.';

export type RevalidationReport =
  | { revalidated: true }
  | { revalidated: false; revalidationFailed: true; warning: string };

export function revalidationReport(revalidated: boolean): RevalidationReport {
  return revalidated
    ? { revalidated: true }
    : { revalidated: false, revalidationFailed: true, warning: REVALIDATION_FAILED_WARNING };
}

/**
 * Seperti `revalidateOnSuccess`, tetapi jujur: respons sukses (DB sudah commit)
 * diberi `revalidated` dan, bila invalidasi gagal, `revalidationFailed` + `warning`.
 * Status tetap sukses karena data sudah tersimpan; kegagalan render ulang tidak
 * disembunyikan dan tidak diasumsikan tertutup oleh interval ISR.
 */
export function revalidateAfterMutation<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    const response = await handler(...args);
    if (!response.ok) return response;
    const report = revalidationReport(revalidatePublicContent());
    let body: unknown = null;
    try {
      body = await response.clone().json();
    } catch {
      body = null;
    }
    const base = body && typeof body === 'object' && !Array.isArray(body) ? body : { ok: true };
    const headers = new Headers();
    const cacheControl = response.headers.get('Cache-Control');
    if (cacheControl) headers.set('Cache-Control', cacheControl);
    return Response.json({ ...base, ...report }, { status: response.status, headers });
  };
}

export const PRIVATE_NO_STORE = 'private, no-store';

/**
 * Semua respons (sukses, error, maupun exception tak terduga) diberi
 * `Cache-Control: private, no-store` agar data admin tidak disimpan cache
 * bersama/CDN atau browser.
 */
export function withPrivateNoStore<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    let response: Response;
    try {
      response = await handler(...args);
    } catch (error) {
      console.error('Admin route gagal', error);
      response = Response.json({ error: 'Terjadi kesalahan server.' }, { status: 500 });
    }
    response.headers.set('Cache-Control', PRIVATE_NO_STORE);
    return response;
  };
}
