import { describe, expect, it, vi } from 'vitest';
import { validateArObjectInput, validateArTrackerInput, updateArObject, createArTracker, createArObject } from './ar-management';
import { INITIAL_AR_TRACKERS, INITIAL_AR_OBJECTS } from './data/mock-data';
vi.mock('./supabase/server', () => ({ isServerSupabaseConfigured: () => false }));
vi.mock('./local-content-store', () => ({
  readLocalContent: async (key: string) => structuredClone(key === 'ar_trackers' ? INITIAL_AR_TRACKERS : INITIAL_AR_OBJECTS),
  writeLocalContent: vi.fn(),
}));
const tracker = { name: 'Marker', image_url: '/ar/card.png', mind_file_url: '/ar/card.mind' };
const object = { tracker_id: INITIAL_AR_TRACKERS[0].id, name: 'Overlay', type: 'video', asset_url: '/ar/movie.mp4' };

describe('AR payload trust boundary', () => {
  it.each(['javascript:alert(1)', 'data:text/html,hi', '//evil.test/a', '/\\evil.test/a', 'https://user:secret@evil.test/a', '/ar/%5cevil', '/ar/%0aevil', 'ftp://evil.test/a'])('rejects unsafe asset addresses %s', (url) => {
    expect(() => validateArTrackerInput({ ...tracker, image_url: url })).toThrow();
    expect(() => validateArTrackerInput({ ...tracker, mind_file_url: url })).toThrow();
    expect(() => validateArObjectInput({ ...object, asset_url: url })).toThrow();
    expect(() => validateArObjectInput({ ...object, thumbnail_url: url })).toThrow();
    expect(() => validateArObjectInput({ ...object, audio_url: url })).toThrow();
  });
  it.each(['/ar/a.mp4', 'https://cdn.example.test/a.mp4?v=1', 'http://localhost:3000/uploads/a.mp4'])('accepts supported URL forms %s', (asset_url) => {
    expect(validateArObjectInput({ ...object, asset_url }).asset_url).toBe(asset_url);
  });
  it.each(['diamond-holo', 'cube', 'sphere', 'torus'])('accepts the runtime mesh preset %s', (asset_url) => {
    expect(validateArObjectInput({ ...object, type: 'interactive_mesh', asset_url }).asset_url).toBe(asset_url);
  });
  it.each(['custom', 'javascript:alert(1)', 'https://example.test/a.glb'])('rejects unknown mesh preset %s', (asset_url) => {
    expect(() => validateArObjectInput({ ...object, type: 'interactive_mesh', asset_url })).toThrow();
  });
  it.each(['audio', 'model', 'Video', '', 1, null])('rejects unrecognized object types %s', (type) => {
    expect(() => validateArObjectInput({ ...object, type })).toThrow();
  });
  it.each(['target_index', 'aspect_ratio'])('rejects coerced/non-finite tracker numbers: %s', (field) => {
    for (const value of ['1', null, true, Infinity, NaN, -1]) {
      expect(() => validateArTrackerInput({ ...tracker, [field]: value })).toThrow();
    }
  });
  it('rejects invalid object transform tuples', () => {
    for (const field of ['scale', 'position', 'rotation']) {
      for (const value of [[1, 2], ['1', 2, 3], [Infinity, 0, 0], null]) {
        expect(() => validateArObjectInput({ ...object, [field]: value })).toThrow();
      }
    }
  });
  it('rejects non-finite and coerced rotation speeds', () => {
    for (const rotation_speed of ['1', null, true, Infinity, NaN]) {
      expect(() => validateArObjectInput({ ...object, rotation_speed })).toThrow();
    }
  });
  it('requires actual boolean values', () => {
    expect(() => validateArTrackerInput({ ...tracker, is_active: 'false' })).toThrow();
    for (const field of ['auto_rotate', 'has_audio', 'loop', 'is_active']) {
      expect(() => validateArObjectInput({ ...object, [field]: 'false' })).toThrow();
    }
  });
  it('rejects non-string optional text instead of silently clearing it', () => {
    for (const field of ['audio_url', 'description']) {
      expect(() => validateArObjectInput({ ...object, [field]: 123 })).toThrow();
    }
  });
  it('checks the merged object when a partial update changes its type', async () => {
    await expect(updateArObject(INITIAL_AR_OBJECTS[0].id, { type: 'interactive_mesh' })).rejects.toThrow();
  });
  it('rejects duplicate record IDs in local storage', async () => {
    await expect(createArTracker({ ...tracker, id: INITIAL_AR_TRACKERS[0].id })).rejects.toThrow();
    await expect(createArObject({ ...object, type: 'video', id: INITIAL_AR_OBJECTS[0].id })).rejects.toThrow();
  });
});
