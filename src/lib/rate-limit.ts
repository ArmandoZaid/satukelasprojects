/**
 * Rate limiter in-memory berbasis fixed window, dipakai untuk membatasi percobaan login gagal.
 *
 * Catatan: state disimpan per proses Node. Deploy produksi saat ini berjalan sebagai satu
 * container (Dokploy), jadi batas ini berlaku efektif. Bila nanti di-scale ke beberapa
 * instance, ganti penyimpanan dengan store bersama (mis. Redis/Upstash).
 */

import { headers } from 'next/headers';

export type RateLimitStatus = {
  /** true bila kunci masih boleh mencoba. */
  allowed: boolean;
  /** Sisa percobaan pada window aktif. */
  remaining: number;
  /** Milidetik sampai window di-reset (0 bila tidak ada catatan). */
  retryAfterMs: number;
};

export type FixedWindowLimiterOptions = {
  /** Jumlah kejadian maksimum per window. */
  limit: number;
  /** Panjang window dalam milidetik. */
  windowMs: number;
  /** Sumber waktu, dapat diganti di test. */
  now?: () => number;
  /** Batas jumlah kunci yang disimpan sebelum entri kedaluwarsa dibersihkan. */
  maxKeys?: number;
};

type WindowEntry = { count: number; resetAt: number };

export type FixedWindowLimiter = {
  /** Membaca status tanpa mencatat kejadian baru. */
  check(key: string): RateLimitStatus;
  /** Mencatat satu kejadian (mis. login gagal) dan mengembalikan status terbaru. */
  hit(key: string): RateLimitStatus;
  /** Menghapus catatan satu kunci (mis. setelah login berhasil). */
  reset(key: string): void;
  /** Menghapus semua catatan (untuk test). */
  clear(): void;
  /** Jumlah kunci yang sedang disimpan (untuk test/diagnostik). */
  size(): number;
};

export function createFixedWindowLimiter(options: FixedWindowLimiterOptions): FixedWindowLimiter {
  const { limit, windowMs } = options;
  const now = options.now ?? Date.now;
  const maxKeys = options.maxKeys ?? 10_000;
  const entries = new Map<string, WindowEntry>();

  if (!Number.isInteger(limit) || limit < 1) throw new Error('limit harus bilangan bulat >= 1');
  if (!Number.isFinite(windowMs) || windowMs <= 0) throw new Error('windowMs harus > 0');

  function activeEntry(key: string, at: number): WindowEntry | undefined {
    const entry = entries.get(key);
    if (entry && entry.resetAt <= at) {
      entries.delete(key);
      return undefined;
    }
    return entry;
  }

  function toStatus(entry: WindowEntry | undefined, at: number): RateLimitStatus {
    if (!entry) return { allowed: true, remaining: limit, retryAfterMs: 0 };
    return {
      allowed: entry.count < limit,
      remaining: Math.max(0, limit - entry.count),
      retryAfterMs: Math.max(0, entry.resetAt - at),
    };
  }

  function prune(at: number) {
    for (const [key, entry] of entries) {
      if (entry.resetAt <= at) entries.delete(key);
    }
    // Bila masih penuh (serangan dengan banyak kunci), buang entri tertua agar memori tetap terbatas.
    while (entries.size >= maxKeys) {
      const oldest = entries.keys().next().value;
      if (oldest === undefined) break;
      entries.delete(oldest);
    }
  }

  return {
    check(key) {
      const at = now();
      return toStatus(activeEntry(key, at), at);
    },
    hit(key) {
      const at = now();
      let entry = activeEntry(key, at);
      if (!entry) {
        if (entries.size >= maxKeys) prune(at);
        entry = { count: 0, resetAt: at + windowMs };
        entries.set(key, entry);
      }
      entry.count += 1;
      return toStatus(entry, at);
    },
    reset(key) {
      entries.delete(key);
    },
    clear() {
      entries.clear();
    },
    size() {
      return entries.size;
    },
  };
}

type HeaderReader = { get(name: string): string | null };

/**
 * Mengambil IP klien dari header proxy.
 *
 * Produksi berada di belakang Traefik yang (secara default) membuang `X-Forwarded-For` dari
 * sumber tak tepercaya lalu menambahkan IP peer. Karena itu dipakai entri paling kanan:
 * nilai itu ditulis oleh proxy terdekat dan tidak bisa dipalsukan klien dengan menambahkan
 * entri di depan. Mengembalikan `'unknown'` bila header tidak ada.
 */
export function getClientIpFromHeaders(headerList: HeaderReader | null | undefined): string {
  if (!headerList) return 'unknown';
  const forwarded = headerList.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((part) => part.trim()).filter(Boolean);
    const last = parts.at(-1);
    if (last) return last.slice(0, 64);
  }
  const realIp = headerList.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 64);
  return 'unknown';
}

export const LOGIN_MAX_FAILED_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;

const loginLimiter = createFixedWindowLimiter({
  limit: LOGIN_MAX_FAILED_ATTEMPTS,
  windowMs: LOGIN_WINDOW_MS,
});

export type LoginScope = 'admin' | 'member';

export function getLoginRateLimitKey(scope: LoginScope, ip: string, email: string): string {
  return `${scope}:${ip}:${email.trim().toLowerCase()}`;
}

/** Status percobaan login untuk kunci tertentu tanpa menambah hitungan. */
export function checkLoginAttempt(key: string): RateLimitStatus {
  return loginLimiter.check(key);
}

/** Catat satu percobaan login gagal. */
export function recordFailedLogin(key: string): RateLimitStatus {
  return loginLimiter.hit(key);
}

/** Hapus catatan gagal setelah login berhasil. */
export function clearFailedLogins(key: string): void {
  loginLimiter.reset(key);
}

/** Reset seluruh state rate limit login. Hanya untuk test. */
export function resetLoginRateLimits(): void {
  loginLimiter.clear();
}

export function formatLoginRateLimitMessage(retryAfterMs: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterMs / 60_000));
  return `Terlalu banyak percobaan masuk yang gagal. Demi keamanan akun, silakan coba lagi dalam ${minutes} menit.`;
}

/**
 * Membaca IP klien dari request aktif lewat `headers()` Next.js (async di Next 15+).
 * Aman dipanggil di luar konteks request: mengembalikan `'unknown'`.
 */
export async function getRequestClientIp(): Promise<string> {
  try {
    return getClientIpFromHeaders(await headers());
  } catch {
    return 'unknown';
  }
}
