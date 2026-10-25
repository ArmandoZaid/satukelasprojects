// @vitest-environment happy-dom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { TargetPreviewModal } from './TargetPreviewModal';

afterEach(cleanup);

describe('TargetPreviewModal Component', () => {
  it('does not render when isOpen is false', () => {
    const { container } = render(
      <TargetPreviewModal isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders modal with target card and action buttons when isOpen is true', () => {
    const handleClose = vi.fn();
    render(<TargetPreviewModal isOpen={true} onClose={handleClose} />);

    expect(screen.getByText(/KARTU TARGET FOTO AR/i)).toBeDefined();
    expect(screen.getByText(/Buka di Tab Baru/i)).toBeDefined();
    expect(screen.getByText(/Unduh Gambar Kartu/i)).toBeDefined();

    const img = screen.getByAltText('Target Marker Satukelas AR Yearbook');
    expect(img).toBeDefined();
    expect(img.getAttribute('src')).toContain('card.png');
  });

  it('calls onClose when close button is clicked', () => {
    const handleClose = vi.fn();
    render(<TargetPreviewModal isOpen={true} onClose={handleClose} />);

    const closeBtn = screen.getByLabelText(/Tutup modal/i);
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
