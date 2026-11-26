import 'server-only';

import type { ServiceItem } from '@/types';
import { SEED_SERVICES } from './data/services-seed';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { isAllowedRemoteImageUrl } from './next-image-config';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

export class ServiceAdminError extends Error {
  constructor(message: string, readonly status: 400 | 404 = 400) {
    super(message);
    this.name = 'ServiceAdminError';
  }
}

const CLOUD_NOT_CONFIGURED = 'Penyimpanan layanan belum dikonfigurasi dengan aman.';

function requireCloudClient() {
  const client = createAdminServiceClient();
  if (!client) throw new Error(CLOUD_NOT_CONFIGURED);
  return client;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function normalizeSlug(raw: unknown, title: string): string {
  const candidate = typeof raw === 'string' && raw.trim() ? raw.trim() : title;
  const slug = candidate
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) throw new ServiceAdminError('Slug layanan tidak valid.');
  return slug;
}

function normalizeOptionalString(value: unknown, label: string): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new ServiceAdminError(`${label} harus berupa teks.`);
  return value.trim();
}

function validateServiceUrl(value: string, label: string): string {
  if (!value) return '';
  if (/[\\\x00-\x1f\x7f]/.test(value) || value.startsWith('//')) {
    throw new ServiceAdminError(`${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`);
  }
  if (value.startsWith('/')) {
    const pathname = value.split(/[?#]/)[0];
    if (pathname.split('/').includes('..')) {
      throw new ServiceAdminError(`${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`);
    }
    try {
      const parsed = new URL(value, 'https://assets.invalid');
      if (parsed.origin === 'https://assets.invalid' && parsed.pathname.startsWith('/') && !parsed.pathname.startsWith('//')) {
        return value;
      }
    } catch {
      // Jatuh ke error di bawah.
    }
    throw new ServiceAdminError(`${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`);
  }
  try {
    const parsed = new URL(value);
    if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password && parsed.hostname) {
      return value;
    }
  } catch {
    // Jatuh ke error di bawah.
  }
  throw new ServiceAdminError(`${label} harus berupa URL http(s) atau path relatif yang diawali '/'.`);
}

function validateServiceImageUrl(value: string, label: string): string {
  const normalized = validateServiceUrl(value, label);
  if (!normalized) return '';
  if (normalized.startsWith('/')) {
    const parsed = new URL(normalized, 'https://assets.invalid');
    if (parsed.search || parsed.hash) {
      throw new ServiceAdminError(`${label} lokal tidak boleh menyertakan query string atau fragment.`);
    }
    return normalized;
  }
  const parsed = new URL(normalized);
  if (!isAllowedRemoteImageUrl(parsed)) {
    throw new ServiceAdminError(
      `${label} harus berasal dari domain, protokol, dan path gambar yang diizinkan atau path lokal yang diawali '/'.`,
    );
  }
  return normalized;
}

function normalizePrice(value: unknown, defaultZero: boolean): number | undefined {
  if (value === undefined || value === null || value === '') {
    return defaultZero ? 0 : undefined;
  }
  const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new ServiceAdminError('Estimasi biaya mulai harus berupa angka >= 0.');
  }
  return Math.round(parsed);
}

function normalizeFeatures(value: unknown, fallback: string[]): string[] {
  if (value === undefined) return fallback;
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new ServiceAdminError('Daftar fasilitas layanan harus berupa array teks.');
  }
  return value.map((item) => item.trim()).filter(Boolean);
}

