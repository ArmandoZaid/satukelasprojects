import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { LeadError } from '@/lib/leads';
import { GET } from './route';
import { DELETE, PATCH } from './[id]/route';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  listLeads: vi.fn(),
  setLeadStatus: vi.fn(),
  removeLead: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/leads', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/leads')>()),
  listLeads: mocks.listLeads,
  setLeadStatus: mocks.setLeadStatus,
  removeLead: mocks.removeLead,
}));

const params = (id: string) => ({ params: Promise.resolve({ id }) });
const patch = (body: unknown) => new NextRequest('http://localhost/api/admin/leads/lead-1', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.identity.mockResolvedValue({ email: 'admin@satukelasprojects.com', provider: 'local' });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('admin leads API', () => {
  it('requires an admin session', async () => {
    mocks.identity.mockResolvedValue(null);
    expect((await GET()).status).toBe(401);
    expect((await PATCH(patch({ status: 'closed' }), params('lead-1'))).status).toBe(401);
    expect((await DELETE(new NextRequest('http://localhost'), params('lead-1'))).status).toBe(401);
    expect(mocks.listLeads).not.toHaveBeenCalled();
  });

  it('returns an empty list as []', async () => {
    mocks.listLeads.mockResolvedValue([]);
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it('returns 500 instead of demo data when listing fails', async () => {
    mocks.listLeads.mockRejectedValue(new Error('cloud down'));
    const response = await GET();
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'Gagal mengambil data formulir konsultasi.' });
  });

  it('validates and updates lead status', async () => {
    expect((await PATCH(patch({ status: 'unknown' }), params('lead-1'))).status).toBe(400);
    expect(mocks.setLeadStatus).not.toHaveBeenCalled();

    mocks.setLeadStatus.mockResolvedValue(undefined);
    expect((await PATCH(patch({ status: 'contacted' }), params('lead-1'))).status).toBe(200);
    expect(mocks.setLeadStatus).toHaveBeenCalledWith('lead-1', 'contacted');

    mocks.setLeadStatus.mockRejectedValue(new LeadError('Formulir konsultasi tidak ditemukan.', 404));
    expect((await PATCH(patch({ status: 'closed' }), params('missing'))).status).toBe(404);

    mocks.setLeadStatus.mockRejectedValue(new Error('cloud down'));
    expect((await PATCH(patch({ status: 'closed' }), params('lead-1'))).status).toBe(500);
  });

  it('deletes leads and surfaces failures', async () => {
    mocks.removeLead.mockResolvedValue(undefined);
    expect((await DELETE(new NextRequest('http://localhost'), params('lead-1'))).status).toBe(200);
    mocks.removeLead.mockRejectedValue(new Error('cloud down'));
    expect((await DELETE(new NextRequest('http://localhost'), params('lead-1'))).status).toBe(500);
  });
});
