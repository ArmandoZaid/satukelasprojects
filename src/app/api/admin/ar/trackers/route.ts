import { arApiError, readArJson } from '@/lib/ar-api-response';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getArTrackers, createArTracker } from '@/lib/ar-management';

export async function GET() {
  const admin = await getAdminIdentity();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
  }

  try {
    const trackers = await getArTrackers();
    return NextResponse.json(trackers, { status: 200 });
  } catch (err: unknown) {
    return arApiError(err);
  }
}

export async function POST(req: NextRequest) {
  const admin = await getAdminIdentity();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
  }

  try {
    const body = await readArJson(req);
    const created = await createArTracker(body);
    return NextResponse.json(created, { status: 201 });
  } catch (err: unknown) {
    return arApiError(err);
  }
}
