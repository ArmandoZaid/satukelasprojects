import { NextResponse, type NextRequest } from 'next/server';
import { resolveIndexNowKeyFile } from '@/lib/indexnow-key';

/**
 * Menyajikan file verifikasi IndexNow di `/{INDEXNOW_KEY}.txt`. Hanya path yang
 * persis sama dengan key aktif yang dijawab; path `.txt` lain (robots.txt,
 * llms.txt, file `public/`) diteruskan ke routing biasa tanpa perubahan.
 */
export function proxy(request: NextRequest) {
  return resolveIndexNowKeyFile(request.nextUrl.pathname) ?? NextResponse.next();
}

export const config = {
  matcher: ['/:file([A-Za-z0-9-]+\.txt)'],
};
