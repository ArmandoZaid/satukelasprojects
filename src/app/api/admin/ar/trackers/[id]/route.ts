import { arApiError, readArJson } from '@/lib/ar-api-response';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getArTrackerById, updateArTracker, deleteArTracker } from '@/lib/ar-management';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const admin = await getAdminIdentity();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
  }

  const { id } = await params;
  try {
    const tracker = await getArTrackerById(id);
    if (!tracker) {
      return NextResponse.json({ error: `Tracker dengan ID '${id}' tidak ditemukan.` }, { status: 404 });
    }
    return NextResponse.json(tracker, { status: 200 });
  } catch (err: unknown) {
    return arApiError(err);
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  const admin = await getAdminIdentity();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await readArJson(req);
    const updated = await updateArTracker(id, body);
    if (!updated) {
      return NextResponse.json({ error: `Tracker dengan ID '${id}' tidak ditemukan.` }, { status: 404 });
    }
    return NextResponse.json(updated, { status: 200 });
  } catch (err: unknown) {
    return arApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  const admin = await getAdminIdentity();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
  }

  const { id } = await params;
  try {
    const deleted = await deleteArTracker(id);
    if (!deleted) {
      return NextResponse.json({ error: `Tracker dengan ID '${id}' tidak ditemukan atau gagal dihapus.` }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: `Tracker '${id}' dan objek terkait berhasil dihapus.` }, { status: 200 });
  } catch (err: unknown) {
    return arApiError(err);
  }
}
