import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_LEADS } from './data/mock-data';
import { deleteLead, getLeads, submitLead, updateLeadStatus } from './data-service';

const fetchMock = vi.fn();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('client lead helpers', () => {
  it('getLeads returns [] for an empty inbox, not demo leads', async () => {
    fetchMock.mockResolvedValue(json([]));
    await expect(getLeads()).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith('/api/admin/leads', { cache: 'no-store' });
  });

  it('getLeads throws the server error instead of falling back to demo leads', async () => {
    fetchMock.mockResolvedValue(json({ error: 'Gagal mengambil data formulir konsultasi.' }, 500));
    await expect(getLeads()).rejects.toThrow('Gagal mengambil data formulir konsultasi.');
    expect(INITIAL_LEADS.length).toBeGreaterThan(0);
  });

  it('submitLead posts to the public endpoint and throws when it fails', async () => {
    const lead = { name: 'A', school_name: 'B', role: 'C', whatsapp: '081234567890', service_interest: 'x', notes: '', website: '' };
    fetchMock.mockResolvedValueOnce(json({ success: true }, 201));
    await expect(submitLead(lead)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith('/api/leads', expect.objectContaining({ method: 'POST', body: JSON.stringify(lead) }));

    fetchMock.mockResolvedValueOnce(json({ error: 'Formulir belum terkirim.' }, 500));
    await expect(submitLead(lead)).rejects.toThrow('Formulir belum terkirim.');
  });

  it('updateLeadStatus/deleteLead go through the admin API and never touch localStorage', async () => {
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', { setItem, getItem: vi.fn() });
    fetchMock.mockResolvedValueOnce(json({ success: true })).mockResolvedValueOnce(json({ error: 'x' }, 500));

    await expect(updateLeadStatus('lead 1', 'closed')).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('/api/admin/leads/lead%201', expect.objectContaining({ method: 'PATCH' }));
    await expect(deleteLead('lead-1')).resolves.toBe(false);
    expect(setItem).not.toHaveBeenCalled();
  });
});
