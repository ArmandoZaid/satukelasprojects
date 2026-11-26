'use client';

import type { ServiceItem } from '@/types';

export interface AdminServicesResponse {
  services: ServiceItem[];
  defaults: {
    starting_price: number;
  };
}

/**
 * Mengambil daftar layanan lengkap beserta nilai default form admin dari server
 * agar konstanta harga awal tidak ikut ter-bundle ke chunk publik.
 */
export async function getAdminServicesWithDefaults(): Promise<AdminServicesResponse> {
  const response = await fetch('/api/admin/services?include=defaults', { cache: 'no-store' });
  if (!response.ok) {
    let message = 'Gagal mengambil data layanan.';
    try {
      const body = await response.json() as { error?: unknown };
      if (typeof body.error === 'string' && body.error) {
        message = body.error;
      }
    } catch {
      // Gunakan pesan fallback jika respons bukan JSON.
    }
    throw new Error(message);
  }
  const data: unknown = await response.json();
  if (
    !data ||
    typeof data !== 'object' ||
    !Array.isArray((data as { services?: unknown }).services) ||
    typeof (data as { defaults?: { starting_price?: unknown } }).defaults?.starting_price !== 'number'
  ) {
    throw new Error('Respons data layanan tidak valid.');
  }
  return data as AdminServicesResponse;
}
