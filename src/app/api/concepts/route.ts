import { NextResponse } from 'next/server';
import { readLocalContent } from '@/lib/local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { parseConcepts } from '@/lib/concepts';
import { CONCEPT_ITEMS } from '@/components/home/impact-concept-data';

export const dynamic = 'force-dynamic';

export async function GET() {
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

    if (!rawConcepts || (Array.isArray(rawConcepts) && rawConcepts.length === 0)) {
      return NextResponse.json(CONCEPT_ITEMS, {
        headers: { 'Cache-Control': 'no-store' }
      });
    }

    return NextResponse.json(parseConcepts(rawConcepts), {
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return NextResponse.json(
      { error: 'Daftar konsep interaktif belum dapat dimuat.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
