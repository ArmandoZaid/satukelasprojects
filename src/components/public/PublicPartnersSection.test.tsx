// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PublicPartnersSection } from './PublicPartnersSection';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe('shared public partner loader', () => {
  it('loads the authoritative public list without reading browser-local demo content', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ id: 'curated', name: 'Mitra Terverifikasi' }] });
    vi.stubGlobal('fetch', fetchMock);
    render(<PublicPartnersSection />);
    expect(screen.getByRole('status').textContent).toContain('Memuat daftar mitra');
    expect(await screen.findByText('Mitra Terverifikasi')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/partners', expect.objectContaining({ cache: 'no-store' }));
  });

  it('allows retry after a failed request and then displays the real empty state', async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ ok: true, json: async () => [] });
    vi.stubGlobal('fetch', fetchMock);
    render(<PublicPartnersSection />);
    await screen.findByRole('alert');
    fireEvent.click(screen.getByRole('button', { name: 'Muat ulang mitra' }));
    expect(await screen.findByText('Daftar mitra belum dipublikasikan.')).toBeTruthy();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });
});
