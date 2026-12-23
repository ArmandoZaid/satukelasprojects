import 'server-only';

import type { SiteSettings } from '@/types';
import {
  isRecord,
  normalizeOptionalText,
  validateSafeUrl,
} from './admin-url-validation';
import { INITIAL_SETTINGS } from './data/mock-data';
import { hasDeepEqualJson, shouldInspectBeforeForIndexNow } from './indexnow';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { withLocalResourceLock } from './local-resource-lock';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';

export class SettingsAdminError extends Error {
  constructor(message: string, readonly status: 400 | 404 = 400) {
    super(message);
    this.name = 'SettingsAdminError';
  }
}

const CLOUD_NOT_CONFIGURED = 'Penyimpanan pengaturan belum dikonfigurasi dengan aman.';

const SETTINGS_KEYS = [
  'site_name',
  'tagline',
  'description',
  'whatsapp_number',
  'whatsapp_display',
  'instagram_handle',
  'instagram_url',
  'tiktok_handle',
  'tiktok_url',
  'threads_handle',
  'threads_url',
  'email',
  'address',
  'city',
  'hero_headline',
  'hero_subheadline',
  'ar_feature_active',
  'logo_url',
  'logo_alt',
  'logo_height',
  'logo_variant',
  'favicon_url',
  'seo_title',
  'seo_description',
  'seo_keywords',
  'seo_canonical_url',
  'seo_image',
  'seo_no_index',
] as const satisfies readonly (keyof SiteSettings)[];

const TEXT_FIELDS = [
  ['tagline', 'Tagline'],
  ['description', 'Deskripsi website'],
  ['whatsapp_display', 'Tampilan nomor WhatsApp'],
  ['instagram_handle', 'Handle Instagram'],
  ['tiktok_handle', 'Handle TikTok'],
  ['threads_handle', 'Handle Threads'],
  ['address', 'Alamat'],
  ['city', 'Kota'],
  ['hero_headline', 'Headline beranda'],
  ['hero_subheadline', 'Sub-headline beranda'],
  ['logo_alt', 'Alt text logo'],
  ['seo_title', 'SEO title'],
  ['seo_description', 'SEO description'],
  ['seo_keywords', 'SEO keywords'],
] as const;

const SOCIAL_URL_FIELDS = [
  ['instagram_url', 'Instagram URL'],
  ['tiktok_url', 'TikTok URL'],
  ['threads_url', 'Threads URL'],
] as const;

const ASSET_OR_SEO_URL_FIELDS = [
  ['logo_url', 'URL logo'],
  ['favicon_url', 'URL favicon'],
  ['seo_canonical_url', 'SEO canonical URL'],
  ['seo_image', 'SEO image'],
] as const;

const createSettingsError = (message: string) => new SettingsAdminError(message);

function requireCloudClient() {
  const client = createAdminServiceClient();
  if (!client) throw new Error(CLOUD_NOT_CONFIGURED);
  return client;
}

function stripNullishSettings(raw: unknown): Partial<SiteSettings> {
  if (!isRecord(raw)) return {};
  const result: Partial<SiteSettings> = {};
  for (const key of SETTINGS_KEYS) {
    const value = raw[key];
    if (value !== undefined && value !== null) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  return result;
}

function returnedSettingsRow(rows: unknown): Record<string, unknown> | null {
  if (!Array.isArray(rows) || rows.length !== 1) return null;
  const [row] = rows;
  return isRecord(row) && row.id === 'default' ? row : null;
}

export function normalizeSettingsUpdates(input: unknown): Partial<SiteSettings> {
  if (!isRecord(input)) {
    throw new SettingsAdminError('Payload harus berupa objek JSON.');
  }

  const updates: Partial<SiteSettings> = {};

  if (input.site_name !== undefined) {
    if (typeof input.site_name !== 'string' || !input.site_name.trim()) {
      throw new SettingsAdminError('Nama situs wajib diisi.');
    }
    updates.site_name = input.site_name.trim();
  }

  if (input.whatsapp_number !== undefined) {
    if (typeof input.whatsapp_number !== 'string' || !input.whatsapp_number.trim()) {
      throw new SettingsAdminError('Nomor WhatsApp API wajib diisi.');
    }
    const cleaned = input.whatsapp_number.trim();
    const digits = cleaned.replace(/\D/g, '');
    if (!/^\+?[\d\s().-]+$/.test(cleaned) || digits.length < 8 || digits.length > 20) {
      throw new SettingsAdminError('Nomor WhatsApp API tidak valid.');
    }
    updates.whatsapp_number = cleaned;
  }

  if (input.email === null) {
    updates.email = '';
  } else if (input.email !== undefined) {
    if (typeof input.email !== 'string') {
      throw new SettingsAdminError('Email resmi harus berupa teks.');
    }
    const trimmed = input.email.trim();
    if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new SettingsAdminError('Format email resmi tidak valid.');
    }
    updates.email = trimmed;
  }

  // `undefined` diabaikan; `null` atau '' mengosongkan field opsional.
  for (const [key, label] of TEXT_FIELDS) {
    if (input[key] !== undefined) {
      updates[key] = normalizeOptionalText(input[key], label, createSettingsError) ?? '';
    }
  }

  for (const [key, label] of SOCIAL_URL_FIELDS) {
    if (input[key] !== undefined) {
      const normalized = normalizeOptionalText(input[key], label, createSettingsError) ?? '';
      updates[key] = validateSafeUrl(normalized, label, createSettingsError, { allowRelative: false });
    }
  }

  for (const [key, label] of ASSET_OR_SEO_URL_FIELDS) {
    if (input[key] !== undefined) {
      const normalized = normalizeOptionalText(input[key], label, createSettingsError) ?? '';
      updates[key] = validateSafeUrl(normalized, label, createSettingsError, { allowRelative: true });
    }
  }

  if ('ar_feature_active' in input && input.ar_feature_active !== undefined && input.ar_feature_active !== null) {
    if (typeof input.ar_feature_active !== 'boolean') {
      throw new SettingsAdminError('Status fitur AR harus berupa boolean.');
    }
    updates.ar_feature_active = input.ar_feature_active;
  }

  if ('seo_no_index' in input && input.seo_no_index !== undefined && input.seo_no_index !== null) {
    if (typeof input.seo_no_index !== 'boolean') {
      throw new SettingsAdminError('seo_no_index harus berupa boolean.');
    }
    updates.seo_no_index = input.seo_no_index;
  }

  if ('logo_height' in input && input.logo_height !== undefined && input.logo_height !== null) {
    if (
      typeof input.logo_height !== 'number' ||
      !Number.isFinite(input.logo_height) ||
      input.logo_height < 20 ||
      input.logo_height > 120
    ) {
      throw new SettingsAdminError('Tinggi logo harus berupa angka antara 20 sampai 120 px.');
    }
    updates.logo_height = Math.round(input.logo_height);
  }

  if ('logo_variant' in input && input.logo_variant !== undefined && input.logo_variant !== null) {
    if (input.logo_variant !== 'logo_only' && input.logo_variant !== 'logo_and_text') {
      throw new SettingsAdminError('Mode tampilan header logo tidak valid.');
    }
    updates.logo_variant = input.logo_variant;
  }

  if (Object.keys(updates).length === 0) {
    throw new SettingsAdminError('Tidak ada perubahan pengaturan yang dikirim.');
  }

  return updates;
}

