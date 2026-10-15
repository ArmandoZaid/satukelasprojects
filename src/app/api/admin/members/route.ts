import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { createMember, getMembers, MemberValidationError, normalizeMemberYearbookIds, type MemberRecord } from '@/lib/member-management';

export const dynamic = 'force-dynamic';

function sanitizeMember(member: MemberRecord) {
  const { password_hash: _hash, ...rest } = member;
  void _hash;
  return rest;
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
    const members = await getMembers();
    return NextResponse.json(members.map(sanitizeMember));
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengambil data akun member.' },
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

  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return NextResponse.json(
      { error: 'Email member tidak valid.' },
      { status: 400 },
    );
  }

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json(
      { error: 'Nama member wajib diisi.' },
      { status: 400 },
    );
  }

  if (!schoolId || typeof schoolId !== 'string' || schoolId.trim().length === 0) {
    return NextResponse.json(
      { error: 'ID sekolah wajib diisi.' },
      { status: 400 },
    );
  }

  if (!schoolName || typeof schoolName !== 'string' || schoolName.trim().length === 0) {
    return NextResponse.json(
      { error: 'Nama sekolah wajib diisi.' },
      { status: 400 },
    );
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return NextResponse.json(
      { error: 'Kata sandi minimal 6 karakter.' },
      { status: 400 },
    );
  }

  if (role !== undefined && !['student', 'committee', 'school_admin'].includes(String(role))) {
    return NextResponse.json({ error: 'Peran member tidak valid.' }, { status: 400 });
  }
  if (isActive !== undefined && typeof isActive !== 'boolean') {
    return NextResponse.json({ error: 'Status aktif member harus berupa boolean.' }, { status: 400 });
  }

  try {
    const yearbookIds = normalizeMemberYearbookIds(assignedYearbookIds);
    // Check if email already exists
    const existingMembers = await getMembers();
    if (existingMembers.some((m) => m.email.toLowerCase() === email.toLowerCase().trim())) {
      return NextResponse.json(
        { error: 'Email member sudah terdaftar.' },
        { status: 409 },
      );
    }

    const validRole: 'student' | 'committee' | 'school_admin' =
      role === 'student' || role === 'committee' || role === 'school_admin'
        ? role
        : 'student';

    const created = await createMember({
      email,
      name,
      schoolId,
      schoolName,
      role: validRole,
      password,
      assignedYearbookIds: yearbookIds,
      isActive: typeof isActive === 'boolean' ? isActive : true,
    });

    return NextResponse.json(sanitizeMember(created), { status: 201 });
  } catch (err) {
    if (err instanceof MemberValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Gagal membuat akun member baru.' },
      { status: 500 },
    );
  }
}
