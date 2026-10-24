// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PartnersSection } from './PartnersSection';

const partner = { id: 'a', name: 'Mitra Contoh untuk Tes', description: 'Produksi cetak', logo_url: '/uploads/logo.png', website_url: 'https://example.org' };
afterEach(cleanup);

describe('PartnersSection', () => {
  it('renders a labeled section and honest empty state with no invented names', () => {
    render(<PartnersSection />);
    expect(screen.getByRole('region', { name: 'Mitra Satukelas Projects' })).toBeTruthy();
    expect(screen.getByText('Daftar mitra belum dipublikasikan.')).toBeTruthy();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('renders all curated partners and only makes configured websites clickable', () => {
    render(<PartnersSection partners={[partner, { ...partner, id: 'b', name: 'Mitra Kedua', logo_url: '', website_url: '' }]} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const link = screen.getByRole('link', { name: /Kunjungi situs Mitra Contoh/ });
    expect(link.getAttribute('href')).toBe('https://example.org');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText('Mitra Kedua')).toBeTruthy();
  });

  it('keeps the partner name visible when the logo fails', () => {
    render(<PartnersSection partners={[partner]} />);
    fireEvent.error(screen.getByRole('img', { name: `Logo ${partner.name}` }));
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText(partner.name)).toBeTruthy();
  });

  it('exposes loading and retryable failure instead of silently reporting an empty list', () => {
    const retry = vi.fn();
    const { rerender } = render(<PartnersSection status="loading" />);
    expect(screen.getByRole('status').textContent).toContain('Memuat daftar mitra');
    rerender(<PartnersSection status="error" onRetry={retry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Muat ulang mitra' }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole('alert').textContent).toContain('Daftar mitra belum dapat dimuat');
  });
});
