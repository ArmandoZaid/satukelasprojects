import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { getTestimonials, updateTestimonial, deleteTestimonial } from '@/lib/data-service';
import type { Testimonial } from '@/types';
import { revalidateOnSuccess } from '@/lib/public-revalidation';

export const dynamic = 'force-dynamic';

export async function GET(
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
    const list = await getTestimonials();
    const item = list.find((t) => t.id === id);
    if (!item) {
      return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengambil data testimoni.';
    return NextResponse.json({ error: message }, { status: 500 });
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

  try {
    const updated = await updateTestimonial(id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Testimoni berhasil diperbarui.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memperbarui testimoni.';
    return NextResponse.json({ error: message }, { status: 500 });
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
    const deleted = await deleteTestimonial(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Testimoni berhasil dihapus.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghapus testimoni.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const PUT = revalidateOnSuccess(handlePUT);
export const DELETE = revalidateOnSuccess(handleDELETE);
