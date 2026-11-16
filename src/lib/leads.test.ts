import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { createLead, LeadError, listLeads, removeLead, setLeadStatus, validateLeadInput } from './leads';

vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: vi.fn(() => false),
  createAdminServiceClient: vi.fn(() => null),
}));

const validInput = {
  name: 'Nabila',
  school_name: 'SMAN 5 Surabaya',
  role: 'Ketua Panitia BTS',
  whatsapp: '0812-3456-7890',
  email: 'nabila@sekolah.sch.id',
  service_interest: 'buku-tahunan-sekolah-ar',
  estimated_graduates: 320,
  budget_range: 'Rp100-150 juta',
  notes: 'Ingin tema retro.',
};

type QueryResult = { data: unknown; error: unknown };

function mockCloud(results: { insert?: QueryResult; select?: QueryResult; update?: QueryResult; delete?: QueryResult }) {
  const calls = { insert: vi.fn(), update: vi.fn(), delete: vi.fn(), eq: vi.fn() };
  const client = {
    from: vi.fn(() => ({
      insert: (row: unknown) => {
        calls.insert(row);
        return { select: () => Promise.resolve(results.insert) };
      },
      select: () => ({ order: () => Promise.resolve(results.select) }),
      update: (patch: unknown) => {
        calls.update(patch);
        return { eq: (_col: string, id: string) => { calls.eq(id); return { select: () => Promise.resolve(results.update) }; } };
      },
      delete: () => {
        calls.delete();
        return { eq: (_col: string, id: string) => { calls.eq(id); return { select: () => Promise.resolve(results.delete) }; } };
      },
    })),
  };
  vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
  vi.mocked(createAdminServiceClient).mockReturnValue(client as unknown as ReturnType<typeof createAdminServiceClient>);
  return calls;
}

let tempDir = '';

beforeEach(async () => {
  vi.mocked(isServerSupabaseConfigured).mockReturnValue(false);
  vi.mocked(createAdminServiceClient).mockReturnValue(null);
  tempDir = await mkdtemp(join(tmpdir(), 'satukelas-leads-test-'));
  process.env.SATUKELAS_LOCAL_DATA_DIR = tempDir;
});

afterEach(async () => {
  delete process.env.SATUKELAS_LOCAL_DATA_DIR;
  await rm(tempDir, { recursive: true, force: true });
  vi.clearAllMocks();
});

describe('validateLeadInput', () => {
  it('trims and accepts a valid submission', () => {
    expect(validateLeadInput({ ...validInput, name: '  Nabila  ', estimated_graduates: '320' })).toMatchObject({
      name: 'Nabila',
      estimated_graduates: 320,
    });
  });

  it.each([
    ['name', { name: '' }, 'Nama lengkap wajib diisi.'],
    ['school', { school_name: '   ' }, 'Asal sekolah wajib diisi.'],
    ['role', { role: undefined }, 'Peran wajib diisi.'],
    ['whatsapp', { whatsapp: undefined }, 'Nomor WhatsApp wajib diisi.'],
    ['whatsapp letters', { whatsapp: 'hubungi saya' }, 'Nomor WhatsApp tidak valid.'],
    ['whatsapp too short', { whatsapp: '0812' }, 'Nomor WhatsApp tidak valid.'],
    ['long name', { name: 'a'.repeat(101) }, 'Nama lengkap maksimal 100 karakter.'],
    ['long notes', { notes: 'a'.repeat(2001) }, 'Catatan maksimal 2000 karakter.'],
    ['email', { email: 'bukan-email' }, 'Format email tidak valid.'],
    ['graduates', { estimated_graduates: -3 }, 'Estimasi jumlah siswa harus bilangan bulat 1–100000.'],
  ])('rejects invalid %s', (_label, override, message) => {
    expect(() => validateLeadInput({ ...validInput, ...override })).toThrow(new LeadError(message));
  });

  it('rejects non-object payloads', () => {
    expect(() => validateLeadInput(['x'])).toThrow(LeadError);
    expect(() => validateLeadInput(null)).toThrow(LeadError);
  });

  it('drops unknown fields such as client-supplied id or status', () => {
    const parsed = validateLeadInput({ ...validInput, id: 'evil', status: 'closed', created_at: '1999' });
    expect(parsed).not.toHaveProperty('id');
    expect(parsed).not.toHaveProperty('status');
    expect(parsed).not.toHaveProperty('created_at');
  });
});

