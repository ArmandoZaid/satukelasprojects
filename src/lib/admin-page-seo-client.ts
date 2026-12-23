'use client';

import type { PageSeoMap } from '@/types';

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === 'string' && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Gunakan pesan fallback bila respons bukan JSON.
  }
  return fallback;
}

// Respons server sudah tervalidasi dan sengaja tidak disanitasi ulang di sini:
// browser tidak mengenal `R2_PUBLIC_BASE_URL`, sehingga gambar OG dari R2 akan
// terhapus dan ikut hilang pada simpan berikutnya.
export async function getAdminPageSeo(): Promise<PageSeoMap> {
  const response = await fetch('/api/admin/content/page_seo', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Gagal memuat konfigurasi SEO halaman.'));
  }
  return (await response.json()) as PageSeoMap;
}

export async function saveAdminPageSeo(payload: PageSeoMap): Promise<{ data: PageSeoMap; warning?: string }> {
  const response = await fetch('/api/admin/content/page_seo', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Gagal menyimpan konfigurasi SEO halaman.'));
  }
  const { data, warning } = (await response.json()) as { data: PageSeoMap; warning?: string };
  return { data, warning };
}
