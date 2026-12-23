import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { readLocalContent, writeLocalContent } from '@/lib/local-content-store';
import { parsePartners, validPartnerInput } from '@/lib/partners';
import { parseConcepts, validConceptInput, parseConceptCategories, validConceptCategoryId, validConceptCategoryInput } from '@/lib/concepts';
import { DEFAULT_CONCEPT_CATEGORIES, type ConceptCategory } from '@/components/home/impact-concept-data';
import { createAdminServiceClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { mutationAffectedExpectedRows } from '@/lib/supabase-mutation-result';
import {
  buildPublicPagesIndexNowUrls,
  hasDeepEqualJson,
  notifyIndexNow,
} from '@/lib/indexnow';
import { revalidateOnSuccess } from '@/lib/public-revalidation';
import type { SeoFields } from '@/types';

export const dynamic = 'force-dynamic';
function isResource(resource: string): resource is 'partners' | 'concepts' | 'concept_categories' {
  return ['partners', 'concepts', 'concept_categories'].includes(resource);
}
type Context = { params: Promise<{ resource: string }> };
function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

async function readHomepageContent(): Promise<Record<string, unknown>> {
  if (!isServerSupabaseConfigured()) return readLocalContent('homepage', {});
  const supabase = createAdminServiceClient();
  if (!supabase) throw new Error('Cloud storage unavailable');
  const { data, error } = await supabase.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
  if (error || !data?.content || typeof data.content !== 'object' || Array.isArray(data.content)) {
    throw new Error('Homepage content unavailable');
  }
  return data.content as Record<string, unknown>;
}

async function writeHomepageContent(content: Record<string, unknown>) {
  if (!isServerSupabaseConfigured()) return writeLocalContent('homepage', content);
  const supabase = createAdminServiceClient();
  if (!supabase) throw new Error('Cloud storage unavailable');
  const result = await supabase.from('homepage_content').upsert({
    id: 'default', content, updated_at: new Date().toISOString(),
  }).select('id');
  if (!mutationAffectedExpectedRows(result.data, result.error, ['default'])) {
    throw new Error('Homepage content was not saved');
  }
}

function notifyHomepageIfChanged(
  previous: Record<string, unknown>,
  next: Record<string, unknown>,
) {
  if (!hasDeepEqualJson(previous, next)) {
    notifyIndexNow(
      buildPublicPagesIndexNowUrls(['/'], {
        beforeHomepageSeo: previous as SeoFields,
        homepageSeo: next as SeoFields,
      }),
    );
  }
}

async function mutate(request: NextRequest, context: Context, method: 'POST' | 'PUT' | 'DELETE') {
  if (!(await getAdminIdentity())) return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  const { resource } = await context.params;
  if (!isResource(resource)) return NextResponse.json({ error: 'Katalog tidak ditemukan.' }, { status: 404 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 }); }

  if (method === 'DELETE') {
    if (!isRecord(input) || typeof input.id !== 'string' || !input.id.trim() ||
      (resource === 'concept_categories' && !validConceptCategoryId(input.id))) {
      return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
    }
  } else if (
    resource === 'partners'
      ? !validPartnerInput([input])
      : resource === 'concepts'
      ? !validConceptInput(input)
      : !validConceptCategoryInput(input)
  ) {
    return NextResponse.json({
      error: `Data ${resource === 'partners' ? 'mitra' : resource === 'concepts' ? 'konsep' : 'kategori'} tidak valid.`
    }, { status: 400 });
  }

  const content = await readHomepageContent();

  if (resource === 'concept_categories') {
    const items = parseConceptCategories(content.concept_categories ?? DEFAULT_CONCEPT_CATEGORIES);
    const inputId = (input as { id: string }).id.trim();
    const existing = items.find(({ id }) => id === inputId);

    if (method === 'POST') {
      if (existing) return NextResponse.json({ error: 'ID sudah digunakan.' }, { status: 409 });
      const categoryItem: ConceptCategory = {
        id: inputId,
        label: (input as ConceptCategory).label.trim(),
        ...((input as ConceptCategory).description?.trim() ? { description: (input as ConceptCategory).description!.trim() } : {}),
        is_default: DEFAULT_CONCEPT_CATEGORIES.some(({ id }) => id === inputId),
      };
      const updated = [...items, categoryItem];
      const nextContent = { ...content, concept_categories: updated };
      await writeHomepageContent(nextContent);
      notifyHomepageIfChanged(content, nextContent);
      return NextResponse.json({ ok: true, item: categoryItem }, { status: 201 });
    }

    if (method === 'PUT') {
      if (!existing) return NextResponse.json({ error: 'Item tidak ditemukan.' }, { status: 404 });
      const updatedItem: ConceptCategory = {
        id: inputId,
        label: (input as ConceptCategory).label.trim(),
        ...((input as ConceptCategory).description?.trim() ? { description: (input as ConceptCategory).description!.trim() } : {}),
        is_default: Boolean(existing.is_default),
      };
      const updated = items.map((row) => (row.id === inputId ? updatedItem : row));
      const concepts = Array.isArray(content.concepts) ? content.concepts.map((row: unknown) =>
        isRecord(row) && typeof row.category === 'string' && row.category.trim() === inputId
          ? { ...row, categoryLabel: updatedItem.label } : row,
      ) : undefined;
      const nextContent = {
        ...content, concept_categories: updated, ...(concepts === undefined ? {} : { concepts }),
      };
      await writeHomepageContent(nextContent);
      notifyHomepageIfChanged(content, nextContent);
      return NextResponse.json({ ok: true, item: updatedItem }, { status: 200 });
    }

    if (method === 'DELETE') {
      if (!existing) return NextResponse.json({ error: 'Item tidak ditemukan.' }, { status: 404 });
      if (existing.is_default) {
        return NextResponse.json({ error: 'Kategori bawaan dilindungi dan tidak dapat dihapus.' }, { status: 400 });
      }
      const inUseCount = Array.isArray(content.concepts) ? content.concepts.filter((row: unknown) =>
        isRecord(row) && typeof row.category === 'string' && row.category.trim() === inputId,
      ).length : 0;
      if (inUseCount > 0) {
        return NextResponse.json({
          error: `Kategori tidak dapat dihapus karena masih digunakan oleh ${inUseCount} konsep.`
        }, { status: 400 });
      }
      const updated = items.filter(({ id }) => id !== inputId);
      const nextContent = { ...content, concept_categories: updated };
      await writeHomepageContent(nextContent);
      notifyHomepageIfChanged(content, nextContent);
      return NextResponse.json({ ok: true }, { status: 200 });
    }
  }

  const categories = parseConceptCategories(content.concept_categories);
  if (resource === 'concepts' && method !== 'DELETE' &&
    !categories.some(({ id }) => id === (input as { category: string }).category.trim())) {
    return NextResponse.json({ error: 'Kategori konsep tidak ditemukan.' }, { status: 400 });
  }
  const item = method === 'DELETE' ? { id: (input as { id: string }).id.trim() }
    : (resource === 'partners' ? parsePartners([input])[0] : parseConcepts([input], categories)[0]);
  const items = (resource === 'partners' ? parsePartners(content.partners) : parseConcepts(content.concepts)) as { id: string }[];
  const exists = items.some(({ id }) => id === item.id);
  if (method === 'POST' && exists) return NextResponse.json({ error: 'ID sudah digunakan.' }, { status: 409 });
  if (method !== 'POST' && !exists) return NextResponse.json({ error: 'Item tidak ditemukan.' }, { status: 404 });
  const updated = method === 'POST' ? [...items, item] : method === 'DELETE'
    ? items.filter(({ id }) => id !== item.id) : items.map((row) => row.id === item.id ? item : row);
  const nextContent = { ...content, [resource]: updated };
  await writeHomepageContent(nextContent);
  notifyHomepageIfChanged(content, nextContent);
  return NextResponse.json({ ok: true }, { status: method === 'POST' ? 201 : 200 });
}
async function respond(action: () => Promise<NextResponse>) {
  try {
    return await action();
  } catch {
    return NextResponse.json({ error: 'Penyimpanan katalog tidak tersedia.' }, {
      status: 503, headers: { 'Cache-Control': 'no-store' },
    });
  }
}
export const POST = revalidateOnSuccess(async (request: NextRequest, context: Context) => respond(() => mutate(request, context, 'POST')));
export const PUT = revalidateOnSuccess(async (request: NextRequest, context: Context) => respond(() => mutate(request, context, 'PUT')));
export const DELETE = revalidateOnSuccess(async (request: NextRequest, context: Context) => respond(() => mutate(request, context, 'DELETE')));
export async function GET(request: NextRequest, context: Context) { return respond(() => get(request, context)); }
async function get(_request: NextRequest, context: Context) {
  if (!(await getAdminIdentity())) return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  const { resource } = await context.params;
  if (!isResource(resource)) return NextResponse.json({ error: 'Katalog tidak ditemukan.' }, { status: 404 });
  const content = await readHomepageContent();
  const data = resource === 'partners'
    ? parsePartners(content.partners)
    : resource === 'concepts'
    ? parseConcepts(content.concepts, parseConceptCategories(content.concept_categories))
    : parseConceptCategories(content.concept_categories ?? DEFAULT_CONCEPT_CATEGORIES);
  return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
}
