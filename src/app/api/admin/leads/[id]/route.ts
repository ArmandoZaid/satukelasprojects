import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { isLeadStatus, LeadError, removeLead, setLeadStatus } from '@/lib/leads';

export const dynamic = 'force-dynamic';

const UNAUTHORIZED = { error: 'Sesi admin tidak valid atau telah berakhir.' };

function errorResponse(error: unknown, fallback: string) {
  if (error instanceof LeadError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(fallback, error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!await getAdminIdentity()) return NextResponse.json(UNAUTHORIZED, { status: 401 });

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const status = body && typeof body === 'object' ? (body as Record<string, unknown>).status : undefined;
  if (!isLeadStatus(status)) {
    return NextResponse.json({ error: 'Status formulir tidak valid.' }, { status: 400 });
  }

  try {
    await setLeadStatus(id, status);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error, 'Gagal memperbarui status formulir konsultasi.');
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!await getAdminIdentity()) return NextResponse.json(UNAUTHORIZED, { status: 401 });

  const { id } = await context.params;
  try {
    await removeLead(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error, 'Gagal menghapus formulir konsultasi.');
  }
}
