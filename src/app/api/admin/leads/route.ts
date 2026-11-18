import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { listLeads } from '@/lib/leads';

export const dynamic = 'force-dynamic';

export async function GET(_req?: NextRequest) {
  void _req;
  if (!await getAdminIdentity()) {
    return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
  }

  try {
    return NextResponse.json(await listLeads());
  } catch (error) {
    console.error('Gagal mengambil lead', error);
    return NextResponse.json({ error: 'Gagal mengambil data formulir konsultasi.' }, { status: 500 });
  }
}
