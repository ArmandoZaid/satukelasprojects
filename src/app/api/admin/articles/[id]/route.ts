import { NextRequest } from 'next/server';
import {
  adminErrorResponse,
  adminJson,
  adminUnauthorized,
  parseAdminJsonBody,
} from '@/lib/admin-http';
import { getAdminIdentity } from '@/lib/auth';
import {
  deleteAdminArticle,
  getAdminArticleById,
  updateAdminArticle,
} from '@/lib/articles-admin';
import { revalidateOnSuccess } from '@/lib/public-revalidation';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminIdentity())) {
    return adminUnauthorized();
  }

  const { id } = await context.params;
  try {
    const article = await getAdminArticleById(id);
    return adminJson(article);
  } catch (error) {
    return adminErrorResponse(error, 'Gagal mengambil detail artikel.');
  }
}

async function handleUpdate(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminIdentity())) {
    return adminUnauthorized();
  }

  const { id } = await context.params;
  const parsed = await parseAdminJsonBody(req);
  if ('error' in parsed) return parsed.error;

  try {
    await updateAdminArticle(id, parsed.data);
    return adminJson({ ok: true });
  } catch (error) {
    return adminErrorResponse(error, 'Gagal memperbarui artikel.');
  }
}

async function handleDELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminIdentity())) {
    return adminUnauthorized();
  }

  const { id } = await context.params;
  try {
    await deleteAdminArticle(id);
    return adminJson({ ok: true });
  } catch (error) {
    return adminErrorResponse(error, 'Gagal menghapus artikel.');
  }
}

export const PATCH = revalidateOnSuccess(handleUpdate);
export const PUT = revalidateOnSuccess(handleUpdate);
export const DELETE = revalidateOnSuccess(handleDELETE);
