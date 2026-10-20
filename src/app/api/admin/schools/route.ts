import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getSchools, createSchool, validateSchoolInput, SchoolError } from '@/lib/schools';
import type { CreateSchoolInput } from '@/lib/schools-shared';

export const dynamic = 'force-dynamic';

export async function GET(_req?: NextRequest) {
  void _req;
  try {
    if (!await getAdminIdentity()) {
      return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
    }
    return NextResponse.json(await getSchools());
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data sekolah.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!await getAdminIdentity()) {
      return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
    }
    let payload: unknown;
    try { payload = await req.json(); }
    catch { throw new SchoolError('Payload JSON tidak valid.'); }
    const input = validateSchoolInput(payload) as CreateSchoolInput;
    return NextResponse.json(await createSchool(input), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof SchoolError ? error.message : 'Gagal menambahkan sekolah baru.' },
      { status: error instanceof SchoolError ? error.status : 500 },
    );
  }
}

