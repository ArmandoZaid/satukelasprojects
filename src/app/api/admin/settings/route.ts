import { NextRequest } from 'next/server';
import {
  adminErrorResponse,
  adminJson,
  adminUnauthorized,
  parseAdminJsonBody,
} from '@/lib/admin-http';
import { getAdminIdentity } from '@/lib/auth';
import { revalidateOnSuccess } from '@/lib/public-revalidation';
import { getAdminSettings, saveAdminSettings } from '@/lib/settings-admin';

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
    const settings = await saveAdminSettings(parsed.data);
    return adminJson({ ok: true, settings });
  } catch (error) {
    return adminErrorResponse(error, 'Gagal menyimpan pengaturan website.');
  }
}

export const PUT = revalidateOnSuccess(handleWrite);
export const PATCH = revalidateOnSuccess(handleWrite);
