import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  ArError,
  validateArTrackerInput,
  validateArObjectInput,
  getArTrackers,
  getArTrackerById,
  createArTracker,
  updateArTracker,
  deleteArTracker,
  getArObjects,
  getArObjectById,
  createArObject,
  updateArObject,
  deleteArObject,
  getActiveArTargets,
  getArStats,
} from './ar-management';
import { INITIAL_AR_TRACKERS, INITIAL_AR_OBJECTS } from './data/mock-data';
import type { ArTracker, ArObject3D } from '@/types';

// In-memory mock store for testing
let mockTrackers: ArTracker[] = [];
let mockObjects: ArObject3D[] = [];

vi.mock('./local-content-store', () => ({
  readLocalContent: vi.fn(async (key: string, fallback: unknown) => {
    if (key === 'ar_trackers') return mockTrackers;
    if (key === 'ar_objects') return mockObjects;
    return fallback;
  }),
  writeLocalContent: vi.fn(async (key: string, data: unknown) => {
    if (key === 'ar_trackers') mockTrackers = data as ArTracker[];
    if (key === 'ar_objects') mockObjects = data as ArObject3D[];
  }),
}));

vi.mock('./supabase/server', () => ({
  isServerSupabaseConfigured: vi.fn(() => false),
  createAdminServiceClient: vi.fn(() => null),
}));

