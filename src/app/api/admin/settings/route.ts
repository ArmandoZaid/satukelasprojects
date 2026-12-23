import { NextRequest } from 'next/server';
import {
  adminErrorResponse,
  adminJson,
  adminUnauthorized,
  parseAdminJsonBody,
} from '@/lib/admin-http';
import { isArticlesListIndexable } from '@/lib/articles-admin';
import { getAdminIdentity } from '@/lib/auth';
import { buildPublicPagesIndexNowUrls, notifyIndexNow } from '@/lib/indexnow';
import { revalidateOnSuccess } from '@/lib/public-revalidation';
import { getAdminSettings, saveAdminSettingsWithMeta } from '@/lib/settings-admin';

const SETTINGS_PUBLIC_PATHS = [
  '/',
  '/services',
  '/portfolio',
  '/articles',
  '/about',
  '/contact',
  '/ar-demo',
] as const;

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await getAdminIdentity())) {
    return adminUnauthorized();
  }

  try {
    const settings = await getAdminSettings();
    return adminJson(settings);
  } catch (error) {
    return adminErrorResponse(error, 'Gagal mengambil pengaturan website.');
  }
}

async function handleWrite(req: NextRequest) {
  if (!(await getAdminIdentity())) {
    return adminUnauthorized();
  }

  const parsed = await parseAdminJsonBody(req);
  if ('error' in parsed) return parsed.error;

  try {
    const { settings, changed } = await saveAdminSettingsWithMeta(parsed.data);
    if (changed) {
      // `/articles` di-noindex selama belum ada artikel terbit; jangan dikirim.
      notifyIndexNow(async () => {
        const articlesIndexable = await isArticlesListIndexable().catch(() => false);
        return buildPublicPagesIndexNowUrls(
          SETTINGS_PUBLIC_PATHS.filter((path) => path !== '/articles' || articlesIndexable),
        );
      });
    }
    return adminJson({ ok: true, settings });
  } catch (error) {
    return adminErrorResponse(error, 'Gagal menyimpan pengaturan website.');
  }
}

export const PUT = revalidateOnSuccess(handleWrite);
export const PATCH = revalidateOnSuccess(handleWrite);
