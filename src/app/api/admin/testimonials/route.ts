import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { notifyIndexNow } from '@/lib/indexnow';
import { revalidateOnSuccess, withPrivateNoStore } from '@/lib/public-revalidation';
import { createAdminTestimonial, listAdminTestimonials } from '@/lib/testimonials-admin';

export const dynamic = 'force-dynamic';

async function handleGET(_req?: NextRequest) {
  void _req;
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 }
    );
  }

  try {
    const testimonials = await listAdminTestimonials();
    return NextResponse.json(testimonials);
  } catch (err) {
    console.error('Gagal mengambil data testimoni.', err);
    return NextResponse.json({ error: 'Gagal mengambil data testimoni.' }, { status: 500 });
  }
}

async function handlePOST(req: NextRequest) {
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const payload: unknown = await req.json();
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return NextResponse.json({ error: 'Payload harus berupa objek JSON.' }, { status: 400 });
    }
    body = payload as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Payload JSON tidak valid.' },
      { status: 400 }
    );
  }

  const { author, role, school, quote, rating, year, avatar } = body;

  if (!author || typeof author !== 'string' || !author.trim()) {
    return NextResponse.json({ error: 'Nama klien/penulis wajib diisi.' }, { status: 400 });
  }

  if (!role || typeof role !== 'string' || !role.trim()) {
    return NextResponse.json({ error: 'Peran atau jabatan wajib diisi.' }, { status: 400 });
  }

  if (!school || typeof school !== 'string' || !school.trim()) {
    return NextResponse.json({ error: 'Nama sekolah wajib diisi.' }, { status: 400 });
  }

  if (!quote || typeof quote !== 'string' || !quote.trim()) {
    return NextResponse.json({ error: 'Isi kutipan ulasan wajib diisi.' }, { status: 400 });
  }

  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    return NextResponse.json({ error: 'Rating harus berupa angka antara 1 sampai 5.' }, { status: 400 });
  }

  const numericYear = Number(year);
  if (!numericYear || numericYear < 2000 || numericYear > 2100) {
    return NextResponse.json({ error: 'Tahun ulasan tidak valid.' }, { status: 400 });
  }

  const avatarUrl = typeof avatar === 'string' && avatar.trim() 
    ? avatar.trim() 
    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop';

  try {
    const created = await createAdminTestimonial({
      author: author.trim(),
      role: role.trim(),
      school: school.trim(),
      quote: quote.trim(),
      rating: Math.round(numericRating),
      year: Math.round(numericYear),
      avatar: avatarUrl,
    });

    notifyIndexNow(['/']);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error('Gagal menyimpan testimoni baru.', err);
    return NextResponse.json({ error: 'Gagal menyimpan testimoni baru.' }, { status: 500 });
  }
}

export const GET = withPrivateNoStore(handleGET);
export const POST = withPrivateNoStore(revalidateOnSuccess(handlePOST));
