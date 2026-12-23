// Modul kecil tanpa `server-only` agar bisa dipakai `src/proxy.ts`
// (Next.js 16: Proxy selalu berjalan di runtime Node.js, jadi `node:crypto` tersedia).
import { createHash, timingSafeEqual } from 'node:crypto';

// Key IndexNow disajikan di root sebagai `/{key}.txt` (pola dokumentasi IndexNow),
// sehingga path verifikasi tidak bisa ditebak tanpa mengetahui key-nya.

const INDEXNOW_KEY_PATTERN = /^[A-Za-z0-9-]{8,128}$/;

const KEY_FILE_HEADERS = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
} as const;

/**
 * Mengembalikan `INDEXNOW_KEY` yang sudah divalidasi (8-128 karakter `[A-Za-z0-9-]`),
 * atau `null` bila tidak disetel, kosong, atau format tidak valid.
 * Nilai key tidak pernah dicetak ke log.
 */
export function getIndexNowKey(rawKey: string | undefined = process.env.INDEXNOW_KEY): string | null {
  if (typeof rawKey !== 'string') return null;
  const trimmed = rawKey.trim();
  if (!trimmed || !INDEXNOW_KEY_PATTERN.test(trimmed)) return null;
  return trimmed;
}

/**
 * Perbandingan waktu konstan: kedua sisi di-hash SHA-256 (ukuran tetap 32 byte)
 * lalu dibandingkan dengan `timingSafeEqual`. Yang dijamin hanya perbandingan
 * digest ini berwaktu konstan (tidak bergantung pada panjang/prefiks yang cocok);
 * waktu respons keseluruhan tetap bisa berbeda antara hit dan miss.
 */
function constantTimeEqual(candidate: string, expected: string): boolean {
  const a = createHash('sha256').update(candidate, 'utf8').digest();
  const b = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(a, b);
}

export function getIndexNowKeyPath(key: string): string {
  return `/${key}.txt`;
}

/**
 * Respons file key bila `pathname` persis `/{key aktif}.txt`; selain itu `null`
 * (permintaan diteruskan ke routing biasa: file statis, robots.txt, atau 404).
 */
export function resolveIndexNowKeyFile(
  pathname: string,
  rawKey: string | undefined = process.env.INDEXNOW_KEY,
): Response | null {
  const key = getIndexNowKey(rawKey);
  if (!key || !constantTimeEqual(pathname, getIndexNowKeyPath(key))) return null;
  return new Response(key, { status: 200, headers: KEY_FILE_HEADERS });
}
