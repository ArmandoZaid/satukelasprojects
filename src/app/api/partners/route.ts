import { NextResponse } from 'next/server';
import { readLocalContent } from '@/lib/local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { parsePartners } from '@/lib/partners';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let content: unknown;
    if (isServerSupabaseConfigured()) {
      const client = await createServerSupabaseClient();
      if (!client) throw new Error('Storage unavailable');
      const { data, error } = await client.from('homepage_content').select('content').eq('id', 'default').maybeSingle();
      if (error) throw new Error('Read failed');
      content = data?.content;
    } else {
      content = await readLocalContent('homepage', {});
    }
    const partners = content && typeof content === 'object' && 'partners' in content ? content.partners : [];
    return NextResponse.json(parsePartners(partners), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Daftar mitra belum dapat dimuat.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
