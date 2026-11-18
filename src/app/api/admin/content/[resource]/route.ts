import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { readLocalContent, writeLocalContent } from '@/lib/local-content-store';
import {
  INITIAL_ARTICLES,
  INITIAL_HOMEPAGE_CONTENT,
  INITIAL_PORTFOLIO,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_LOGOS,
  INITIAL_TESTIMONIALS,
  INITIAL_PORTFOLIO_CATEGORIES,
} from '@/lib/data/mock-data';
import { createAdminServiceClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { mutationAffectedExpectedRows } from '@/lib/supabase-mutation-result';
import { parsePartners, validPartnerInput } from '@/lib/partners';
import { revalidateOnSuccess } from '@/lib/public-revalidation';

const fallbacks = {
  articles: INITIAL_ARTICLES,
  portfolio: INITIAL_PORTFOLIO,
  portfolio_categories: INITIAL_PORTFOLIO_CATEGORIES,
  services: INITIAL_SERVICES,
  settings: INITIAL_SETTINGS,
  homepage: INITIAL_HOMEPAGE_CONTENT,
  logos: INITIAL_LOGOS,
  testimonials: INITIAL_TESTIMONIALS,
} as const;

type ResourceName = keyof typeof fallbacks;

function isResourceName(value: string): value is ResourceName {
  return value in fallbacks;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function validPortfolioRows(resource: 'portfolio' | 'portfolio_categories', data: unknown): boolean {
  if (!Array.isArray(data)) return false;
  const ids = new Set<string>();
  return data.every((row: unknown) => {
    if (!isRecord(row) || typeof row.id !== 'string' || !row.id.trim() || ids.has(row.id)) return false;
    ids.add(row.id);
    if (resource === 'portfolio_categories') {
      return typeof row.label === 'string' && Boolean(row.label.trim()) &&
        (row.description === undefined || typeof row.description === 'string') &&
        (row.is_default === undefined || typeof row.is_default === 'boolean');
    }
    return ['title', 'slug', 'school_name', 'category', 'created_at'].every((key) => typeof row[key] === 'string' && Boolean(row[key].trim())) &&
      typeof row.description === 'string' && typeof row.cover_image === 'string' &&
      Number.isInteger(row.year) && typeof row.has_ar === 'boolean' && typeof row.featured === 'boolean' &&
      Array.isArray(row.gallery_images) && row.gallery_images.every((image) => typeof image === 'string');
  });
}

async function authorize(resource: string): Promise<
  { error: NextResponse } | { resource: ResourceName; cloud: boolean }
> {
  if (!isResourceName(resource)) {
    return { error: NextResponse.json({ error: 'Resource tidak ditemukan.' }, { status: 404 }) };
  }
  if (!(await getAdminIdentity())) {
    return { error: NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 }) };
  }
  const cloud = isServerSupabaseConfigured();
  if (cloud && resource !== 'portfolio_categories' && resource !== 'portfolio' && resource !== 'homepage') {
    return { error: NextResponse.json({ error: 'Penyimpanan lokal nonaktif saat Supabase terhubung.' }, { status: 409 }) };
  }
  return { resource, cloud };
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const authorization = await authorize(resource);
  if ('error' in authorization) return authorization.error;

  if (authorization.cloud) {
    try {
      const supabase = createAdminServiceClient();
      if (!supabase) return NextResponse.json({ error: 'Penyimpanan cloud tidak tersedia.' }, { status: 503 });
      if (authorization.resource === 'portfolio') {
        const { data, error } = await supabase.from('portfolio').select('*').order('year', { ascending: false });
        if (error) return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
        return NextResponse.json(data ?? []);
      }
      const { data, error } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
      if (error) return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
      return NextResponse.json(authorization.resource === 'homepage'
        ? data?.content ?? INITIAL_HOMEPAGE_CONTENT
        : data?.content?.portfolio_categories ?? INITIAL_PORTFOLIO_CATEGORIES);
    } catch {
      return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
    }
  }
  const fallback = fallbacks[authorization.resource];
  const data = await readLocalContent(authorization.resource, fallback);
  return NextResponse.json(data);
}

