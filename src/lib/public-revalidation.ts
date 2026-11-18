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
