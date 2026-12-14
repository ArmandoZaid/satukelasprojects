import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { PortfolioAdminError } from '@/lib/portfolio-admin';

// Helper bersama route `/api/admin/portfolio/**`. Respons diberi
// `Cache-Control: private, no-store` oleh `withPrivateNoStore` di tiap route.


export async function requireAdmin(): Promise<NextResponse | null> {
  if (await getAdminIdentity()) return null;
  return NextResponse.json({ error: 'Sesi admin tidak valid atau telah berakhir.' }, { status: 401 });
}

export async function readJson(request: NextRequest): Promise<{ body: unknown } | { error: NextResponse }> {
  try {
    return { body: await request.json() };
  } catch {
    return { error: NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 }) };
  }
}

export function portfolioErrorResponse(error: unknown, fallback: string): NextResponse {
  if (error instanceof PortfolioAdminError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(fallback, error);
  return NextResponse.json({ error: fallback }, { status: 502 });
}
