import 'server-only';

import { NextRequest, NextResponse } from 'next/server';

export const ADMIN_PRIVATE_NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store',
} as const;

export function adminJson(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: ADMIN_PRIVATE_NO_STORE_HEADERS,
  });
}

export function adminUnauthorized() {
  return adminJson({ error: 'Sesi admin tidak valid atau telah berakhir.' }, 401);
}

export async function parseAdminJsonBody(req: NextRequest): Promise<{ data: unknown } | { error: NextResponse }> {
  try {
    return { data: await req.json() };
  } catch {
    return { error: adminJson({ error: 'Payload JSON tidak valid.' }, 400) };
  }
}

export function adminErrorResponse(error: unknown, fallback: string) {
  if (
    error instanceof Error &&
    'status' in error &&
    typeof (error as { status?: unknown }).status === 'number'
  ) {
    return adminJson({ error: error.message }, (error as { status: number }).status);
  }
  console.error(fallback, error);
  return adminJson({ error: fallback }, 500);
}
