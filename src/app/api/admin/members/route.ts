import { NextRequest, NextResponse } from 'next/server';
import { LOCAL_ADMIN_COOKIE, verifySessionToken, getAdminIdentity } from '@/lib/auth';
import { createMember, getMembers, type MemberRecord } from '@/lib/member-management';

export const dynamic = 'force-dynamic';

function sanitizeMember(member: MemberRecord) {
  const { password_hash: _hash, ...rest } = member;
  void _hash;
  return rest;
}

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

  try {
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
      assignedYearbookIds: Array.isArray(assignedYearbookIds) ? (assignedYearbookIds as string[]) : [],
      isActive: typeof isActive === 'boolean' ? isActive : true,
    });

    return NextResponse.json(sanitizeMember(created), { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal membuat akun member baru.' },
      { status: 500 },
    );
  }
}
