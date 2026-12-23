import { NextRequest } from 'next/server';
import {
  adminErrorResponse,
  adminJson,
  adminUnauthorized,
  parseAdminJsonBody,
} from '@/lib/admin-http';
import { getAdminIdentity } from '@/lib/auth';
import { createAdminArticle, isArticlesListIndexable, listAdminArticles } from '@/lib/articles-admin';
import { buildArticleIndexNowUrls, notifyIndexNow } from '@/lib/indexnow';
import { revalidateOnSuccess } from '@/lib/public-revalidation';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await getAdminIdentity())) {
    return adminUnauthorized();
  }

  try {
    const articles = await listAdminArticles();
    return adminJson(articles);
  } catch (error) {
    return adminErrorResponse(error, 'Gagal mengambil data artikel.');
  }
}

async function handlePOST(req: NextRequest) {
  if (!(await getAdminIdentity())) {
    return adminUnauthorized();
  }

  const parsed = await parseAdminJsonBody(req);
  if ('error' in parsed) return parsed.error;

  try {
    const created = await createAdminArticle(parsed.data);
    notifyIndexNow(async () =>
      buildArticleIndexNowUrls({
        after: created,
        listIndexable: await isArticlesListIndexable().catch(() => false),
      }),
    );
    return adminJson(created, 201);
  } catch (error) {
    return adminErrorResponse(error, 'Gagal menyimpan artikel baru.');
  }
}

export const POST = revalidateOnSuccess(handlePOST);
