import 'server-only';
import { getClientIpFromHeaders } from './rate-limit';

/**
 * Rate limit in-memory khusus endpoint lead publik (`POST /api/leads`).
 *
 * Sengaja sederhana: satu proses Node menyimpan jejak waktu permintaan per IP.
 * Cukup untuk satu container (deploy Dokploy saat ini). Bila aplikasi diskalakan
 * ke beberapa instance, batas ini berlaku per instance.
 */

export type LeadRateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export type LeadRateLimiter = {
  check(key: string): LeadRateLimitResult;
  reset(): void;
};

export const LEAD_RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 } as const;

const MAX_TRACKED_KEYS = 10_000;

export function createLeadRateLimiter(options: {
  limit: number;
  windowMs: number;
  now?: () => number;
}): LeadRateLimiter {
  const { limit, windowMs } = options;
  const now = options.now ?? Date.now;
  const hits = new Map<string, number[]>();

  function prune(currentTime: number) {
    for (const [key, timestamps] of hits) {
      const recent = timestamps.filter((time) => currentTime - time < windowMs);
      if (recent.length === 0) hits.delete(key);
      else hits.set(key, recent);
    }
  }

  return {
    check(key) {
      const currentTime = now();
      if (hits.size >= MAX_TRACKED_KEYS) prune(currentTime);

      const recent = (hits.get(key) ?? []).filter((time) => currentTime - time < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        const retryAfterMs = windowMs - (currentTime - recent[0]);
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
      }

      recent.push(currentTime);
      hits.set(key, recent);
      return { allowed: true };
    },
    reset() {
      hits.clear();
    },
  };
}

export const leadRateLimiter = createLeadRateLimiter(LEAD_RATE_LIMIT);

/**
 * IP klien dari header proxy. Memakai helper bersama login (entri `x-forwarded-for`
 * paling kanan, ditulis Traefik) agar klien tidak bisa melewati batas dengan memalsukan
 * entri pertama.
 */
export function getLeadClientIp(headers: Headers): string {
  return getClientIpFromHeaders(headers);
}
