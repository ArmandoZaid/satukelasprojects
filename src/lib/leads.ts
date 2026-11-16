import 'server-only';

import type { Lead } from '@/types';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { readLocalContent, writeLocalContent } from './local-content-store';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

/**
 * Lapisan data lead (formulir konsultasi) yang hanya berjalan di server.
 *
 * Mode cloud memakai service client Supabase dan selalu memeriksa `error`.
 * Kegagalan cloud dilempar sebagai error; tidak pernah jatuh ke data lokal
 * maupun data contoh. Mode lokal menyimpan lead di `.satukelas-data/leads.json`.
 */

export class LeadError extends Error {
  constructor(message: string, readonly status: 400 | 404 = 400) {
    super(message);
    this.name = 'LeadError';
  }
}

export const LEAD_STATUSES: readonly Lead['status'][] = ['new', 'contacted', 'negotiation', 'closed'];

export const LEAD_FIELD_LIMITS = {
  name: 100,
  school_name: 150,
  role: 100,
  whatsapp: 20,
  email: 254,
  service_interest: 100,
  budget_range: 100,
  notes: 2000,
} as const;

export type NewLeadInput = Omit<Lead, 'id' | 'created_at' | 'status'>;

const CLOUD_NOT_CONFIGURED = 'Penyimpanan formulir konsultasi belum dikonfigurasi dengan aman.';

function requiredText(body: Record<string, unknown>, key: keyof typeof LEAD_FIELD_LIMITS, label: string): string {
  const value = body[key];
  if (typeof value !== 'string' || !value.trim()) throw new LeadError(`${label} wajib diisi.`);
  const text = value.trim();
  if (text.length > LEAD_FIELD_LIMITS[key]) throw new LeadError(`${label} maksimal ${LEAD_FIELD_LIMITS[key]} karakter.`);
  return text;
}

function optionalText(body: Record<string, unknown>, key: keyof typeof LEAD_FIELD_LIMITS, label: string): string | undefined {
  const value = body[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new LeadError(`${label} harus berupa teks.`);
  const text = value.trim();
  if (text.length > LEAD_FIELD_LIMITS[key]) throw new LeadError(`${label} maksimal ${LEAD_FIELD_LIMITS[key]} karakter.`);
  return text || undefined;
}

export function validateLeadInput(value: unknown): NewLeadInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new LeadError('Payload harus berupa objek JSON.');
  }
  const body = value as Record<string, unknown>;

  const name = requiredText(body, 'name', 'Nama lengkap');
  const school_name = requiredText(body, 'school_name', 'Asal sekolah');
  const role = requiredText(body, 'role', 'Peran');
  const whatsapp = requiredText(body, 'whatsapp', 'Nomor WhatsApp');
  const digits = whatsapp.replace(/\D/g, '');
  if (!/^\+?[\d\s().-]+$/.test(whatsapp) || digits.length < 8 || digits.length > 15) {
    throw new LeadError('Nomor WhatsApp tidak valid.');
  }

  const email = optionalText(body, 'email', 'Email');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new LeadError('Format email tidak valid.');

  let estimated_graduates: number | undefined;
  const graduates = body.estimated_graduates;
  if (graduates !== undefined && graduates !== null && graduates !== '') {
    const parsed = typeof graduates === 'number' ? graduates : typeof graduates === 'string' ? Number(graduates) : Number.NaN;
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100_000) {
      throw new LeadError('Estimasi jumlah siswa harus bilangan bulat 1–100000.');
    }
    estimated_graduates = parsed;
  }

  return {
    name,
    school_name,
    role,
    whatsapp,
    email,
    service_interest: optionalText(body, 'service_interest', 'Layanan') ?? '',
    estimated_graduates,
    budget_range: optionalText(body, 'budget_range', 'Kisaran anggaran'),
    notes: optionalText(body, 'notes', 'Catatan') ?? '',
  };
}

export function isLeadStatus(value: unknown): value is Lead['status'] {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value);
}

function requireCloudClient() {
  const client = createAdminServiceClient();
  if (!client) throw new Error(CLOUD_NOT_CONFIGURED);
  return client;
}

async function readLocalLeads(): Promise<Lead[]> {
  const leads = await readLocalContent<Lead[] | null>('leads', []);
  if (!Array.isArray(leads)) throw new Error('Data formulir konsultasi lokal tidak valid.');
  return leads;
}

/** Daftar lead untuk admin. Hasil kosong → `[]`; kegagalan cloud → error. */
export async function listLeads(): Promise<Lead[]> {
  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('leads').select('*').order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) throw new Error('Gagal mengambil data formulir konsultasi.');
    return data as Lead[];
  }

  const leads = await readLocalLeads();
  return [...leads].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Menyimpan lead baru. ID dan `created_at` selalu dibuat server. */
export async function createLead(input: NewLeadInput): Promise<Lead> {
  const lead: Lead = {
    ...validateLeadInput(input),
    id: crypto.randomUUID(),
    status: 'new',
    created_at: new Date().toISOString(),
  };

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('leads').insert(lead).select('id');
    if (!mutationAffectedExpectedRows(data, error, [lead.id])) {
      throw new Error('Gagal menyimpan formulir konsultasi.');
    }
    return lead;
  }

  const current = await readLocalLeads();
  await writeLocalContent('leads', [lead, ...current]);
  return lead;
}

export async function setLeadStatus(id: string, status: Lead['status']): Promise<void> {
  if (!isLeadStatus(status)) throw new LeadError('Status formulir tidak valid.');

  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('leads').update({ status }).eq('id', id).select('id');
    if (error) throw new Error('Gagal memperbarui status formulir konsultasi.');
    if (!mutationAffectedExpectedRows(data, null, [id])) throw new LeadError('Formulir konsultasi tidak ditemukan.', 404);
    return;
  }

  const current = await readLocalLeads();
  const index = current.findIndex((lead) => lead.id === id);
  if (index === -1) throw new LeadError('Formulir konsultasi tidak ditemukan.', 404);
  current[index] = { ...current[index], status };
  await writeLocalContent('leads', current);
}

export async function removeLead(id: string): Promise<void> {
  if (isServerSupabaseConfigured()) {
    const client = requireCloudClient();
    const { data, error } = await client.from('leads').delete().eq('id', id).select('id');
    if (error) throw new Error('Gagal menghapus formulir konsultasi.');
    if (!mutationAffectedExpectedRows(data, null, [id])) throw new LeadError('Formulir konsultasi tidak ditemukan.', 404);
    return;
  }

  const current = await readLocalLeads();
  const filtered = current.filter((lead) => lead.id !== id);
  if (filtered.length === current.length) throw new LeadError('Formulir konsultasi tidak ditemukan.', 404);
  await writeLocalContent('leads', filtered);
}
