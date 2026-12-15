// @vitest-environment happy-dom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { ArDemoClient } from './ArDemoClient';
import { SiteSettingsProvider } from '@/components/layout/SiteSettingsProvider';
import { INITIAL_SETTINGS } from '@/lib/data/mock-data';

// Mock next/dynamic
vi.mock('next/dynamic', () => ({
  default: () => {
    return function MockDynamic(props: {
      onOpenTargetModal?: () => void;
      onSwitchToSimulator?: () => void;
      onSwitchToScanner?: () => void;
      target?: { name: string };
    }) {
      return (
        <div data-testid="mock-dynamic-view">
          <span>{props.target?.name}</span>
          {props.onOpenTargetModal && (
            <button onClick={props.onOpenTargetModal}>Modal Trigger</button>
          )}
          {props.onSwitchToSimulator && (
            <button onClick={props.onSwitchToSimulator}>Switch Sim</button>
          )}
          {props.onSwitchToScanner && (
            <button onClick={props.onSwitchToScanner}>Switch Scan</button>
          )}
        </div>
      );
    };
  },
}));

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      success: true,
      count: 1,
      trackers: [
        {
          id: 'test-tracker-1',
          name: 'Cover Album BTS 2025',
          school_name: 'SMA Negeri 1 Surabaya',
          target_index: 0,
          image_url: '/ar/card.png',
          mind_file_url: '/ar/card.mind',
          aspect_ratio: 1.6,
          is_active: true,
          objects: [],
        },
      ],
    }),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ArDemoClient Container Component', () => {
  it('renders the target returned by the public API rather than seeded configuration', async () => {
    render(<ArDemoClient />);
    await waitFor(() => expect(screen.getByTestId('mock-dynamic-view').textContent).toContain('Cover Album BTS 2025'));
  });

  it('does not start a demo target when the API returns no active trackers', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: async () => ({ trackers: [] }) } as Response);
    render(<ArDemoClient />);
    expect(await screen.findByText('Belum ada target AR aktif.')).toBeDefined();
    expect(screen.queryByTestId('mock-dynamic-view')).toBeNull();
  });

  it('renders title, description and instruction steps', () => {
    render(<ArDemoClient />);

    expect(screen.getByText(/DEMO AUGMENTED REALITY \(AR\) BUKU TAHUNAN/i)).toBeDefined();
    expect(screen.getByText(/Buka di Smartphone/i)).toBeDefined();
    expect(screen.getByText(/Arahkan ke Foto/i)).toBeDefined();
    expect(screen.getByText(/Video & Suara Berputar/i)).toBeDefined();
    expect(screen.getByText(/Konsultasi Fitur AR/i)).toBeDefined();
  });

  it('allows switching between Camera Scanner and 3D Simulator modes', () => {
    render(<ArDemoClient />);

    const simTab = screen.getByRole('button', { name: /SIMULATOR 3D/i });
    const camTab = screen.getByRole('button', { name: /KAMERA ASLI/i });

    expect(simTab).toBeDefined();
    expect(camTab).toBeDefined();

    // Click to simulator
    fireEvent.click(simTab);
    expect(simTab.className).toContain('bg-[#4150B1]');
    expect(camTab.className).not.toContain('bg-black');

    // Click back to camera
    fireEvent.click(camTab);
    expect(camTab.className).toContain('bg-black');
    expect(simTab.className).not.toContain('bg-[#4150B1]');
  });

  it('opens target card modal when trigger button is clicked', () => {
    render(<ArDemoClient />);

    const openModalBtn = screen.getByRole('button', { name: /Lihat Foto Target untuk Dipindai/i });
    fireEvent.click(openModalBtn);

    expect(screen.getByText(/KARTU TARGET FOTO AR/i)).toBeDefined();
    expect(screen.getByAltText('Target Marker Satukelas AR Yearbook')).toBeDefined();
  });

  it('sends the AR consultation CTA to the CMS WhatsApp number from SiteSettingsProvider', () => {
    render(
      <SiteSettingsProvider settings={{ ...INITIAL_SETTINGS, whatsapp_number: '0899 9891 745' }}>
        <ArDemoClient />
      </SiteSettingsProvider>,
    );
    const cta = screen.getByRole('link', { name: /Konsultasi Fitur AR via WhatsApp/i });
    expect(cta.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/628999891745\?text=/);
    expect(cta.getAttribute('href')).toContain(encodeURIComponent('Augmented Reality (AR)'));
  });

  it.each([
    ['without settings', null],
    ['with an empty number', { ...INITIAL_SETTINGS, whatsapp_number: '' }],
    ['with the placeholder number', { ...INITIAL_SETTINGS, whatsapp_number: '6281234567890' }],
  ])('falls back to the contact page %s instead of a placeholder wa.me link', (_label, settings) => {
    const { container } = render(
      settings ? <SiteSettingsProvider settings={settings}><ArDemoClient /></SiteSettingsProvider> : <ArDemoClient />,
    );
    const cta = screen.getByRole('link', { name: /Konsultasi Fitur AR/i });
    expect(cta.getAttribute('href')).toBe('/contact');
    expect(cta.textContent).not.toMatch(/WhatsApp/i);
    expect(container.innerHTML).not.toContain('wa.me');
    expect(container.innerHTML).not.toContain('6281234567890');
  });
});
