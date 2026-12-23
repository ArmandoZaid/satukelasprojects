import 'server-only';

import type { Testimonial } from '@/types';
import { INITIAL_TESTIMONIALS } from './data/mock-data';
import { hasDeepEqualJson, shouldInspectBeforeForIndexNow } from './indexnow';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { withLocalResourceLock } from './local-resource-lock';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

const CLOUD_NOT_CONFIGURED = 'Penyimpanan testimoni belum dikonfigurasi dengan aman.';

function requireCloudClient() {
  const client = createAdminServiceClient();
  if (!client) throw new Error(CLOUD_NOT_CONFIGURED);
  return client;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function toTestimonial(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id ?? ''),
    author: String(row.author ?? ''),
    role: String(row.role ?? ''),
    school: String(row.school ?? ''),
    avatar: String(row.avatar ?? ''),
    rating: Number(row.rating ?? 5),
    quote: String(row.quote ?? ''),
    year: Number(row.year ?? new Date().getFullYear()),
  };
}

function comparableTestimonialFields(item: Partial<Testimonial>) {
  return {
    author: item.author ?? '',
    role: item.role ?? '',
    school: item.school ?? '',
    avatar: item.avatar ?? '',
    rating: item.rating ?? 5,
    quote: item.quote ?? '',
    year: item.year ?? 0,
  };
}

async function readLocalTestimonials(): Promise<Testimonial[]> {
  const items = await readLocalContent<Testimonial[] | null>('testimonials', INITIAL_TESTIMONIALS);
  if (!Array.isArray(items)) throw new Error('Data testimoni lokal tidak valid.');
  return items;
}

export async function listAdminTestimonials(): Promise<Testimonial[]> {
  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client
      .from('testimonials')
      .select('id,author,role,school,avatar,rating,quote,year')
      .order('year', { ascending: false })
      .order('id', { ascending: true });
    if (error || !Array.isArray(data)) throw new Error('Gagal mengambil data testimoni.');
    return data.filter(isRecord).map(toTestimonial);
  }
  return readLocalTestimonials();
}

export async function getAdminTestimonialById(id: string): Promise<Testimonial | null> {
  if (!id.trim()) return null;
  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client
      .from('testimonials')
      .select('id,author,role,school,avatar,rating,quote,year')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error('Gagal mengambil data testimoni.');
    return isRecord(data) ? toTestimonial(data) : null;
  }
  const items = await readLocalTestimonials();
  return items.find((item) => item.id === id) ?? null;
}

export async function createAdminTestimonial(item: Omit<Testimonial, 'id'>): Promise<Testimonial> {
  const newItem: Testimonial = {
    ...item,
    id: `test-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
  };

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client
      .from('testimonials')
      .insert(newItem)
      .select('id');
    if (!mutationAffectedExpectedRows(data, error, [newItem.id])) {
      throw new Error('Gagal menyimpan testimoni baru.');
    }
    return newItem;
  }

  return withLocalResourceLock('testimonials', async () => {
    const current = await readLocalTestimonials();
    await writeLocalContent('testimonials', [newItem, ...current]);
    return newItem;
  });
}

export async function updateAdminTestimonial(
  id: string,
  updates: Partial<Testimonial>,
): Promise<{ updated: boolean; changed: boolean }> {
  if (!id.trim()) return { updated: false, changed: false };

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    let before: Testimonial | null = null;
    if (shouldInspectBeforeForIndexNow()) {
      try {
        const { data: beforeRow, error: beforeError } = await client
          .from('testimonials')
          .select('id,author,role,school,avatar,rating,quote,year')
          .eq('id', id)
          .maybeSingle();
        if (!beforeError && isRecord(beforeRow)) {
          before = toTestimonial(beforeRow);
        }
      } catch {
        before = null;
      }
    }

    const { data, error } = await client
      .from('testimonials')
      .update(updates)
      .eq('id', id)
      .select('id');
    if (error) throw new Error('Gagal memperbarui testimoni.');
    if (!mutationAffectedExpectedRows(data, null, [id])) {
      return { updated: false, changed: false };
    }

    const changed = before
      ? !hasDeepEqualJson(
          comparableTestimonialFields(before),
          comparableTestimonialFields({ ...before, ...updates }),
        )
      : true;
    return { updated: true, changed };
  }

  return withLocalResourceLock('testimonials', async () => {
    const current = await readLocalTestimonials();
    const index = current.findIndex((item) => item.id === id);
    if (index === -1) return { updated: false, changed: false };

    const before = current[index];
    const after: Testimonial = { ...before, ...updates };
    const next = current.map((item, idx) => (idx === index ? after : item));
    await writeLocalContent('testimonials', next);

    return {
      updated: true,
      changed: !hasDeepEqualJson(
        comparableTestimonialFields(before),
        comparableTestimonialFields(after),
      ),
    };
  });
}

export async function deleteAdminTestimonial(id: string): Promise<boolean> {
  if (!id.trim()) return false;

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client
      .from('testimonials')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw new Error('Gagal menghapus testimoni.');
    return mutationAffectedExpectedRows(data, null, [id]);
  }

  return withLocalResourceLock('testimonials', async () => {
    const current = await readLocalTestimonials();
    const filtered = current.filter((item) => item.id !== id);
    if (filtered.length === current.length) return false;
    await writeLocalContent('testimonials', filtered);
    return true;
  });
}
