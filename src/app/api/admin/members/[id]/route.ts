import { NextRequest, NextResponse } from 'next/server';
import { LOCAL_ADMIN_COOKIE, verifySessionToken, getAdminIdentity } from '@/lib/auth';
import {
  deleteMember,
  getMemberById,
  updateMember,
  type MemberRecord,
} from '@/lib/member-management';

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
  const member = await getMemberById(id);

  if (!member) {
    return NextResponse.json(
      { error: 'Akun member tidak ditemukan.' },
      { status: 404 },
    );
  }

  return NextResponse.json(sanitizeMember(member));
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

  try {
    const updated = await updateMember(id, {
      email: typeof email === 'string' ? email : undefined,
      name: typeof name === 'string' ? name : undefined,
      schoolId: typeof schoolId === 'string' ? schoolId : undefined,
      schoolName: typeof schoolName === 'string' ? schoolName : undefined,
      role: role as 'student' | 'committee' | 'school_admin' | undefined,
      password: typeof password === 'string' && password.length >= 6 ? password : undefined,
      assignedYearbookIds: Array.isArray(assignedYearbookIds) ? (assignedYearbookIds as string[]) : undefined,
      isActive: typeof isActive === 'boolean' ? isActive : undefined,
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Akun member tidak ditemukan.' },
        { status: 404 },
      );
    }

    return NextResponse.json(sanitizeMember(updated));
  } catch {
    return NextResponse.json(
      { error: 'Gagal memperbarui akun member.' },
      { status: 500 },
    );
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
