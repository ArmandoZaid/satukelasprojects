import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import {
  createYearbook,
  getYearbooks,
  type CreateYearbookInput,
} from '@/lib/yearbook-management';
import { getSchoolName } from '@/lib/schools';
import { YearbookValidationError } from '@/lib/yearbook-validation';

export const dynamic = 'force-dynamic';

function parseYear(val: unknown): number | null {
  if (typeof val === 'number') {
    return Number.isInteger(val) && val >= 2000 && val <= 2100 ? val : null;
  }
  if (typeof val === 'string' && /^\d{4}$/.test(val.trim())) {
    const parsed = parseInt(val.trim(), 10);
    return parsed >= 2000 && parsed <= 2100 ? parsed : null;
  }
  return null;
}

export async function GET(_req?: NextRequest) {
  void _req;
  const adminSession = await getAdminIdentity();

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
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Payload JSON tidak valid.' },
      { status: 400 },
    );
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return NextResponse.json(
      { error: 'Payload tidak valid.' },
      { status: 400 },
    );
  }

  const body = rawBody as Record<string, unknown>;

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

  if (typeof title !== 'string' || title.trim().length === 0) {
    return NextResponse.json(
      { error: 'Judul buku tahunan wajib diisi.' },
      { status: 400 },
    );
  }

  if (typeof schoolId !== 'string' || schoolId.trim().length === 0) {
    return NextResponse.json(
      { error: 'ID sekolah wajib dipilih.' },
      { status: 400 },
    );
  }

  if (typeof cohort !== 'string' || cohort.trim().length === 0) {
    return NextResponse.json(
      { error: 'Angkatan / cohort wajib diisi.' },
      { status: 400 },
    );
  }

  const parsedYear = parseYear(year);
  if (parsedYear === null) {
    return NextResponse.json(
      { error: 'Tahun buku tahunan tidak valid.' },
      { status: 400 },
    );
  }

  if (pages !== undefined && !Array.isArray(pages)) {
    return NextResponse.json(
      { error: 'Halaman buku tahunan tidak valid.' },
      { status: 400 },
    );
  }

  if (coverImage !== undefined && typeof coverImage !== 'string') {
    return NextResponse.json(
      { error: 'Cover image tidak valid.' },
      { status: 400 },
    );
  }

  if (tags !== undefined && (!Array.isArray(tags) || !tags.every((t) => typeof t === 'string'))) {
    return NextResponse.json(
      { error: 'Tags tidak valid.' },
      { status: 400 },
    );
  }

  if (isPublished !== undefined && typeof isPublished !== 'boolean') {
    return NextResponse.json(
      { error: 'Status publikasi tidak valid.' },
      { status: 400 },
    );
  }

  if (accent !== undefined && (typeof accent !== 'string' || !/^#[0-9a-f]{6}$/i.test(accent))) {
    return NextResponse.json(
      { error: 'Warna aksen tidak valid.' },
      { status: 400 },
    );
  }

  if (secondary !== undefined && (typeof secondary !== 'string' || !/^#[0-9a-f]{6}$/i.test(secondary))) {
    return NextResponse.json(
      { error: 'Warna sekunder tidak valid.' },
      { status: 400 },
    );
  }

  if (paper !== undefined && typeof paper !== 'string') {
    return NextResponse.json(
      { error: 'Warna kertas tidak valid.' },
      { status: 400 },
    );
  }

  if (ink !== undefined && typeof ink !== 'string') {
    return NextResponse.json(
      { error: 'Warna tinta tidak valid.' },
      { status: 400 },
    );
  }

  if (featured !== undefined && typeof featured !== 'boolean') {
    return NextResponse.json(
      { error: 'Status featured tidak valid.' },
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
    if (err instanceof YearbookValidationError || (err instanceof Error && err.name === 'YearbookValidationError')) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : 'Gagal membuat buku tahunan.';
    const status = message.includes('sudah ada') ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
