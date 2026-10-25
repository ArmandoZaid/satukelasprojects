import { NextResponse } from 'next/server';
import { INITIAL_SERVICES } from '@/lib/data/mock-data';
import { readLocalContent } from '@/lib/local-content-store';
import { createServerSupabaseClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import type { ServiceItem } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let services: ServiceItem[];
    if (isServerSupabaseConfigured()) {
      const client = await createServerSupabaseClient();
      if (!client) throw new Error('Storage unavailable');
      const { data, error } = await client
        .from('services')
        .select('id,slug,title,tagline,description,icon_name,features,badge,image_url,featured,seo_title,seo_description,seo_keywords,seo_canonical_url,seo_image,seo_no_index')
        .order('created_at', { ascending: true });
      if (error) throw new Error('Read failed');
      services = data ?? [];
    } else {
      services = await readLocalContent('services', INITIAL_SERVICES);
    }

    return NextResponse.json(services.map((service) => ({
      id: service.id,
      slug: service.slug,
      title: service.title,
      tagline: service.tagline,
      description: service.description,
      icon_name: service.icon_name,
      features: service.features,
      badge: service.badge,
      image_url: service.image_url,
      featured: service.featured,
      seo_title: service.seo_title,
      seo_description: service.seo_description,
      seo_keywords: service.seo_keywords,
      seo_canonical_url: service.seo_canonical_url,
      seo_image: service.seo_image,
      seo_no_index: service.seo_no_index,
    })), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'Daftar layanan belum dapat dimuat.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
