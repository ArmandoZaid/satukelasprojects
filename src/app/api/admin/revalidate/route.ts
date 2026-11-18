import { NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { revalidatePublicContent } from '@/lib/public-revalidation';

export const dynamic = 'force-dynamic';

// Dipanggil Admin CMS setelah menyimpan konten langsung ke Supabase dari
// browser, agar halaman publik yang di-cache segera dirender ulang.
export async function POST() {
  if (!(await getAdminIdentity())) {
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  }
  revalidatePublicContent();
  return NextResponse.json({ ok: true });
}
