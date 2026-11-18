import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NextRequest } from 'next/server';
import { createAdminServiceClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import { leadRateLimiter, LEAD_RATE_LIMIT } from '@/lib/lead-rate-limit';
import { POST } from './route';

vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: vi.fn(() => false),
  createAdminServiceClient: vi.fn(() => null),
}));

const validLead = {
  name: 'Nabila',
  school_name: 'SMAN 5 Surabaya',
  role: 'Ketua Panitia BTS',
  whatsapp: '081234567890',
  service_interest: 'buku-tahunan-sekolah-ar',
  notes: '',
};

function request(body: unknown, ip = '203.0.113.10') {
  return new NextRequest('http://localhost/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function storedLeads() {
  try {
    return JSON.parse(await readFile(join(tempDir, 'leads.json'), 'utf8'));
  } catch {
    return [];
  }
}

let tempDir = '';

beforeEach(async () => {
  leadRateLimiter.reset();
  vi.mocked(isServerSupabaseConfigured).mockReturnValue(false);
  vi.mocked(createAdminServiceClient).mockReturnValue(null);
  tempDir = await mkdtemp(join(tmpdir(), 'satukelas-leads-route-'));
  process.env.SATUKELAS_LOCAL_DATA_DIR = tempDir;
});

afterEach(async () => {
  delete process.env.SATUKELAS_LOCAL_DATA_DIR;
  await rm(tempDir, { recursive: true, force: true });
  vi.clearAllMocks();
});

describe('POST /api/leads', () => {
  it('stores a valid lead and returns 201', async () => {
    const response = await POST(request({ ...validLead, website: '', id: 'client-id', status: 'closed' }));
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);

    const leads = await storedLeads();
    expect(leads).toHaveLength(1);
    expect(leads[0]).toMatchObject({ id: body.id, name: 'Nabila', status: 'new' });
    expect(leads[0]).not.toHaveProperty('website');
  });

  it('returns 500 with the form error message when the cloud insert fails', async () => {
    vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
    vi.mocked(createAdminServiceClient).mockReturnValue({
      from: () => ({ insert: () => ({ select: () => Promise.resolve({ data: null, error: { message: 'RLS' } }) }) }),
    } as unknown as ReturnType<typeof createAdminServiceClient>);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await POST(request(validLead));
    expect(response.status).toBe(500);
    expect((await response.json()).error).toMatch(/^Formulir belum terkirim/);
    expect(await storedLeads()).toEqual([]);
  });

  it('silently accepts but discards submissions that fill the honeypot', async () => {
    const response = await POST(request({ ...validLead, website: 'https://spam.example' }));
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ success: true });
    expect(await storedLeads()).toEqual([]);
  });

  it('rejects invalid fields with 400', async () => {
    const response = await POST(request({ ...validLead, whatsapp: '' }));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe('Nomor WhatsApp wajib diisi.');

    const longName = await POST(request({ ...validLead, name: 'x'.repeat(500) }));
    expect(longName.status).toBe(400);

    const badJson = await POST(request('{not json'));
    expect(badJson.status).toBe(400);
    expect(await storedLeads()).toEqual([]);
  });

  it('rate limits per IP with 429 and Retry-After', async () => {
    for (let i = 0; i < LEAD_RATE_LIMIT.limit; i += 1) {
      expect((await POST(request(validLead))).status).toBe(201);
    }
    const blocked = await POST(request(validLead));
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('Retry-After'))).toBeGreaterThan(0);
    expect(await storedLeads()).toHaveLength(LEAD_RATE_LIMIT.limit);

    // Another visitor is unaffected.
    expect((await POST(request(validLead, '198.51.100.20'))).status).toBe(201);
  });
});
