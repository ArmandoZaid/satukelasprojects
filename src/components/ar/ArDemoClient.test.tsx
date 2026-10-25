// @vitest-environment happy-dom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { ArDemoClient } from './ArDemoClient';

// Mock next/dynamic
vi.mock('next/dynamic', () => ({
  default: () => {
    return function MockDynamic(props: {
      onOpenTargetModal?: () => void;
      onSwitchToSimulator?: () => void;
      onSwitchToScanner?: () => void;
    }) {
      return (
        <div data-testid="mock-dynamic-view">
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

afterEach(cleanup);

describe('ArDemoClient Container Component', () => {
  it('renders title, description and instruction steps', () => {
    render(<ArDemoClient />);

    expect(screen.getByText(/DEMO AUGMENTED REALITY \(AR\) BUKU TAHUNAN/i)).toBeDefined();
    expect(screen.getByText(/Buka di Smartphone/i)).toBeDefined();
    expect(screen.getByText(/Arahkan ke Foto/i)).toBeDefined();
    expect(screen.getByText(/Video & Suara Berputar/i)).toBeDefined();
    expect(screen.getByText(/Konsultasi Fitur AR via WhatsApp/i)).toBeDefined();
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
});
