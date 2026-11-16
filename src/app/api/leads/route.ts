import { NextRequest, NextResponse } from 'next/server';
import { createLead, LeadError, validateLeadInput } from '@/lib/leads';
import { getLeadClientIp, leadRateLimiter } from '@/lib/lead-rate-limit';

export const dynamic = 'force-dynamic';

/** Nama field honeypot di formulir konsultasi. Manusia tidak melihatnya; bot cenderung mengisinya. */
const LEAD_HONEYPOT_FIELD = 'website';

const MAX_BODY_BYTES = 16 * 1024;

export async function POST(req: NextRequest) {
  const limit = leadRateLimiter.check(getLeadClientIp(req.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Terlalu banyak pengiriman formulir. Coba lagi beberapa menit lagi.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    );
  }

  let payload: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Isi formulir terlalu besar.' }, { status: 413 });
    }
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const honeypot = (payload as Record<string, unknown>)[LEAD_HONEYPOT_FIELD];
    if (typeof honeypot === 'string' ? honeypot.trim() !== '' : honeypot !== undefined && honeypot !== null) {
      // Bot terdeteksi: balas seolah berhasil, tetapi tidak disimpan.
      return NextResponse.json({ success: true }, { status: 201 });
    }
  }

  try {
    const lead = await createLead(validateLeadInput(payload));
    return NextResponse.json({ success: true, id: lead.id, created_at: lead.created_at }, { status: 201 });
  } catch (error) {
    if (error instanceof LeadError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Gagal menyimpan lead', error);
    return NextResponse.json(
      { error: 'Formulir belum terkirim. Coba kembali atau lanjutkan melalui WhatsApp.' },
      { status: 500 },
    );
  }
}
