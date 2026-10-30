import { NextResponse } from 'next/server';
import { isR2Storage, publicR2ObjectType, readR2Object } from '@/lib/r2-storage';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(_request: Request, context: { params: Promise<{ key: string[] }> }) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const missing = () => NextResponse.json({ error: 'Asset tidak ditemukan.' }, { status: 404, headers });
  if (!isR2Storage()) return missing();
  const { key: segments } = await context.params;
  if (segments.length !== 2) return missing();
  const key = segments.join('/');
  const format = publicR2ObjectType(key);
  if (!format) return missing();
  try {
    // Never accepts a bucket parameter or private prefix, even for an admin.
    const bytes = await readR2Object('public', key, format.maxBytes);
    if (!bytes) return missing();
    return new NextResponse(new Uint8Array(bytes), { headers: {
      'Content-Type': format.contentType,
      'Content-Length': String(bytes.length),
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    } });
  } catch {
    return NextResponse.json({ error: 'Penyimpanan asset sementara tidak tersedia.' }, { status: 503, headers });
  }
}
