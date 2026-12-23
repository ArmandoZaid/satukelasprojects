import { NextRequest, NextResponse } from 'next/server';
import { buildPortfolioIndexNowUrls, notifyIndexNow } from '@/lib/indexnow';
import { deleteAdminPortfolioWithMeta, patchAdminPortfolioWithMeta } from '@/lib/portfolio-admin';
import { revalidateAfterMutation, withPrivateNoStore } from '@/lib/public-revalidation';
import { portfolioErrorResponse, readJson, requireAdmin } from '../admin-portfolio-route';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };

/** Edit metadata per-field satu portofolio. Field yang tidak dikirim (termasuk `is_hidden`) tidak disentuh. */
export const PATCH = withPrivateNoStore(revalidateAfterMutation(async (request: NextRequest, context: Context) => {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  const parsed = await readJson(request);
  if ('error' in parsed) return parsed.error;
  try {
    const { item, before, after, changed } = await patchAdminPortfolioWithMeta(id, parsed.body);
    if (changed) {
      notifyIndexNow(buildPortfolioIndexNowUrls({ before, after }));
    }
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return portfolioErrorResponse(error, 'Portofolio gagal disimpan.');
  }
}));

export const DELETE = withPrivateNoStore(revalidateAfterMutation(async (_request: NextRequest, context: Context) => {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  try {
    const { removed } = await deleteAdminPortfolioWithMeta(id);
    if (removed) {
      notifyIndexNow(buildPortfolioIndexNowUrls({ before: removed }));
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return portfolioErrorResponse(error, 'Portofolio gagal dihapus.');
  }
}));
