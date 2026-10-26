// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import AdminArPage from './page';
import * as dataService from '@/lib/data-service';
import type { ArTracker, ArObject3D } from '@/types';

// Mock dependencies
vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('@/components/admin/AdminImageInput', () => ({
  AdminImageInput: ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: string;
    onChange: (val: string) => void;
  }) => (
    <div data-testid="mock-admin-image-input">
      <label>{label}</label>
      <input
        data-testid="mock-image-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  ),
}));

const mockTrackers: ArTracker[] = [
  {
    id: 'tracker-1',
    name: 'Cover Buku SMA 1 Surabaya',
    school_name: 'SMA Negeri 1 Surabaya',
    description: 'Target sampul depan buku tahunan angkatan 2025',
    target_index: 0,
    image_url: '/ar/card.png',
    mind_file_url: '/ar/card.mind',
    aspect_ratio: 1.6,
    is_active: true,
    created_at: '2026-10-26T00:00:00Z',
    updated_at: '2026-10-26T00:00:00Z',
  },
  {
    id: 'tracker-2',
    name: 'Halaman Kelas XII-IPA 1',
    school_name: 'SMA Negeri 1 Surabaya',
    description: 'Target foto bersama kelas XII IPA 1',
    target_index: 1,
    image_url: '/ar/card-ipa1.png',
    mind_file_url: '/ar/card-ipa1.mind',
    aspect_ratio: 1.4,
    is_active: false,
    created_at: '2026-10-26T00:00:00Z',
    updated_at: '2026-10-26T00:00:00Z',
  },
];

const mockObjects: ArObject3D[] = [
  {
    id: 'obj-1',
    tracker_id: 'tracker-1',
    name: 'Video Aftermovie Angkatan',
    type: 'video',
    asset_url: '/ar/sample-video.mp4',
    thumbnail_url: '',
    scale: [1, 0.625, 1],
    position: [0, 0, 0.05],
    rotation: [0, 0, 0],
    auto_rotate: false,
    rotation_speed: 1,
    has_audio: true,
    audio_url: '',
    loop: true,
    is_active: true,
    description: 'Video memori kilas balik kelulusan',
    created_at: '2026-10-26T00:00:00Z',
    updated_at: '2026-10-26T00:00:00Z',
  },
  {
    id: 'obj-2',
    tracker_id: 'tracker-1',
    name: 'Plakat Wisuda 3D',
    type: '3d_model',
    asset_url: '/ar/models/graduation-badge.glb',
    thumbnail_url: '',
    scale: [0.8, 0.8, 0.8],
    position: [0, 0, 0.1],
    rotation: [0, 45, 0],
    auto_rotate: true,
    rotation_speed: 1.5,
    has_audio: false,
    audio_url: '',
    loop: false,
    is_active: true,
    description: 'Model 3D lencana kelulusan emas',
    created_at: '2026-10-26T00:00:00Z',
    updated_at: '2026-10-26T00:00:00Z',
  },
];

describe('AdminArPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(dataService, 'getArTrackersClient').mockResolvedValue([...mockTrackers]);
    vi.spyOn(dataService, 'getArObjectsClient').mockResolvedValue([...mockObjects]);
  });

  afterEach(() => {
    cleanup();
  });

  it('renders stats, headers, and tracker cards', async () => {
    render(<AdminArPage />);

    expect(screen.getByText(/Manajemen Target Tracker & Objek 3D AR/i)).toBeTruthy();

    await waitFor(() => {
      expect(screen.getAllByText('Cover Buku SMA 1 Surabaya').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Halaman Kelas XII-IPA 1').length).toBeGreaterThan(0);
    });

    expect(screen.getByText('Total Trackers')).toBeTruthy();
    expect(screen.getByText('Total Objek AR')).toBeTruthy();
  });

  it('switches between Trackers and Objek 3D tabs', async () => {
    render(<AdminArPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Cover Buku SMA 1 Surabaya').length).toBeGreaterThan(0);
    });

    const objectsTabBtn = screen.getByRole('button', { name: /Objek 3D & Proyeksi Media/i });
    fireEvent.click(objectsTabBtn);

    await waitFor(() => {
      expect(screen.getByText('Video Aftermovie Angkatan')).toBeTruthy();
      expect(screen.getByText('Plakat Wisuda 3D')).toBeTruthy();
    });
  });

  it('opens add tracker modal when clicking Tambah Tracker Baru', async () => {
    render(<AdminArPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Cover Buku SMA 1 Surabaya').length).toBeGreaterThan(0);
    });

    const addBtn = screen.getByRole('button', { name: /Tambah Tracker Baru/i });
    fireEvent.click(addBtn);

    expect(screen.getByText(/Tambah Object Tracker Baru/i)).toBeTruthy();
    expect(screen.getByLabelText(/Nama Tracker Marker/i)).toBeTruthy();
  });

  it('opens target preview modal when clicking Preview button on a tracker', async () => {
    render(<AdminArPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Cover Buku SMA 1 Surabaya').length).toBeGreaterThan(0);
    });

    const previewButtons = screen.getAllByRole('button', { name: /Preview/i });
    fireEvent.click(previewButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Kartu Target Foto AR')).toBeTruthy();
      expect(screen.getByRole('link', { name: /Unduh Gambar Target/i })).toBeTruthy();
    });
  });

  it('opens add AR object modal when clicking Tambah Objek AR in objects tab', async () => {
    render(<AdminArPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Cover Buku SMA 1 Surabaya').length).toBeGreaterThan(0);
    });

    const objectsTabBtn = screen.getByRole('button', { name: /Objek 3D & Proyeksi Media/i });
    fireEvent.click(objectsTabBtn);

    await waitFor(() => {
      expect(screen.getByText('Video Aftermovie Angkatan')).toBeTruthy();
    });

    const addObjBtn = screen.getByRole('button', { name: /Tambah Objek AR/i });
    fireEvent.click(addObjBtn);

    expect(screen.getByText(/Tambah Objek Proyeksi AR Baru/i)).toBeTruthy();
    expect(screen.getByLabelText(/Target Tracker Marker Terikat/i)).toBeTruthy();
  });

  it('allows uploading mind asset file directly from add tracker modal', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockImplementation(async () => ({
      ok: true,
      json: async () => ({ url: '/uploads/ar/test-marker.mind' }),
    } as Response));

    render(<AdminArPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Cover Buku SMA 1 Surabaya').length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('button', { name: /Tambah Tracker Baru/i }));

    const uploadTabs = screen.getAllByRole('tab', { name: /upload/i });
    expect(uploadTabs.length).toBeGreaterThan(0);
    fireEvent.click(uploadTabs[0]);

    const fileInputs = document.querySelectorAll<HTMLInputElement>('input[type="file"]');
    const mindInput = Array.from(fileInputs).find((input) => input.accept === '.mind');
    expect(mindInput).toBeDefined();

    if (mindInput) {
      const file = new File(['fake-mind-bytes'], 'test-marker.mind', { type: 'application/octet-stream' });
      fireEvent.change(mindInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          '/api/admin/ar/upload',
          expect.objectContaining({ method: 'POST' })
        );
      });
    }

    fetchMock.mockRestore();
  });
});