describe('AR Management Module', () => {
  beforeEach(() => {
    mockTrackers = JSON.parse(JSON.stringify(INITIAL_AR_TRACKERS));
    mockObjects = JSON.parse(JSON.stringify(INITIAL_AR_OBJECTS));
  });

  describe('Validation - validateArTrackerInput', () => {
    it('throws ArError when payload is null or not an object', () => {
      expect(() => validateArTrackerInput(null)).toThrow(ArError);
      expect(() => validateArTrackerInput('string')).toThrow(ArError);
      expect(() => validateArTrackerInput([])).toThrow(ArError);
    });

    it('throws ArError when required fields are missing on full creation', () => {
      expect(() => validateArTrackerInput({})).toThrow(/Nama tracker/i);
      expect(() => validateArTrackerInput({ name: 'Cover Angkatan' })).toThrow(/Gambar target/i);
      expect(() =>
        validateArTrackerInput({
          name: 'Cover Angkatan',
          image_url: '/ar/cover.png',
        })
      ).toThrow(/File mind/i);
    });

    it('successfully validates and normalizes a complete tracker payload', () => {
      const validPayload = {
        name: '  Buku Tahunan XII-1  ',
        school_name: ' SMAN 1 Surabaya ',
        description: '  Target halaman profil  ',
        target_index: 2,
        image_url: '/ar/xii1.png',
        mind_file_url: '/ar/xii1.mind',
        aspect_ratio: 1.5,
        is_active: true,
      };

      const result = validateArTrackerInput(validPayload);
      expect(result.name).toBe('Buku Tahunan XII-1');
      expect(result.school_name).toBe('SMAN 1 Surabaya');
      expect(result.description).toBe('Target halaman profil');
      expect(result.target_index).toBe(2);
      expect(result.aspect_ratio).toBe(1.5);
      expect(result.is_active).toBe(true);
    });

    it('allows partial fields when isPartial is true', () => {
      const partial = validateArTrackerInput({ name: 'Nama Baru Saja' }, true);
      expect(partial.name).toBe('Nama Baru Saja');
      expect(partial.image_url).toBeUndefined();
    });
  });

  describe('Validation - validateArObjectInput', () => {
    it('throws ArError when required fields are missing on full creation', () => {
      expect(() => validateArObjectInput({})).toThrow(/Tracker ID/i);
      expect(() => validateArObjectInput({ tracker_id: 't-1' })).toThrow(/Nama objek/i);
      expect(() => validateArObjectInput({ tracker_id: 't-1', name: 'Video 1' })).toThrow(/Tipe objek/i);
      expect(() =>
        validateArObjectInput({
          tracker_id: 't-1',
          name: 'Video 1',
          type: 'invalid_type',
        })
      ).toThrow(/Tipe objek harus/i);
    });

    it('successfully validates and normalizes an object payload with transform defaults', () => {
      const validPayload = {
        tracker_id: 'tracker-card-default',
        name: 'Video Teaser',
        type: 'video',
        asset_url: '/ar/sample-video.mp4',
        scale: [1, 2, 3],
        position: [0, 0, 0.1],
        rotation: [0, 90, 0],
        auto_rotate: false,
        has_audio: true,
        loop: true,
        is_active: true,
      };

      const result = validateArObjectInput(validPayload);
      expect(result.name).toBe('Video Teaser');
      expect(result.type).toBe('video');
      expect(result.scale).toEqual([1, 2, 3]);
      expect(result.position).toEqual([0, 0, 0.1]);
      expect(result.rotation).toEqual([0, 90, 0]);
    });

    it('fills default transforms if omitted', () => {
      const payload = {
        tracker_id: 'tracker-card-default',
        name: 'Toga Wisuda',
        type: '3d_model',
        asset_url: '/ar/models/cap.glb',
      };

      const result = validateArObjectInput(payload);
      expect(result.scale).toEqual([1, 1, 1]);
      expect(result.position).toEqual([0, 0, 0.05]);
      expect(result.rotation).toEqual([0, 0, 0]);
    });
  });

  describe('CRUD Tracker Operations', () => {
    it('returns trackers list', async () => {
      const list = await getArTrackers();
      expect(Array.isArray(list)).toBe(true);
      expect(list.length).toBeGreaterThan(0);
    });

    it('creates a new tracker', async () => {
      const newTracker = await createArTracker({
        name: 'Buku Angkatan 2026',
        school_name: 'SMAN 2 Surabaya',
        image_url: '/ar/smada.png',
        mind_file_url: '/ar/smada.mind',
        target_index: 2,
        is_active: true,
      });

      expect(newTracker.id).toBeDefined();
      expect(newTracker.name).toBe('Buku Angkatan 2026');
      expect(newTracker.created_at).toBeDefined();

      const found = await getArTrackerById(newTracker.id);
      expect(found).not.toBeNull();
      expect(found?.name).toBe('Buku Angkatan 2026');
    });

    it('updates an existing tracker', async () => {
      const updated = await updateArTracker('tracker-card-default', {
        name: 'Kartu Foto Diperbarui',
        is_active: false,
      });

      expect(updated).not.toBeNull();
      expect(updated?.name).toBe('Kartu Foto Diperbarui');
      expect(updated?.is_active).toBe(false);

      const found = await getArTrackerById('tracker-card-default');
      expect(found?.name).toBe('Kartu Foto Diperbarui');
    });

    it('deletes a tracker and cascades deletion of associated 3D objects', async () => {
      const trackerId = 'tracker-card-default';
      const initialObjects = await getArObjects(trackerId);
      expect(initialObjects.length).toBeGreaterThan(0);

      const deleted = await deleteArTracker(trackerId);
      expect(deleted).toBe(true);

      const foundTracker = await getArTrackerById(trackerId);
      expect(foundTracker).toBeNull();

      const remainingObjects = await getArObjects(trackerId);
      expect(remainingObjects.length).toBe(0);
    });
  });

  describe('CRUD Object Operations', () => {
    it('returns objects list filtered by tracker', async () => {
      const all = await getArObjects();
      expect(all.length).toBeGreaterThan(0);

      const filtered = await getArObjects('tracker-card-default');
      expect(filtered.every((o) => o.tracker_id === 'tracker-card-default')).toBe(true);
    });

    it('creates a new 3D/video object for an existing tracker', async () => {
      const newObj = await createArObject({
        tracker_id: 'tracker-card-default',
        name: 'Overlay Foto 3D',
        type: '3d_model',
        asset_url: '/ar/models/frame.glb',
        scale: [1.2, 1.2, 1.2],
        position: [0, 0.1, 0.05],
        rotation: [0, 0, 0],
        is_active: true,
      });

      expect(newObj.id).toBeDefined();
      expect(newObj.name).toBe('Overlay Foto 3D');

      const found = await getArObjectById(newObj.id);
      expect(found).not.toBeNull();
      expect(found?.name).toBe('Overlay Foto 3D');
    });

    it('throws ArError if tracker_id does not exist when creating object', async () => {
      await expect(
        createArObject({
          tracker_id: 'tracker-tidak-ada',
          name: 'Invalid Object',
          type: 'video',
          asset_url: '/ar/test.mp4',
          scale: [1, 1, 1],
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          is_active: true,
        })
      ).rejects.toThrow(/Target tracker tidak ditemukan/i);
    });

    it('updates an existing 3D object', async () => {
      const updated = await updateArObject('ar-obj-video-default', {
        name: 'Video Profil Baru',
        auto_rotate: true,
      });

      expect(updated).not.toBeNull();
      expect(updated?.name).toBe('Video Profil Baru');
      expect(updated?.auto_rotate).toBe(true);
    });

    it('deletes a 3D object', async () => {
      const deleted = await deleteArObject('ar-obj-video-default');
      expect(deleted).toBe(true);

      const found = await getArObjectById('ar-obj-video-default');
      expect(found).toBeNull();
    });
  });

  describe('Active AR Targets Aggregation', () => {
    it('does not resurrect deleted trackers or objects in an empty store', async () => {
      for (const tracker of [...mockTrackers]) await deleteArTracker(tracker.id);
      expect(await getArTrackers()).toEqual([]);
      expect(await getArObjects()).toEqual([]);
      expect(await getActiveArTargets()).toEqual([]);
    });

    it('does not publish a seed target when all trackers are disabled', async () => {
      mockTrackers = mockTrackers.map((tracker) => ({ ...tracker, is_active: false }));
      expect(await getActiveArTargets()).toEqual([]);
    });
    it('returns active trackers with their active objects attached', async () => {
      const activeTargets = await getActiveArTargets();
      expect(activeTargets.length).toBeGreaterThan(0);
      for (const target of activeTargets) {
        expect(target.is_active).toBe(true);
        expect(Array.isArray(target.objects)).toBe(true);
        for (const obj of target.objects) {
          expect(obj.is_active).toBe(true);
          expect(obj.tracker_id).toBe(target.id);
        }
      }
    });

    it('computes stats accurately', async () => {
      const stats = await getArStats();
      expect(stats.totalTrackers).toBeGreaterThanOrEqual(1);
      expect(stats.totalObjects).toBeGreaterThanOrEqual(1);
      expect(stats.activeTrackers).toBeGreaterThanOrEqual(1);
    });
  });
});
