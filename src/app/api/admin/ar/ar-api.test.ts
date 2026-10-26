import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { ArError } from '@/lib/ar-management';
import { GET as getTrackersHandler, POST as postTrackerHandler } from './trackers/route';
import {
  GET as getOneTrackerHandler,
  PUT as putTrackerHandler,
  DELETE as deleteTrackerHandler,
} from './trackers/[id]/route';
import { GET as getObjectsHandler, POST as postObjectHandler } from './objects/route';
import {
  PUT as putObjectHandler,
  DELETE as deleteObjectHandler,
} from './objects/[id]/route';
import { GET as getPublicArTargetsHandler } from '@/app/api/ar-targets/route';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  getArTrackers: vi.fn(),
  getArTrackerById: vi.fn(),
  createArTracker: vi.fn(),
  updateArTracker: vi.fn(),
  deleteArTracker: vi.fn(),
  getArObjects: vi.fn(),
  getArObjectById: vi.fn(),
  createArObject: vi.fn(),
  updateArObject: vi.fn(),
  deleteArObject: vi.fn(),
  getActiveArTargets: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
  getAdminIdentity: mocks.identity,
}));

vi.mock('@/lib/ar-management', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/ar-management')>();
  return {
    ...actual,
    getArTrackers: mocks.getArTrackers,
    getArTrackerById: mocks.getArTrackerById,
    createArTracker: mocks.createArTracker,
    updateArTracker: mocks.updateArTracker,
    deleteArTracker: mocks.deleteArTracker,
    getArObjects: mocks.getArObjects,
    getArObjectById: mocks.getArObjectById,
    createArObject: mocks.createArObject,
    updateArObject: mocks.updateArObject,
    deleteArObject: mocks.deleteArObject,
    getActiveArTargets: mocks.getActiveArTargets,
  };
});

