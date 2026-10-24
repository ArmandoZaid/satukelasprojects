// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CONCEPT_ITEMS } from './impact-concept-data';
import { PublicImpactConceptShowcase } from './PublicImpactConceptShowcase';

vi.mock('next/image', () => ({ default: ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={alt} />
) }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('PublicImpactConceptShowcase', () => {
  it.each(['network', 'http', 'invalid'])('shows retry instead of fixtures after %s failure', async (failure) => {
    const fetcher = vi.fn();
    if (failure === 'network') fetcher.mockRejectedValueOnce(new Error('offline'));
    if (failure === 'http') fetcher.mockResolvedValueOnce(new Response(JSON.stringify({ error: 'Unavailable' }), { status: 503 }));
    if (failure === 'invalid') fetcher.mockResolvedValueOnce(new Response(JSON.stringify({ items: [] })));
    fetcher.mockResolvedValueOnce(new Response('[]'));
    vi.stubGlobal('fetch', fetcher);
    render(<PublicImpactConceptShowcase />);
    expect((await screen.findByRole('alert')).textContent).toContain('Gagal memuat katalog konsep');
    expect(screen.queryByText('The High-School Editorial')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));
    await screen.findByText('Belum ada konsep tersedia.');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it('loads the authoritative public catalog without caching', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify([CONCEPT_ITEMS[1]])));
    vi.stubGlobal('fetch', fetcher);
    render(<PublicImpactConceptShowcase whatsappNumber="628111111111" className="public-concepts" />);
    expect(screen.getByRole('status').textContent).toContain('Memuat katalog konsep');
    await screen.findByRole('heading', { name: CONCEPT_ITEMS[1].title });
    expect(fetcher).toHaveBeenCalledWith('/api/concepts', expect.objectContaining({ cache: 'no-store' }));
    expect(screen.queryByRole('heading', { name: CONCEPT_ITEMS[0].title })).toBeNull();
    expect(screen.getByRole('link', { name: /Konsultasikan Konsep/ }).getAttribute('href')).toContain('wa.me/628111111111');
  });
});
