import { NextResponse } from 'next/server';
import { readLocalContent } from '@/lib/local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { parseConcepts, parseConceptCategories } from '@/lib/concepts';
import { CONCEPT_ITEMS } from '@/components/home/impact-concept-data';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    let content: unknown;
    if (isServerSupabaseConfigured()) {
      const client = await createServerSupabaseClient();
      if (!client) throw new Error('Storage unavailable');
      const { data, error } = await client
        .from('homepage_content')
        .select('content')
        .eq('id', 'default')
        .maybeSingle();
      if (error) throw new Error('Read failed');
      content = data?.content;
    } else {
      content = await readLocalContent('homepage', {});
    }

    const rawConcepts =
      content && typeof content === 'object' && 'concepts' in content
        ? content.concepts
        : undefined;

    const rawCategories = content && typeof content === 'object' && 'concept_categories' in content ? content.concept_categories : undefined;
    const categories = parseConceptCategories(rawCategories);
    const concepts = (rawConcepts === undefined ? CONCEPT_ITEMS : parseConcepts(rawConcepts)).map((concept) => ({
      ...concept,
      categoryLabel: rawCategories === undefined ? concept.categoryLabel : categories.find((category) => category.id === concept.category)?.label || concept.categoryLabel,
    }));
    const includeCategories = request && new URL(request.url).searchParams.get('include') === 'categories';
    return NextResponse.json(includeCategories ? { concepts, categories } : concepts, {
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return NextResponse.json(
      { error: 'Daftar konsep interaktif belum dapat dimuat.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
