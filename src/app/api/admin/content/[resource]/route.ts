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
import { isServerSupabaseConfigured } from '@/lib/supabase/server';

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

async function authorize(resource: string) {
  if (!isResourceName(resource)) {
    return { error: NextResponse.json({ error: 'Resource tidak ditemukan.' }, { status: 404 }) };
  }
  if (isServerSupabaseConfigured()) {
    return { error: NextResponse.json({ error: 'Penyimpanan lokal nonaktif saat Supabase terhubung.' }, { status: 409 }) };
  }
  if (!(await getAdminIdentity())) {
    return { error: NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 }) };
  }
  return { resource };
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const authorization = await authorize(resource);
  if ('error' in authorization) return authorization.error;

  const fallback = fallbacks[authorization.resource];
  const data = await readLocalContent(authorization.resource, fallback);
  return NextResponse.json(data);
}

export async function PUT(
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

  if (authorization.resource === 'settings' || authorization.resource === 'homepage') {
    if (!data || Array.isArray(data) || typeof data !== 'object') {
      return NextResponse.json({ error: 'Format data konten tidak valid.' }, { status: 400 });
    }
  } else if (!Array.isArray(data)) {
    return NextResponse.json({ error: 'Format daftar konten tidak valid.' }, { status: 400 });
  }

  await writeLocalContent(authorization.resource, data);
  return NextResponse.json({ ok: true });
}