function normalizeServicePayload(input: unknown, options: { requireId: boolean }): ServiceItem {
  if (!isRecord(input)) throw new ServiceAdminError('Payload harus berupa objek JSON.');

  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (!title) throw new ServiceAdminError('Nama layanan wajib diisi.');

  const id =
    typeof input.id === 'string' && input.id.trim()
      ? input.id.trim()
      : options.requireId
        ? (() => {
            throw new ServiceAdminError('ID layanan wajib diisi.');
          })()
        : `service-${Date.now()}`;

  const slug = normalizeSlug(input.slug, title);
  const tagline = typeof input.tagline === 'string' ? input.tagline.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const icon_name = typeof input.icon_name === 'string' && input.icon_name.trim() ? input.icon_name.trim() : 'Sparkles';
  const rawImageUrl = normalizeOptionalString(input.image_url, 'URL gambar');
  const image_url = rawImageUrl === undefined ? '' : validateServiceImageUrl(rawImageUrl, 'URL gambar');
  const starting_price = normalizePrice(input.starting_price, true) ?? 0;
  const featured = typeof input.featured === 'boolean' ? input.featured : false;
  const features = normalizeFeatures(input.features, []);
  const badge = normalizeOptionalString(input.badge, 'Badge');
  const seo_title = normalizeOptionalString(input.seo_title, 'SEO title');
  const seo_description = normalizeOptionalString(input.seo_description, 'SEO description');
  const seo_keywords = normalizeOptionalString(input.seo_keywords, 'SEO keywords');
  const rawCanonical = normalizeOptionalString(input.seo_canonical_url, 'SEO canonical URL');
  const seo_canonical_url = rawCanonical === undefined ? undefined : validateServiceUrl(rawCanonical, 'SEO canonical URL');
  const rawSeoImage = normalizeOptionalString(input.seo_image, 'SEO image');
  const seo_image = rawSeoImage === undefined ? undefined : validateServiceUrl(rawSeoImage, 'SEO image');
  const seo_no_index =
    input.seo_no_index === undefined
      ? undefined
      : typeof input.seo_no_index === 'boolean'
        ? input.seo_no_index
        : (() => {
            throw new ServiceAdminError('seo_no_index harus berupa boolean.');
          })();

  return {
    id,
    slug,
    title,
    tagline,
    description,
    icon_name,
    features,
    ...(badge !== undefined ? { badge } : {}),
    image_url,
    starting_price,
    featured,
    ...(seo_title !== undefined ? { seo_title } : {}),
    ...(seo_description !== undefined ? { seo_description } : {}),
    ...(seo_keywords !== undefined ? { seo_keywords } : {}),
    ...(seo_canonical_url !== undefined ? { seo_canonical_url } : {}),
    ...(seo_image !== undefined ? { seo_image } : {}),
    ...(seo_no_index !== undefined ? { seo_no_index } : {}),
  };
}

function normalizeServiceUpdates(input: unknown): Partial<ServiceItem> {
  if (!isRecord(input)) throw new ServiceAdminError('Payload harus berupa objek JSON.');

  const updates: Partial<ServiceItem> = {};

  if ('title' in input) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      throw new ServiceAdminError('Nama layanan wajib diisi.');
    }
    updates.title = input.title.trim();
  }

  if ('slug' in input) {
    if (typeof input.slug !== 'string' || !input.slug.trim()) {
      throw new ServiceAdminError('Slug layanan tidak valid.');
    }
    updates.slug = normalizeSlug(input.slug, updates.title ?? input.slug);
  }

  if ('tagline' in input) {
    if (typeof input.tagline !== 'string') throw new ServiceAdminError('Tagline harus berupa teks.');
    updates.tagline = input.tagline.trim();
  }

  if ('description' in input) {
    if (typeof input.description !== 'string') throw new ServiceAdminError('Deskripsi harus berupa teks.');
    updates.description = input.description.trim();
  }

  if ('icon_name' in input) {
    if (typeof input.icon_name !== 'string' || !input.icon_name.trim()) {
      throw new ServiceAdminError('Icon layanan tidak valid.');
    }
    updates.icon_name = input.icon_name.trim();
  }

  if ('image_url' in input) {
    if (typeof input.image_url !== 'string') throw new ServiceAdminError('URL gambar harus berupa teks.');
    updates.image_url = validateServiceImageUrl(input.image_url.trim(), 'URL gambar');
  }

  if ('starting_price' in input) {
    updates.starting_price = normalizePrice(input.starting_price, true);
  }

  if ('featured' in input) {
    if (typeof input.featured !== 'boolean') throw new ServiceAdminError('Featured harus berupa boolean.');
    updates.featured = input.featured;
  }

  if ('features' in input) {
    updates.features = normalizeFeatures(input.features, []);
  }

  for (const [key, label] of [
    ['badge', 'Badge'],
    ['seo_title', 'SEO title'],
    ['seo_description', 'SEO description'],
    ['seo_keywords', 'SEO keywords'],
  ] as const) {
    if (key in input) {
      updates[key] = normalizeOptionalString(input[key], label);
    }
  }

  for (const [key, label] of [
    ['seo_canonical_url', 'SEO canonical URL'],
    ['seo_image', 'SEO image'],
  ] as const) {
    if (key in input) {
      const normalized = normalizeOptionalString(input[key], label);
      updates[key] = normalized === undefined ? undefined : validateServiceUrl(normalized, label);
    }
  }

  if ('seo_no_index' in input) {
    if (typeof input.seo_no_index !== 'boolean') {
      throw new ServiceAdminError('seo_no_index harus berupa boolean.');
    }
    updates.seo_no_index = input.seo_no_index;
  }

  if (Object.keys(updates).length === 0) {
    throw new ServiceAdminError('Tidak ada perubahan layanan yang dikirim.');
  }

  return updates;
}

