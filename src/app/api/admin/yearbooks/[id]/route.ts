import { NextRequest, NextResponse } from 'next/server';
import { LOCAL_ADMIN_COOKIE, verifySessionToken, getAdminIdentity } from '@/lib/auth';
import {
  deleteYearbook,
  getYearbookById,
  updateYearbook,
  type UpdateYearbookInput,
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

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const adminSession = await authenticateAdmin(req);

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const yearbook = await getYearbookById(id);

  if (!yearbook) {
    return NextResponse.json(
      { error: 'Buku tahunan tidak ditemukan.' },
      { status: 404 },
    );
  }

  return NextResponse.json(yearbook);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const adminSession = await authenticateAdmin(req);

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  const { id } = await context.params;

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

  const parsedYear =
    year !== undefined
      ? typeof year === 'number'
        ? year
        : parseInt(String(year || ''), 10)
      : undefined;

  if (parsedYear !== undefined && (isNaN(parsedYear) || parsedYear < 2000 || parsedYear > 2100)) {
    return NextResponse.json(
      { error: 'Tahun buku tahunan tidak valid.' },
      { status: 400 },
    );
  }

  const input: UpdateYearbookInput = {
    schoolId: typeof schoolId === 'string' ? schoolId.trim() : undefined,
    schoolName:
      typeof schoolName === 'string'
        ? schoolName.trim()
        : typeof schoolId === 'string'
          ? getSchoolName(schoolId)
          : undefined,
    slug: typeof slug === 'string' ? slug.trim() : undefined,
    title: typeof title === 'string' ? title.trim() : undefined,
    cohort: typeof cohort === 'string' ? cohort.trim() : undefined,
    year: parsedYear,
    edition: typeof edition === 'string' ? edition.trim() : undefined,
    description: typeof description === 'string' ? description.trim() : undefined,
    coverImage: typeof coverImage === 'string' ? coverImage.trim() : undefined,
    accent: typeof accent === 'string' ? accent : undefined,
    secondary: typeof secondary === 'string' ? secondary : undefined,
    paper: typeof paper === 'string' ? paper : undefined,
    ink: typeof ink === 'string' ? ink : undefined,
    featured: typeof featured === 'boolean' ? featured : undefined,
    tags: Array.isArray(tags) ? (tags as string[]) : undefined,
    pages: Array.isArray(pages) ? pages : undefined,
    isPublished: typeof isPublished === 'boolean' ? isPublished : undefined,
  };

  try {
    const updated = await updateYearbook(id, input);
    if (!updated) {
      return NextResponse.json(
        { error: 'Buku tahunan tidak ditemukan.' },
        { status: 404 },
      );
    }
    return NextResponse.json(updated);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal memperbarui buku tahunan.';
    const status = message.includes('sudah ada') ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const adminSession = await authenticateAdmin(req);

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  const { id } = await context.params;

  try {
    const deleted = await deleteYearbook(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Buku tahunan tidak ditemukan.' },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, message: 'Buku tahunan berhasil dihapus.' });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menghapus buku tahunan.' },
      { status: 500 },
    );
  }
}
