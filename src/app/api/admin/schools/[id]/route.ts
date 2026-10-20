import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getSchoolByIdAsync, updateSchool, deleteSchool, validateSchoolInput, SchoolError } from '@/lib/schools';

type SchoolContext = { params: Promise<{ id: string }> };
export const dynamic = 'force-dynamic';

function schoolFailure(error: unknown, fallback: string) {
  return NextResponse.json(
    { error: error instanceof SchoolError ? error.message : fallback },
    { status: error instanceof SchoolError ? error.status : 500 },
  );
}

export async function GET(_req: NextRequest, context: SchoolContext) {
  try {
    if (!await getAdminIdentity()) {
      return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
    }
    const { id } = await context.params;
    const item = await getSchoolByIdAsync(id);
    if (!item) throw new SchoolError('Sekolah tidak ditemukan.', 404);
    return NextResponse.json(item);
  } catch (error) {
    return schoolFailure(error, 'Gagal mengambil data sekolah.');
  }
}

export async function PUT(req: NextRequest, context: SchoolContext) {
  try {
    if (!await getAdminIdentity()) {
      return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
    }
    const { id } = await context.params;
    let payload: unknown;
    try { payload = await req.json(); }
    catch { throw new SchoolError('Payload JSON tidak valid.'); }
    const updates = validateSchoolInput(payload, true);
    const updated = await updateSchool(id, updates);
    return NextResponse.json({ success: true, message: 'Data sekolah berhasil diperbarui.', data: updated });
  } catch (error) {
    return schoolFailure(error, 'Gagal memperbarui data sekolah.');
  }
}

export async function DELETE(_req: NextRequest, context: SchoolContext) {
  try {
    if (!await getAdminIdentity()) {
      return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
    }
    const { id } = await context.params;
    return NextResponse.json(await deleteSchool(id));
  } catch (error) {
    return schoolFailure(error, 'Gagal menghapus sekolah.');
  }
}

