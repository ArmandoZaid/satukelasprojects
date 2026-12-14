import { NextRequest, NextResponse } from 'next/server';
import { setAdminPortfolioVisibility } from '@/lib/portfolio-admin';
import { revalidateAfterMutation, withPrivateNoStore } from '@/lib/public-revalidation';
import { portfolioErrorResponse, readJson, requireAdmin } from '../../admin-portfolio-route';

export const dynamic = 'force-dynamic';

/** Aksi visibilitas eksplisit: `{ "hidden": true }` sembunyikan, `{ "hidden": false }` tampilkan kembali. */
export const PUT = withPrivateNoStore(revalidateAfterMutation(async (
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) => {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  const parsed = await readJson(request);
  if ('error' in parsed) return parsed.error;
  try {
    const item = await setAdminPortfolioVisibility(id, parsed.body);
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return portfolioErrorResponse(error, 'Status portofolio gagal disimpan.');
  }
}));