describe('local lead store', () => {
  it('returns [] (not demo data) when no lead has been stored', async () => {
    await expect(listLeads()).resolves.toEqual([]);
  });

  it('stores leads in the server JSON store with server-generated id and timestamp', async () => {
    const lead = await createLead(validInput);
    expect(lead.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(lead.status).toBe('new');
    expect(Number.isNaN(Date.parse(lead.created_at))).toBe(false);

    const stored = JSON.parse(await readFile(join(tempDir, 'leads.json'), 'utf8'));
    expect(stored).toEqual([lead]);
    await expect(listLeads()).resolves.toEqual([lead]);
  });

  it('updates status and deletes leads, reporting missing ids as 404', async () => {
    const lead = await createLead(validInput);
    await setLeadStatus(lead.id, 'contacted');
    expect((await listLeads())[0].status).toBe('contacted');

    await expect(setLeadStatus('missing', 'closed')).rejects.toMatchObject({ status: 404 });
    await expect(removeLead('missing')).rejects.toMatchObject({ status: 404 });

    await removeLead(lead.id);
    await expect(listLeads()).resolves.toEqual([]);
  });
});

describe('cloud lead store', () => {
  it('inserts through the service client and returns the lead on success', async () => {
    const insert = vi.fn();
    vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
    // Echo back the generated id, as Supabase does with `.select('id')`.
    vi.mocked(createAdminServiceClient).mockReturnValue({
      from: () => ({
        insert: (row: { id: string }) => {
          insert(row);
          return { select: () => Promise.resolve({ data: [{ id: row.id }], error: null }) };
        },
      }),
    } as unknown as ReturnType<typeof createAdminServiceClient>);

    const lead = await createLead(validInput);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ id: lead.id, status: 'new', name: 'Nabila' }));
    await expect(readFile(join(tempDir, 'leads.json'), 'utf8')).rejects.toThrow();
  });

  it('throws when the insert fails and never writes locally', async () => {
    mockCloud({ insert: { data: null, error: { message: 'new row violates row-level security policy' } } });
    await expect(createLead(validInput)).rejects.toThrow('Gagal menyimpan formulir konsultasi.');
    await expect(readFile(join(tempDir, 'leads.json'), 'utf8')).rejects.toThrow();
  });

  it('fails closed when cloud is configured but the service client is missing', async () => {
    vi.mocked(isServerSupabaseConfigured).mockReturnValue(true);
    vi.mocked(createAdminServiceClient).mockReturnValue(null);
    await expect(createLead(validInput)).rejects.toThrow('belum dikonfigurasi');
    await expect(listLeads()).rejects.toThrow('belum dikonfigurasi');
  });

  it('returns [] for an empty table instead of demo leads', async () => {
    mockCloud({ select: { data: [], error: null } });
    await expect(listLeads()).resolves.toEqual([]);
  });

  it('throws an explicit error when listing fails', async () => {
    mockCloud({ select: { data: null, error: { message: 'timeout' } } });
    await expect(listLeads()).rejects.toThrow('Gagal mengambil data formulir konsultasi.');
  });

  it('updates and deletes through the service client', async () => {
    const calls = mockCloud({
      update: { data: [{ id: 'lead-1' }], error: null },
      delete: { data: [{ id: 'lead-1' }], error: null },
    });
    await setLeadStatus('lead-1', 'negotiation');
    await removeLead('lead-1');
    expect(calls.update).toHaveBeenCalledWith({ status: 'negotiation' });
    expect(calls.delete).toHaveBeenCalled();
  });

  it('distinguishes missing rows (404) from cloud errors', async () => {
    mockCloud({ update: { data: [], error: null }, delete: { data: null, error: { message: 'down' } } });
    await expect(setLeadStatus('lead-x', 'closed')).rejects.toMatchObject({ status: 404 });
    await expect(removeLead('lead-x')).rejects.toThrow('Gagal menghapus formulir konsultasi.');
  });
});
