import { NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { revalidatePublicContent, revalidationReport, withPrivateNoStore } from '@/lib/public-revalidation';

export const dynamic = 'force-dynamic';

// Dipanggil Admin CMS setelah menyimpan konten langsung ke Supabase dari
// browser, agar halaman publik yang di-cache segera dirender ulang. Kegagalan
// invalidasi dilaporkan (500 + revalidationFailed), tidak disamarkan sebagai ok.
export const POST = withPrivateNoStore(async () => {
  if (!(await getAdminIdentity())) {
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  }
  const revalidated = revalidatePublicContent();
  return NextResponse.json({ ok: revalidated, ...revalidationReport(revalidated) }, { status: revalidated ? 200 : 500 });
});
