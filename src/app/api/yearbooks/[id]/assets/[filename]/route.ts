import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getMemberSession } from '@/lib/member-auth';
import { getYearbookById } from '@/lib/yearbook-management';
import { isSafeYearbookAssetBookId, isSafeYearbookAssetFilename, readYearbookAsset } from '@/lib/yearbook-assets';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const HEADERS = { 'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff' };

function notFound() {
  return NextResponse.json({ error: 'Gambar buku tahunan tidak ditemukan.' }, { status: 404, headers: HEADERS });
}

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string; filename: string }> }) {
  let admin = false;
  try {
    admin = Boolean(await getAdminIdentity());
    const { id, filename } = await context.params;
    if (!isSafeYearbookAssetBookId(id) || !isSafeYearbookAssetFilename(filename)) return notFound();
    const member = admin ? null : await getMemberSession();
    if (!admin && !member) return notFound();
    const book = await getYearbookById(id);
    if (!book) return notFound();
    if (!admin) {
      const url = `/api/yearbooks/${encodeURIComponent(id)}/assets/${filename}`;
      const referenced = book.coverImage === url || book.pages.some((page) => page.photos?.some((photo) => photo.src === url));
      if (!member || !book.isPublished || member.schoolId !== book.schoolId || !member.assignedYearbookIds?.includes(id) || !referenced) {
        return notFound();
      }
    }
    const asset = await readYearbookAsset(id, filename);
    if (!asset) return notFound();
    return new NextResponse(new Uint8Array(asset.bytes), { headers: { ...HEADERS, 'Content-Type': asset.contentType } });
  } catch {
    return admin
      ? NextResponse.json({ error: 'Penyimpanan gambar privat sementara tidak tersedia.' }, { status: 500, headers: HEADERS })
      : notFound();
  }
}