describe('AR Management API Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.identity.mockResolvedValue(null);
    mocks.getArTrackers.mockResolvedValue([
      {
        id: 'tracker-1',
        name: 'Cover Buku XII-A',
        image_url: '/ar/cover.png',
        mind_file_url: '/ar/cover.mind',
        target_index: 0,
        is_active: true,
      },
    ]);
    mocks.getArTrackerById.mockImplementation(async (id: string) => {
      if (id === 'tracker-1') {
        return {
          id: 'tracker-1',
          name: 'Cover Buku XII-A',
          image_url: '/ar/cover.png',
          mind_file_url: '/ar/cover.mind',
          target_index: 0,
          is_active: true,
        };
      }
      return null;
    });
    mocks.createArTracker.mockImplementation(async (input: Record<string, unknown>) => ({
      id: 'tracker-created',
      ...input,
    }));
    mocks.updateArTracker.mockImplementation(async (id: string, updates: Record<string, unknown>) => {
      if (id === 'tracker-1') {
        return { id, ...updates };
      }
      return null;
    });
    mocks.deleteArTracker.mockImplementation(async (id: string) => id === 'tracker-1');

    mocks.getArObjects.mockResolvedValue([
      {
        id: 'obj-1',
        tracker_id: 'tracker-1',
        name: 'Video Kenangan',
        type: 'video',
        asset_url: '/ar/sample-video.mp4',
        scale: [1, 1, 1],
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        is_active: true,
      },
    ]);
    mocks.getArObjectById.mockImplementation(async (id: string) => {
      if (id === 'obj-1') {
        return {
          id: 'obj-1',
          tracker_id: 'tracker-1',
          name: 'Video Kenangan',
          type: 'video',
          asset_url: '/ar/sample-video.mp4',
          scale: [1, 1, 1],
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          is_active: true,
        };
      }
      return null;
    });
    mocks.createArObject.mockImplementation(async (input: Record<string, unknown>) => ({
      id: 'obj-created',
      ...input,
    }));
    mocks.updateArObject.mockImplementation(async (id: string, updates: Record<string, unknown>) => {
      if (id === 'obj-1') {
        return { id, ...updates };
      }
      return null;
    });
    mocks.deleteArObject.mockImplementation(async (id: string) => id === 'obj-1');

    mocks.getActiveArTargets.mockResolvedValue([
      {
        id: 'tracker-1',
        name: 'Cover Buku XII-A',
        image_url: '/ar/cover.png',
        mind_file_url: '/ar/cover.mind',
        objects: [
          {
            id: 'obj-1',
            tracker_id: 'tracker-1',
            name: 'Video Kenangan',
            type: 'video',
            asset_url: '/ar/sample-video.mp4',
          },
        ],
      },
    ]);
  });

  const setAuthenticated = () => {
    mocks.identity.mockResolvedValue({
      email: 'admin@satukelasprojects.com',
      provider: 'local',
    });
  };

  const createRequest = (url: string, options?: { method?: string; body?: unknown }) => {
    const { method = 'GET', body } = options || {};
    return new NextRequest(url, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  it.each([
    { name: 'create tracker', run: (req: NextRequest) => postTrackerHandler(req), mutation: mocks.createArTracker },
    { name: 'update tracker', run: (req: NextRequest) => putTrackerHandler(req, { params: Promise.resolve({ id: 'tracker-1' }) }), mutation: mocks.updateArTracker },
    { name: 'create object', run: (req: NextRequest) => postObjectHandler(req), mutation: mocks.createArObject },
    { name: 'update object', run: (req: NextRequest) => putObjectHandler(req, { params: Promise.resolve({ id: 'obj-1' }) }), mutation: mocks.updateArObject },
  ])('rejects malformed JSON for $name with 400 before mutation', async ({ run, mutation }) => {
    setAuthenticated();
    const req = new NextRequest('http://localhost/api/admin/ar', { method: 'POST', body: '{broken' });
    expect((await run(req)).status).toBe(400);
    expect(mutation).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'trackers', run: () => getTrackersHandler(), read: mocks.getArTrackers },
    { name: 'objects', run: () => getObjectsHandler(createRequest('http://localhost/api/admin/ar/objects')), read: mocks.getArObjects },
    { name: 'public', run: () => getPublicArTargetsHandler(), read: mocks.getActiveArTargets },
  ])('returns a 503 instead of seed data for $name cloud failure', async ({ run, read }) => {
    setAuthenticated();
    read.mockRejectedValueOnce(new ArError('Penyimpanan AR tidak tersedia.', 503));
    expect((await run()).status).toBe(503);
  });

  it.each([
    { name: 'update tracker', run: () => putTrackerHandler(createRequest('http://localhost/ar', { method: 'PUT', body: {} }), { params: Promise.resolve({ id: 'x' }) }), mutation: mocks.updateArTracker },
    { name: 'delete tracker', run: () => deleteTrackerHandler(createRequest('http://localhost/ar'), { params: Promise.resolve({ id: 'x' }) }), mutation: mocks.deleteArTracker },
    { name: 'create object', run: () => postObjectHandler(createRequest('http://localhost/ar', { method: 'POST', body: {} })), mutation: mocks.createArObject },
    { name: 'update object', run: () => putObjectHandler(createRequest('http://localhost/ar', { method: 'PUT', body: {} }), { params: Promise.resolve({ id: 'x' }) }), mutation: mocks.updateArObject },
    { name: 'delete object', run: () => deleteObjectHandler(createRequest('http://localhost/ar'), { params: Promise.resolve({ id: 'x' }) }), mutation: mocks.deleteArObject },
  ])('authenticates $name before accessing persistence', async ({ run, mutation }) => {
    expect((await run()).status).toBe(401);
    expect(mutation).not.toHaveBeenCalled();
  });

  describe('/api/admin/ar/trackers', () => {
    it('rejects GET when unauthenticated with 401', async () => {
      const res = await getTrackersHandler();
      expect(res.status).toBe(401);
    });

    it('returns trackers list when authenticated with 200', async () => {
      setAuthenticated();
      const res = await getTrackersHandler();
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(Array.isArray(json)).toBe(true);
      expect(json[0].id).toBe('tracker-1');
    });

    it('rejects POST when unauthenticated with 401', async () => {
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/trackers', {
        method: 'POST',
        body: { name: 'Test' },
      });
      const res = await postTrackerHandler(req);
      expect(res.status).toBe(401);
    });

    it('creates tracker when payload is valid with 201', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/trackers', {
        method: 'POST',
        body: {
          name: 'Tracker Baru',
          image_url: '/ar/new.png',
          mind_file_url: '/ar/new.mind',
          target_index: 1,
        },
      });
      const res = await postTrackerHandler(req);
      expect(res.status).toBe(201);
      const json = await res.json();
      expect(json.id).toBe('tracker-created');
    });
  });

  describe('/api/admin/ar/trackers/[id]', () => {
    const context = { params: Promise.resolve({ id: 'tracker-1' }) };
    const missingContext = { params: Promise.resolve({ id: 'tracker-notfound' }) };

    it('returns tracker item with 200', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/trackers/tracker-1');
      const res = await getOneTrackerHandler(req, context);
      expect(res.status).toBe(200);
    });

    it('returns 404 when tracker not found', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/trackers/tracker-notfound');
      const res = await getOneTrackerHandler(req, missingContext);
      expect(res.status).toBe(404);
    });

    it('updates tracker with 200', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/trackers/tracker-1', {
        method: 'PUT',
        body: { name: 'Nama Terupdate' },
      });
      const res = await putTrackerHandler(req, context);
      expect(res.status).toBe(200);
    });

    it('deletes tracker with 200', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/trackers/tracker-1', {
        method: 'DELETE',
      });
      const res = await deleteTrackerHandler(req, context);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
    });
  });

  describe('/api/admin/ar/objects', () => {
    it('returns objects with 200 when authenticated', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/objects?tracker_id=tracker-1');
      const res = await getObjectsHandler(req);
      expect(res.status).toBe(200);
    });

    it('creates object with 201 when authenticated', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/objects', {
        method: 'POST',
        body: {
          tracker_id: 'tracker-1',
          name: '3D Toga',
          type: '3d_model',
          asset_url: '/ar/cap.glb',
        },
      });
      const res = await postObjectHandler(req);
      expect(res.status).toBe(201);
    });
  });

  describe('/api/admin/ar/objects/[id]', () => {
    const context = { params: Promise.resolve({ id: 'obj-1' }) };

    it('updates object with 200', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/objects/obj-1', {
        method: 'PUT',
        body: { name: 'Nama Obj Baru' },
      });
      const res = await putObjectHandler(req, context);
      expect(res.status).toBe(200);
    });

    it('deletes object with 200', async () => {
      setAuthenticated();
      const req = createRequest('http://127.0.0.1:3000/api/admin/ar/objects/obj-1', {
        method: 'DELETE',
      });
      const res = await deleteObjectHandler(req, context);
      expect(res.status).toBe(200);
    });
  });

  describe('/api/ar-targets (Public)', () => {
    it('returns active targets and objects without requiring admin authentication', async () => {
      const res = await getPublicArTargetsHandler();
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.trackers).toBeDefined();
      expect(json.trackers.length).toBe(1);
      expect(json.trackers[0].objects.length).toBe(1);
    });
  });
});
