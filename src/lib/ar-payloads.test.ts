// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { createArPayloads } from './ar-payloads';
import type { ArObject3D } from '@/types';

function object(overrides: Partial<ArObject3D> = {}): ArObject3D {
  return { id: 'video', tracker_id: 'tracker', name: 'Video', type: 'video', asset_url: '/ar/sample-video.mp4', scale: [2, 0.5, 1], position: [0.1, 0.2, 0.3], rotation: [0, 0, 90], is_active: true, created_at: '', has_audio: true, loop: false, ...overrides };
}

describe('AR payload projection', () => {
  it('projects every active video using CMS transforms, starts muted and disposes resources', async () => {
    const payload = createArPayloads([object(), object({ id: 'second', has_audio: false }), object({ id: 'disabled', is_active: false })]);
    await payload.ready;
    expect(payload.group.children).toHaveLength(2);
    const projected = payload.group.children[0];
    expect(projected.position.toArray()).toEqual([0.1, 0.2, 0.3]);
    expect(projected.scale.toArray()).toEqual([2, 0.5, 1]);
    expect(projected.rotation.z).toBeCloseTo(Math.PI / 2);
    expect(payload.videos).toHaveLength(2);
    expect(payload.videos[0].loop).toBe(false);
    expect(payload.videos.every((video) => video.muted)).toBe(true);
    payload.setMuted(false);
    expect(payload.videos[0].muted).toBe(false);
    expect(payload.videos[1].muted).toBe(true);
    const mesh = projected.children[0] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    const dispose = vi.spyOn(mesh.geometry, 'dispose');
    payload.dispose();
    expect(dispose).toHaveBeenCalledOnce();
    expect(payload.group.children).toHaveLength(0);
    expect(payload.videos[0].getAttribute('src')).toBeNull();
  });

  it('projects interactive mesh presets and handles auto-rotation & interaction click', async () => {
    const meshObj = object({
      id: 'holo-1',
      type: 'interactive_mesh',
      asset_url: 'diamond-holo',
      auto_rotate: true,
      rotation_speed: 2.0,
      scale: [1, 1, 1],
    });

    const payload = createArPayloads([meshObj]);
    await payload.ready;

    expect(payload.group.children).toHaveLength(1);
    const node = payload.group.children[0] as THREE.Group;
    expect(node.children).toHaveLength(1);
    const mesh = node.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
    expect(mesh.userData.interactive).toBe(true);

    const initRotY = node.rotation.y;
    await payload.play();
    payload.update(0.1);
    expect(node.rotation.y).toBeCloseTo(initRotY + 0.2);

    const raycaster = new THREE.Raycaster();
    vi.spyOn(raycaster, 'intersectObjects').mockReturnValue([
      {
        distance: 1,
        point: new THREE.Vector3(),
        object: mesh,
      },
    ]);

    const initialColor = (mesh.material as THREE.MeshStandardMaterial).color.getHex();
    const hit = payload.interact(raycaster);
    expect(hit).toBe(true);
    const toggledColor = (mesh.material as THREE.MeshStandardMaterial).color.getHex();
    expect(toggledColor).not.toBe(initialColor);

    payload.dispose();
  });

  it('projects 3D model with custom loader and animation clips', async () => {
    const modelScene = new THREE.Group();
    const mockMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    modelScene.add(mockMesh);

    const mockClip = new THREE.AnimationClip('Spin', 1, []);
    const mockLoadModel = vi.fn().mockResolvedValue({
      scene: modelScene,
      animations: [mockClip],
    });

    const modelObj = object({
      id: 'badge-3d',
      type: '3d_model',
      asset_url: '/ar/models/badge.glb',
      loop: true,
    });

    const payload = createArPayloads([modelObj], { loadModel: mockLoadModel });
    await payload.ready;

    expect(mockLoadModel).toHaveBeenCalledWith('/ar/models/badge.glb');
    expect(payload.group.children).toHaveLength(1);
    const node = payload.group.children[0];
    expect(node.children).toContain(modelScene);

    payload.dispose();
  });

  it('reports error on unknown mesh preset or failed model load', async () => {
    const onError = vi.fn();
    const badMesh = object({
      id: 'bad-mesh',
      type: 'interactive_mesh',
      asset_url: 'unknown-preset-xyz',
    });
    const badModel = object({
      id: 'bad-model',
      type: '3d_model',
      asset_url: '/corrupt.glb',
    });

    const mockFailingLoader = vi.fn().mockRejectedValue(new Error('Network error'));

    const payload = createArPayloads([badMesh, badModel], {
      loadModel: mockFailingLoader,
      onError,
    });
    await payload.ready;

    expect(onError).toHaveBeenCalledWith(expect.stringContaining('Preset mesh tidak dikenal'));
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('Model 3D gagal dimuat'));

    payload.dispose();
  });
});