async function readCloudSettingsRow(
  client: NonNullable<ReturnType<typeof createAdminServiceClient>>,
): Promise<SiteSettings> {
  const { data, error } = await client
    .from('settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();
  if (error) {
    throw new Error('Gagal mengambil pengaturan website.');
  }
  return {
    ...INITIAL_SETTINGS,
    ...stripNullishSettings(data),
  };
}

export async function getAdminSettings(): Promise<SiteSettings> {
  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    return readCloudSettingsRow(client);
  }

  const localSettings = await readLocalContent<Partial<SiteSettings> | null>('settings', INITIAL_SETTINGS);
  return {
    ...INITIAL_SETTINGS,
    ...stripNullishSettings(localSettings),
  };
}

async function readCloudSettingsBeforeBestEffort(
  client: NonNullable<ReturnType<typeof createAdminServiceClient>>,
): Promise<SiteSettings | null> {
  if (!shouldInspectBeforeForIndexNow()) return null;
  try {
    const { data, error } = await client
      .from('settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();
    if (error || !isRecord(data)) return null;
    return {
      ...INITIAL_SETTINGS,
      ...stripNullishSettings(data),
    };
  } catch {
    return null;
  }
}

export async function saveAdminSettingsWithMeta(
  input: unknown,
): Promise<{ settings: SiteSettings; changed: boolean }> {
  const updates = normalizeSettingsUpdates(input);

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const beforeCloud = await readCloudSettingsBeforeBestEffort(client);
    const updatedAt = new Date().toISOString();
    const patchPayload = {
      ...updates,
      updated_at: updatedAt,
    };

    // UPDATE ... RETURNING: respons & revalidasi memakai baris hasil tulis,
    // tanpa pembacaan terpisah yang bisa gagal setelah simpan sukses.
    const updateReturning = () =>
      client.from('settings').update(patchPayload).eq('id', 'default').select('*');

    const { data, error } = await updateReturning();
    if (error) {
      throw new Error('Gagal menyimpan pengaturan website.');
    }
    let savedRow = returnedSettingsRow(data);

    if (!savedRow) {
      const { error: initError } = await client
        .from('settings')
        .upsert(
          {
            ...INITIAL_SETTINGS,
            id: 'default',
            updated_at: updatedAt,
          },
          { onConflict: 'id', ignoreDuplicates: true },
        );
      if (initError) {
        throw new Error('Gagal menyimpan pengaturan website.');
      }

      const { data: retryData, error: retryError } = await updateReturning();
      savedRow = retryError ? null : returnedSettingsRow(retryData);
      if (!savedRow) {
        throw new Error('Gagal menyimpan pengaturan website.');
      }
    }

    const nextSettings: SiteSettings = { ...INITIAL_SETTINGS, ...stripNullishSettings(savedRow) };
    return {
      settings: nextSettings,
      changed: beforeCloud ? !hasDeepEqualJson(beforeCloud, nextSettings) : true,
    };
  }

  return withLocalResourceLock('settings', async () => {
    const existingLocal = await readLocalContent<Partial<SiteSettings> | null>('settings', INITIAL_SETTINGS);
    const beforeLocal: SiteSettings = {
      ...INITIAL_SETTINGS,
      ...stripNullishSettings(existingLocal),
    };
    const mergedLocal: SiteSettings = {
      ...beforeLocal,
      ...updates,
    };
    await writeLocalContent('settings', mergedLocal);
    return {
      settings: mergedLocal,
      changed: !hasDeepEqualJson(beforeLocal, mergedLocal),
    };
  });
}

export async function saveAdminSettings(input: unknown): Promise<SiteSettings> {
  return (await saveAdminSettingsWithMeta(input)).settings;
}
