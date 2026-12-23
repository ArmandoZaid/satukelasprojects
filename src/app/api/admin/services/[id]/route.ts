import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { buildServiceIndexNowUrls, notifyIndexNow } from '@/lib/indexnow';
import { revalidateOnSuccess } from '@/lib/public-revalidation';
import {
  deleteAdminService,
  ServiceAdminError,
  updateAdminService,
} from '@/lib/services-admin';

export const dynamic = 'force-dynamic';

const UNAUTHORIZED = { error: 'Sesi admin tidak valid atau telah berakhir.' };

function errorResponse(error: unknown, fallback: string) {
  if (error instanceof ServiceAdminError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(fallback, error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}

async function handlePATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminIdentity())) {
    return NextResponse.json(UNAUTHORIZED, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  try {
    const result = await updateAdminService(id, body);
    if (result.changed && result.publicChanged) {
      notifyIndexNow(buildServiceIndexNowUrls({ before: result.before, after: result.after }));
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error, 'Gagal memperbarui layanan.');
  }
}

async function handleDELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminIdentity())) {
    return NextResponse.json(UNAUTHORIZED, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const removed = await deleteAdminService(id);
    if (removed) {
      notifyIndexNow(buildServiceIndexNowUrls({ before: removed }));
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error, 'Gagal menghapus layanan.');
  }
}

export const PATCH = revalidateOnSuccess(handlePATCH);
export const DELETE = revalidateOnSuccess(handleDELETE);
