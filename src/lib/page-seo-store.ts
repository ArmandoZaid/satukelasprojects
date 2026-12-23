import 'server-only';

import type { PageSeoMap } from '@/types';
import { readLocalContentStrict } from './local-content-store';
import { INITIAL_PAGE_SEO, isRecord, parsePageSeoMap } from './page-seo';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';

/** Nilai `page_seo` tersimpan. Belum pernah diisi = default; bentuk rusak melempar error. */
export function parseStoredPageSeo(value: unknown): PageSeoMap {
  if (value === undefined) return INITIAL_PAGE_SEO;
  if (!isRecord(value)) throw new Error('Data page_seo tersimpan tidak valid.');
  return parsePageSeoMap(value);
}

/**
 * Pembacaan fail-closed untuk keputusan IndexNow: status yang tidak bisa
 * dibuktikan melempar error, tidak jatuh ke default "boleh diindeks".
 */
export async function readPageSeoStrict(): Promise<PageSeoMap> {
  if (!isServerSupabaseConfigured()) return parseStoredPageSeo(await readLocalContentStrict('page_seo'));
  const supabase = createAdminServiceClient();
  if (!supabase) throw new Error('Penyimpanan cloud tidak tersedia.');
  const { data, error } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
  if (error) throw new Error('Status page_seo gagal dibaca.');
  return parseStoredPageSeo(data?.content?.page_seo);
}
