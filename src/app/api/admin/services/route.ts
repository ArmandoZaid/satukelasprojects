import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { DEFAULT_SERVICE_STARTING_PRICE } from '@/lib/data/services-seed';
import { buildServiceIndexNowUrls, notifyIndexNow } from '@/lib/indexnow';
import { revalidateOnSuccess } from '@/lib/public-revalidation';
import {
  createAdminService,
  listAdminServices,
  replaceAdminServices,
  ServiceAdminError,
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

export async function GET(req?: NextRequest) {
  if (!(await getAdminIdentity())) {
    return NextResponse.json(UNAUTHORIZED, { status: 401 });
  }

  try {
    const services = await listAdminServices();
    if (req?.nextUrl?.searchParams.get('include') === 'defaults') {
      return NextResponse.json(
        { services, defaults: { starting_price: DEFAULT_SERVICE_STARTING_PRICE } },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return NextResponse.json(services, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return errorResponse(error, 'Gagal mengambil data layanan.');
  }
}

async function handlePOST(req: NextRequest) {
  if (!(await getAdminIdentity())) {
    return NextResponse.json(UNAUTHORIZED, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  try {
    const created = await createAdminService(body);
    notifyIndexNow(buildServiceIndexNowUrls({ after: created }));
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return errorResponse(error, 'Gagal menyimpan layanan baru.');
  }
}

async function handlePUT(req: NextRequest) {
  if (!(await getAdminIdentity())) {
    return NextResponse.json(UNAUTHORIZED, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  try {
    const result = await replaceAdminServices(body);
    if (result.changed && result.affectedUrls.length > 0) {
      notifyIndexNow(result.affectedUrls);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error, 'Gagal menyimpan katalog layanan.');
  }
}

export const POST = revalidateOnSuccess(handlePOST);
export const PUT = revalidateOnSuccess(handlePUT);
