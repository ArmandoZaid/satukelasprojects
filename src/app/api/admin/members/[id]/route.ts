import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import {
  deleteMember,
  getMemberById,
  updateMember,
  MemberValidationError,
  normalizeMemberYearbookIds,
  type MemberRecord,
} from '@/lib/member-management';

export const dynamic = 'force-dynamic';

function sanitizeMember(member: MemberRecord) {
  const { password_hash: _hash, ...rest } = member;
  void _hash;
  return rest;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  try {
    const member = await getMemberById(id);
    if (!member) {
      return NextResponse.json({ error: 'Akun member tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json(sanitizeMember(member));
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data akun member.' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  const { id } = await context.params;

  let body: Record<string, unknown>;
  try {
    const payload: unknown = await req.json();
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return NextResponse.json({ error: 'Payload harus berupa objek JSON.' }, { status: 400 });
    }
    body = payload as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Payload JSON tidak valid.' },
      { status: 400 },
    );
  }

  const { email, name, schoolId, schoolName, role, password, assignedYearbookIds, isActive } = body;

  if (email !== undefined && (typeof email !== 'string' || !email.includes('@'))) {
    return NextResponse.json(
      { error: 'Format email tidak valid.' },
      { status: 400 },
    );
  }

  if (password !== undefined && password !== '' && (typeof password !== 'string' || password.length < 6)) {
    return NextResponse.json(
      { error: 'Kata sandi minimal 6 karakter jika ingin diubah.' },
      { status: 400 },
    );
  }

  for (const field of ['name', 'schoolId', 'schoolName'] as const) {
    if (body[field] !== undefined && (typeof body[field] !== 'string' || !body[field].trim())) {
      return NextResponse.json({ error: 'Nama dan data sekolah member tidak boleh kosong.' }, { status: 400 });
    }
  }
  if (role !== undefined && !['student', 'committee', 'school_admin'].includes(String(role))) {
    return NextResponse.json({ error: 'Peran member tidak valid.' }, { status: 400 });
  }
  if (isActive !== undefined && typeof isActive !== 'boolean') {
    return NextResponse.json({ error: 'Status aktif member harus berupa boolean.' }, { status: 400 });
  }

  try {
    const yearbookIds = assignedYearbookIds === undefined ? undefined : normalizeMemberYearbookIds(assignedYearbookIds);
    const updated = await updateMember(id, {
      email: typeof email === 'string' ? email : undefined,
      name: typeof name === 'string' ? name : undefined,
      schoolId: typeof schoolId === 'string' ? schoolId : undefined,
      schoolName: typeof schoolName === 'string' ? schoolName : undefined,
      role: role as 'student' | 'committee' | 'school_admin' | undefined,
      password: typeof password === 'string' && password.length >= 6 ? password : undefined,
      assignedYearbookIds: yearbookIds,
      isActive: typeof isActive === 'boolean' ? isActive : undefined,
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Akun member tidak ditemukan.' },
        { status: 404 },
      );
    }

    return NextResponse.json(sanitizeMember(updated));
  } catch (err) {
    if (err instanceof MemberValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Gagal memperbarui akun member.' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 },
    );
  }

  const { id } = await context.params;

  try {
    const deleted = await deleteMember(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Akun member tidak ditemukan.' },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, message: 'Akun member berhasil dihapus.' });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menghapus akun member.' },
      { status: 500 },
    );
  }
}
