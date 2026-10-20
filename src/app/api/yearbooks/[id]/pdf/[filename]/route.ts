import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getMemberSession } from '@/lib/member-auth';
import { getYearbookById } from '@/lib/yearbook-management';
import { isSafeYearbookPdfBookId, isSafeYearbookPdfFilename, readYearbookPdf } from '@/lib/yearbook-pdf';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  Vary: 'Cookie',
  'X-Content-Type-Options': 'nosniff',
};

function notFound() {
  return NextResponse.json({ error: 'Dokumen PDF buku tahunan tidak ditemukan.' }, { status: 404, headers: HEADERS });
}

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string; filename: string }> }) {
  let admin = false;
  try {
    admin = Boolean(await getAdminIdentity());
    const { id, filename } = await context.params;
    if (!isSafeYearbookPdfBookId(id) || !isSafeYearbookPdfFilename(filename)) return notFound();

    const member = admin ? null : await getMemberSession();
    if (!admin && !member) return notFound();

    const book = await getYearbookById(id);
    if (!book || !book.pdf) return notFound();

    const expectedUrl = `/api/yearbooks/${encodeURIComponent(id)}/pdf/${filename}`;
    if (book.pdf.filename !== filename || book.pdf.url !== expectedUrl) return notFound();

    if (!admin) {
      if (!member || !book.isPublished || member.schoolId !== book.schoolId || !member.assignedYearbookIds?.includes(id)) {
        return notFound();
      }
    }

    const pdfBytes = await readYearbookPdf(id, filename);
    if (!pdfBytes) return notFound();

    return new NextResponse(new Uint8Array(pdfBytes), {
      headers: {
        ...HEADERS,
        'Content-Type': 'application/pdf',
      },
    });
  } catch {
    return admin
      ? NextResponse.json({ error: 'Penyimpanan PDF privat sementara tidak tersedia.' }, { status: 500, headers: HEADERS })
      : notFound();
  }
}