async function handlePUT(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const authorization = await authorize(resource);
  if ('error' in authorization) return authorization.error;

  let data: unknown;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  if ((authorization.resource === 'portfolio' || authorization.resource === 'portfolio_categories') &&
    !validPortfolioRows(authorization.resource, data)) {
    return NextResponse.json({ error: 'Format data portofolio tidak valid.' }, { status: 400 });
  }

  if (authorization.resource === 'settings' || authorization.resource === 'homepage') {
    if (!data || Array.isArray(data) || typeof data !== 'object') {
      return NextResponse.json({ error: 'Format data konten tidak valid.' }, { status: 400 });
    }
  } else if (!Array.isArray(data)) {
    return NextResponse.json({ error: 'Format daftar konten tidak valid.' }, { status: 400 });
  }

  if (authorization.resource === 'homepage' && isRecord(data)) {
    if ('partners' in data && !validPartnerInput(data.partners)) {
      return NextResponse.json({ error: 'Daftar mitra tidak valid. Periksa nama dan URL mitra.' }, { status: 400 });
    }
    // Separate catalog editors own these fields, including labels rewritten by category renames.
    const { portfolio_categories, concept_categories, concepts, ...homepage } = data;
    void portfolio_categories;
    void concept_categories;
    void concepts;
    data = 'partners' in homepage ? { ...homepage, partners: parsePartners(homepage.partners) } : homepage;
  }

  if (authorization.cloud) {
    try {
      const supabase = createAdminServiceClient();
      if (!supabase) return NextResponse.json({ error: 'Penyimpanan cloud tidak tersedia.' }, { status: 503 });
      if (authorization.resource === 'portfolio') {
        const result = await supabase.from('portfolio').upsert(data as Record<string, unknown>[]).select('id');
        const ids = (data as { id: string }[]).map(({ id }) => id);
        if (!mutationAffectedExpectedRows(result.data, result.error, ids)) {
          return NextResponse.json({ error: 'Konten gagal disimpan.' }, { status: 502 });
        }
        return NextResponse.json({ ok: true });
      }
      const { data: existing, error } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
      if (error) return NextResponse.json({ error: 'Konten gagal dibaca.' }, { status: 502 });
      const content = existing?.content ?? INITIAL_HOMEPAGE_CONTENT;
      const updated = authorization.resource === 'homepage'
        ? { ...content, ...(data as Record<string, unknown>) }
        : { ...content, portfolio_categories: data };
      const result = await supabase.from('homepage_content').upsert({
        id: 'default', content: updated, updated_at: new Date().toISOString(),
      }).select('id');
      if (!mutationAffectedExpectedRows(result.data, result.error, ['default'])) {
        return NextResponse.json({ error: 'Konten gagal disimpan.' }, { status: 502 });
      }
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json({ error: 'Konten gagal disimpan.' }, { status: 502 });
    }
  }

  if (authorization.resource === 'homepage') {
    const existing = await readLocalContent('homepage', INITIAL_HOMEPAGE_CONTENT);
    data = { ...existing, ...(data as Record<string, unknown>) };
  }
  await writeLocalContent(authorization.resource, data);
  return NextResponse.json({ ok: true });
}

async function handleDELETE(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const authorization = await authorize(resource);
  if ('error' in authorization) return authorization.error;
  if (authorization.resource !== 'portfolio') {
    return NextResponse.json({ error: 'Metode tidak tersedia.' }, { status: 405 });
  }
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }
  if (!isRecord(payload) || typeof payload.id !== 'string' || !payload.id.trim()) {
    return NextResponse.json({ error: 'ID portofolio tidak valid.' }, { status: 400 });
  }
  const { id } = payload;
  if (!authorization.cloud) {
    const current = await readLocalContent('portfolio', INITIAL_PORTFOLIO);
    if (!current.some((item) => item.id === id)) {
      return NextResponse.json({ error: 'Portofolio tidak ditemukan.' }, { status: 404 });
    }
    await writeLocalContent('portfolio', current.filter((item) => item.id !== id));
    return NextResponse.json({ ok: true });
  }
  try {
    const supabase = createAdminServiceClient();
    if (!supabase) return NextResponse.json({ error: 'Penyimpanan cloud tidak tersedia.' }, { status: 503 });
    const result = await supabase.from('portfolio').delete().eq('id', id).select('id');
    if (!mutationAffectedExpectedRows(result.data, result.error, [id])) {
      return NextResponse.json({ error: 'Portofolio gagal dihapus.' }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Portofolio gagal dihapus.' }, { status: 502 });
  }
}

export const PUT = revalidateOnSuccess(handlePUT);
export const DELETE = revalidateOnSuccess(handleDELETE);
