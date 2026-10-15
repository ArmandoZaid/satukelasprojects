import { NextRequest, NextResponse } from 'next/server';
import { LOCAL_ADMIN_COOKIE, verifySessionToken, getAdminIdentity } from '@/lib/auth';
import {
  createYearbook,
  getYearbooks,
  type CreateYearbookInput,
} from '@/lib/yearbook-management';
import { getSchoolName } from '@/lib/schools';

export const dynamic = 'force-dynamic';

async function authenticateAdmin(req: NextRequest) {
  const sessionToken = req.cookies.get(LOCAL_ADMIN_COOKIE)?.value;
  if (sessionToken) {
    const verified = verifySessionToken(sessionToken);
    if (verified) return verified;
  }
  return await getAdminIdentity();
}

export async function GET(req: NextRequest) {
  const adminSession = await authenticateAdmin(req);

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  try {
    const yearbooks = await getYearbooks();
    return NextResponse.json(yearbooks);
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengambil data buku tahunan.' },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const adminSession = await authenticateAdmin(req);

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Payload JSON tidak valid.' },
      { status: 400 },
    );
  }

  const {
    schoolId,
    schoolName,
    slug,
    title,
    cohort,
    year,
    edition,
    description,
    coverImage,
    accent,
    secondary,
    paper,
    ink,
    featured,
    tags,
    pages,
    isPublished,
  } = body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return NextResponse.json(
      { error: 'Judul buku tahunan wajib diisi.' },
      { status: 400 },
    );
  }

  if (!schoolId || typeof schoolId !== 'string' || schoolId.trim().length === 0) {
    return NextResponse.json(
      { error: 'ID sekolah wajib dipilih.' },
      { status: 400 },
    );
  }

  if (!cohort || typeof cohort !== 'string' || cohort.trim().length === 0) {
    return NextResponse.json(
      { error: 'Angkatan / cohort wajib diisi.' },
      { status: 400 },
    );
  }

  const parsedYear = typeof year === 'number' ? year : parseInt(String(year || ''), 10);
  if (isNaN(parsedYear) || parsedYear < 2000 || parsedYear > 2100) {
    return NextResponse.json(
      { error: 'Tahun buku tahunan tidak valid.' },
      { status: 400 },
    );
  }

  const resolvedSchoolName =
    typeof schoolName === 'string' && schoolName.trim().length > 0
      ? schoolName.trim()
      : getSchoolName(schoolId);

  const input: CreateYearbookInput = {
    schoolId: schoolId.trim(),
    schoolName: resolvedSchoolName,
    slug: typeof slug === 'string' ? slug.trim() : undefined,
    title: title.trim(),
    cohort: cohort.trim(),
    year: parsedYear,
    edition: typeof edition === 'string' ? edition.trim() : undefined,
    description: typeof description === 'string' ? description.trim() : undefined,
    coverImage: typeof coverImage === 'string' ? coverImage.trim() : undefined,
    accent: typeof accent === 'string' ? accent : undefined,
    secondary: typeof secondary === 'string' ? secondary : undefined,
    paper: typeof paper === 'string' ? paper : undefined,
    ink: typeof ink === 'string' ? ink : undefined,
    featured: typeof featured === 'boolean' ? featured : false,
    tags: Array.isArray(tags) ? (tags as string[]) : [],
    pages: Array.isArray(pages) ? pages : [],
    isPublished: typeof isPublished === 'boolean' ? isPublished : false,
  };

  try {
    const created = await createYearbook(input);
    return NextResponse.json(created, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal membuat buku tahunan.';
    const status = message.includes('sudah ada') ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
