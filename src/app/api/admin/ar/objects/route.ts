import { arApiError, readArJson } from '@/lib/ar-api-response';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getArObjects, createArObject } from '@/lib/ar-management';

export async function GET(req: NextRequest) {
  const admin = await getAdminIdentity();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const trackerId = searchParams.get('tracker_id') || undefined;

  try {
    const objects = await getArObjects(trackerId);
    return NextResponse.json(objects, { status: 200 });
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
    const created = await createArObject(body);
    return NextResponse.json(created, { status: 201 });
  } catch (err: unknown) {
    return arApiError(err);
  }
}
