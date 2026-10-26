// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import React, { useState } from 'react';
import { AdminArAssetInput } from './AdminArAssetInput';

afterEach(() => {
  cleanup();
});

describe('AdminArAssetInput', () => {
  function Wrapper(props: { initial?: string; kind?: 'mind' | 'model' | 'video' | 'audio' }) {
    const [val, setVal] = useState<string>(props.initial ?? '');
    return <AdminArAssetInput label="Model 3D" value={val} onChange={(next) => setVal(next ?? '')} kind={props.kind} />;
  }

  it('renders input in URL mode by default and supports direct typing', () => {
    render(<Wrapper initial="/ar/card.mind" />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('/ar/card.mind');
    fireEvent.change(input, { target: { value: 'https://cdn.example.test/model.glb' } });
    expect(input.value).toBe('https://cdn.example.test/model.glb');
  });

  it('switches to upload mode and uploads through /api/admin/ar/upload', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockImplementation(async () => ({
      ok: true,
      json: async () => ({ url: '/uploads/ar/verified.glb' }),
    } as Response));

    const { container } = render(<Wrapper kind="model" />);
    fireEvent.click(screen.getByRole('tab', { name: /upload/i }));

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();
    expect(fileInput.getAttribute('accept')).toBe('.glb,.gltf');

    const file = new File(['fake-model-binary'], 'model.glb', { type: 'model/gltf-binary' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/admin/ar/upload', expect.objectContaining({ method: 'POST' }));
    });

    fetchMock.mockRestore();
  });
});
