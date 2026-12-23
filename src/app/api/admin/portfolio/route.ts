import { NextRequest, NextResponse } from 'next/server';
import { buildPortfolioIndexNowUrls, notifyIndexNow } from '@/lib/indexnow';
import { createAdminPortfolio, listAdminPortfolio } from '@/lib/portfolio-admin';
import { revalidateAfterMutation, withPrivateNoStore } from '@/lib/public-revalidation';
import { portfolioErrorResponse, readJson, requireAdmin } from './admin-portfolio-route';

export const dynamic = 'force-dynamic';

/** Daftar admin: semua portofolio termasuk yang disembunyikan. */
export const GET = withPrivateNoStore(async () => {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return NextResponse.json(await listAdminPortfolio());
  } catch (error) {
    return portfolioErrorResponse(error, 'Portofolio gagal dibaca.');
  }
});

/** Buat portofolio baru; `is_hidden` default `false` hanya di sini (insert). */
export const POST = withPrivateNoStore(revalidateAfterMutation(async (request: NextRequest) => {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = await readJson(request);
  if ('error' in parsed) return parsed.error;
  try {
    const item = await createAdminPortfolio(parsed.body);
    notifyIndexNow(buildPortfolioIndexNowUrls({ after: item }));
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (error) {
    return portfolioErrorResponse(error, 'Portofolio gagal disimpan.');
  }
}));