async function readLocalServices(): Promise<ServiceItem[]> {
  const services = await readLocalContent<ServiceItem[] | null>('services', SEED_SERVICES);
  if (!Array.isArray(services)) throw new Error('Data layanan lokal tidak valid.');
  return services;
}

export async function listAdminServices(): Promise<ServiceItem[]> {
  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client
      .from('services')
      .select('*')
      .order('created_at', { ascending: true });
    if (error || !Array.isArray(data)) throw new Error('Gagal mengambil data layanan.');
    return data as ServiceItem[];
  }
  return readLocalServices();
}

export async function createAdminService(input: unknown): Promise<ServiceItem> {
  const service = normalizeServicePayload(input, { requireId: false });

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('services').insert(service).select('id');
    if (!mutationAffectedExpectedRows(data, error, [service.id])) {
      throw new Error('Gagal menyimpan layanan baru.');
    }
    return service;
  }

  const current = await readLocalServices();
  await writeLocalContent('services', [...current, service]);
  return service;
}

export async function replaceAdminServices(input: unknown): Promise<void> {
  if (!Array.isArray(input)) throw new ServiceAdminError('Daftar layanan harus berupa array.');
  const services = input.map((item) => normalizeServicePayload(item, { requireId: true }));

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('services').upsert(services).select('id');
    if (!mutationAffectedExpectedRows(data, error, services.map((service) => service.id))) {
      throw new Error('Gagal menyimpan katalog layanan.');
    }
    return;
  }

  await writeLocalContent('services', services);
}

export async function updateAdminService(id: string, input: unknown): Promise<void> {
  if (!id.trim()) throw new ServiceAdminError('ID layanan tidak valid.');
  const updates = normalizeServiceUpdates(input);

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('services').update(updates).eq('id', id).select('id');
    if (error) throw new Error('Gagal memperbarui layanan.');
    if (!mutationAffectedExpectedRows(data, null, [id])) {
      throw new ServiceAdminError('Layanan tidak ditemukan.', 404);
    }
    return;
  }

  const current = await readLocalServices();
  const index = current.findIndex((service) => service.id === id);
  if (index === -1) throw new ServiceAdminError('Layanan tidak ditemukan.', 404);
  current[index] = { ...current[index], ...updates };
  await writeLocalContent('services', current);
}

export async function deleteAdminService(id: string): Promise<void> {
  if (!id.trim()) throw new ServiceAdminError('ID layanan tidak valid.');

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('services').delete().eq('id', id).select('id');
    if (error) throw new Error('Gagal menghapus layanan.');
    if (!mutationAffectedExpectedRows(data, null, [id])) {
      throw new ServiceAdminError('Layanan tidak ditemukan.', 404);
    }
    return;
  }

  const current = await readLocalServices();
  const filtered = current.filter((service) => service.id !== id);
  if (filtered.length === current.length) {
    throw new ServiceAdminError('Layanan tidak ditemukan.', 404);
  }
  await writeLocalContent('services', filtered);
}
