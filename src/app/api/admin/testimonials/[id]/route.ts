import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { notifyIndexNow } from '@/lib/indexnow';
import type { Testimonial } from '@/types';
import { revalidateOnSuccess, withPrivateNoStore } from '@/lib/public-revalidation';
import {
  deleteAdminTestimonial,
  getAdminTestimonialById,
  updateAdminTestimonial,
} from '@/lib/testimonials-admin';

export const dynamic = 'force-dynamic';

async function handleGET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  try {
    const item = await getAdminTestimonialById(id);
    if (!item) {
      return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (err) {
    console.error('Gagal mengambil data testimoni.', err);
    return NextResponse.json({ error: 'Gagal mengambil data testimoni.' }, { status: 500 });
  }
}

async function handlePUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 }
    );
  }

  const { id } = await context.params;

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

  const updates: Partial<Testimonial> = {};

  if (body.author !== undefined) {
    if (typeof body.author !== 'string' || !body.author.trim()) {
      return NextResponse.json({ error: 'Nama klien/penulis wajib diisi.' }, { status: 400 });
    }
    updates.author = body.author.trim();
  }

  if (body.role !== undefined) {
    if (typeof body.role !== 'string' || !body.role.trim()) {
      return NextResponse.json({ error: 'Peran atau jabatan wajib diisi.' }, { status: 400 });
    }
    updates.role = body.role.trim();
  }

  if (body.school !== undefined) {
    if (typeof body.school !== 'string' || !body.school.trim()) {
      return NextResponse.json({ error: 'Nama sekolah wajib diisi.' }, { status: 400 });
    }
    updates.school = body.school.trim();
  }

  if (body.quote !== undefined) {
    if (typeof body.quote !== 'string' || !body.quote.trim()) {
      return NextResponse.json({ error: 'Isi kutipan ulasan wajib diisi.' }, { status: 400 });
    }
    updates.quote = body.quote.trim();
  }

  if (body.rating !== undefined) {
    const numericRating = Number(body.rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return NextResponse.json({ error: 'Rating harus berupa angka antara 1 sampai 5.' }, { status: 400 });
    }
    updates.rating = Math.round(numericRating);
  }

  if (body.year !== undefined) {
    const numericYear = Number(body.year);
    if (!numericYear || numericYear < 2000 || numericYear > 2100) {
      return NextResponse.json({ error: 'Tahun ulasan tidak valid.' }, { status: 400 });
    }
    updates.year = Math.round(numericYear);
  }

  if (body.avatar !== undefined) {
    if (typeof body.avatar === 'string' && body.avatar.trim()) {
      updates.avatar = body.avatar.trim();
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'Tidak ada perubahan testimoni yang valid.' }, { status: 400 });
  }

  try {
    const { updated, changed } = await updateAdminTestimonial(id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 });
    }
    if (changed) {
      notifyIndexNow(['/']);
    }
    return NextResponse.json({ success: true, message: 'Testimoni berhasil diperbarui.' });
  } catch (err) {
    console.error('Gagal memperbarui testimoni.', err);
    return NextResponse.json({ error: 'Gagal memperbarui testimoni.' }, { status: 500 });
  }
}

async function handleDELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminSession = await getAdminIdentity();

  if (!adminSession) {
    return NextResponse.json(
      { error: 'Sesi admin tidak valid atau telah berakhir.' },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  try {
    const deleted = await deleteAdminTestimonial(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 });
    }
    notifyIndexNow(['/']);
    return NextResponse.json({ success: true, message: 'Testimoni berhasil dihapus.' });
  } catch (err) {
    console.error('Gagal menghapus testimoni.', err);
    return NextResponse.json({ error: 'Gagal menghapus testimoni.' }, { status: 500 });
  }
}

export const GET = withPrivateNoStore(handleGET);
export const PUT = withPrivateNoStore(revalidateOnSuccess(handlePUT));
export const DELETE = withPrivateNoStore(revalidateOnSuccess(handleDELETE));
