import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { ArObject3D } from '@/types';

export function disposeArTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        materials.add(material);
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) textures.add(value);
        }
      }
    }
    if (node instanceof THREE.SkinnedMesh) node.skeleton.dispose();
  });
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  geometries.forEach((geometry) => geometry.dispose());
}

interface PayloadOptions {
  loadModel?: (url: string) => Promise<GLTF>;
  onError?: (message: string) => void;
}

/** Coordinates use marker width = 1; rotations in the CMS are degrees. */
export function createArPayloads(objects: ArObject3D[], options: PayloadOptions = {}) {
  const group = new THREE.Group();
  const videos: HTMLVideoElement[] = [];
  const media: { element: HTMLMediaElement; audible: boolean }[] = [];
  const rotating: { node: THREE.Group; speed: number }[] = [];
  const mixers: THREE.AnimationMixer[] = [];
  let disposed = false;
  let playing = false;
  const loadModel = options.loadModel ?? ((url: string) => new GLTFLoader().loadAsync(url));
  const pending: Promise<void>[] = [];

  const configureMedia = (element: HTMLMediaElement, url: string, object: ArObject3D, audible: boolean) => {
    element.crossOrigin = 'anonymous';
    element.src = url;
    element.loop = object.loop !== false;
    element.muted = true;
    element.preload = 'metadata';
    media.push({ element, audible });
  };

  for (const object of objects.filter((item) => item.is_active)) {
    const node = new THREE.Group();
    node.name = object.name;
    node.userData.arObjectId = object.id;
    node.userData.arObjectType = object.type;
    node.position.fromArray(object.position);
    node.scale.fromArray(object.scale);
    node.rotation.set(...object.rotation.map(THREE.MathUtils.degToRad) as [number, number, number]);
    group.add(node);
    if (object.auto_rotate) rotating.push({ node, speed: object.rotation_speed ?? 1 });
    if (object.has_audio && object.audio_url) {
      configureMedia(document.createElement('audio'), object.audio_url, object, true);
    }

    if (object.type === 'video') {
      const video = document.createElement('video');
      configureMedia(video, object.asset_url, object, object.has_audio !== false && !object.audio_url);
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      videos.push(video);
      const texture = new THREE.VideoTexture(video);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      node.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide })));
    } else if (object.type === 'interactive_mesh') {
      let geometry: THREE.BufferGeometry;
      switch (object.asset_url) {
        case 'diamond-holo': geometry = new THREE.OctahedronGeometry(0.35); break;
        case 'cube': geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5); break;
        case 'sphere': geometry = new THREE.SphereGeometry(0.3, 24, 16); break;
        case 'torus': geometry = new THREE.TorusGeometry(0.3, 0.1, 12, 32); break;
        default:
          group.remove(node);
          options.onError?.(`Preset mesh tidak dikenal: ${object.asset_url}`);
          continue;
      }
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xfd5392, wireframe: object.asset_url === 'diamond-holo', metalness: 0.25, roughness: 0.45 }));
      mesh.userData.interactive = true;
      node.add(mesh);
    } else if (object.type === '3d_model') {
      pending.push(loadModel(object.asset_url).then((model) => {
        if (disposed) {
          disposeArTree(model.scene);
          return;
        }
        node.add(model.scene);
        if (model.animations.length) {
          const mixer = new THREE.AnimationMixer(model.scene);
          for (const clip of model.animations) {
            const action = mixer.clipAction(clip);
            if (object.loop === false) {
              action.setLoop(THREE.LoopOnce, 1);
              action.clampWhenFinished = true;
            }
            action.play();
          }
          mixers.push(mixer);
        }
      }).catch(() => {
        if (disposed) return;
        group.remove(node);
        options.onError?.(`Model 3D gagal dimuat: ${object.name}. Periksa file GLB/GLTF dan izin CORS.`);
      }));
    }
  }

  return {
    group,
    videos,
    hasAudio: media.some((item) => item.audible),
    ready: Promise.all(pending),
    async play() {
      if (disposed) return;
      playing = true;
      await Promise.all(media.map(({ element }) => element.play().catch(() => {
        if (!disposed) options.onError?.('Media belum dapat diputar. Ketuk tombol putar untuk mencoba kembali.');
      })));
    },
    pause() {
      playing = false;
      media.forEach(({ element }) => element.pause());
    },
    reset() {
      playing = false;
      media.forEach(({ element }) => { element.pause(); element.currentTime = 0; });
      mixers.forEach((mixer) => mixer.setTime(0));
    },
    setMuted(muted: boolean) {
      media.forEach(({ element, audible }) => { element.muted = muted || !audible; });
    },
    update(delta: number) {
      if (!playing || disposed) return;
      for (const { node, speed } of rotating) node.rotation.y += delta * speed;
      mixers.forEach((mixer) => mixer.update(delta));
    },
    interact(raycaster: THREE.Raycaster) {
      const hit = raycaster.intersectObjects(group.children, true).find(({ object }) => object.userData.interactive);
      if (hit && hit.object instanceof THREE.Mesh) {
        const material = hit.object.material as THREE.MeshStandardMaterial;
        material.color.setHex(material.color.getHex() === 0xfd5392 ? 0x4150b1 : 0xfd5392);
        return true;
      }
      return false;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      playing = false;
      media.forEach(({ element }) => {
        element.pause();
        element.removeAttribute('src');
        element.load();
      });
      mixers.forEach((mixer) => { mixer.stopAllAction(); mixer.uncacheRoot(mixer.getRoot()); });
      disposeArTree(group);
      group.clear();
      group.removeFromParent();
    },
  };
}

export type ArPayloads = ReturnType<typeof createArPayloads>;
