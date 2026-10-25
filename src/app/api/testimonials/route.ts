import { NextResponse } from 'next/server';
import { INITIAL_TESTIMONIALS } from '@/lib/data/mock-data';
import { readLocalContent } from '@/lib/local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import type { Testimonial } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let testimonials: Testimonial[];
    if (isServerSupabaseConfigured()) {
      const client = await createServerSupabaseClient();
      if (!client) throw new Error('Storage unavailable');
      const { data, error } = await client
        .from('testimonials')
        .select('id,author,role,school,avatar,rating,quote,year')
        .order('year', { ascending: false })
        .order('id', { ascending: true });
      if (error) throw new Error('Read failed');
      testimonials = data ?? [];
    } else {
      testimonials = await readLocalContent('testimonials', INITIAL_TESTIMONIALS);
    }

    return NextResponse.json(testimonials.map((testimonial) => ({
      id: testimonial.id,
      author: testimonial.author,
      role: testimonial.role,
      school: testimonial.school,
      avatar: testimonial.avatar,
      rating: testimonial.rating,
      quote: testimonial.quote,
      year: testimonial.year,
    })), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'Daftar testimoni belum dapat dimuat.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
