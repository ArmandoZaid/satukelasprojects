'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { loadMindARThree } from '@/lib/mindar';
import { createArPayloads, type ArPayloads } from '@/lib/ar-payloads';
import styles from './ArScannerView.module.css';
import type { ArTargetWithPayload, ArObject3D } from '@/types';
import {
  Volume2,
  VolumeX,
  AlertCircle,
  RefreshCw,
  Eye,
  Camera,
  Layers,
  Sparkles,
} from 'lucide-react';

interface ArScannerViewProps {
  onSwitchToSimulator: () => void;
  onOpenTargetModal: () => void;
  target?: ArTargetWithPayload;
}

type ScanStatus = 'initializing' | 'scanning' | 'target_found' | 'target_lost' | 'error';

interface MindARAnchor {
  group: THREE.Group;
  onTargetFound: (() => void) | null;
  onTargetLost: (() => void) | null;
}

interface MindARInstance {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  video?: HTMLVideoElement;
  addAnchor: (index: number) => MindARAnchor;
  start: () => Promise<void>;
  stop: () => void;
}

export function ArScannerView({ onSwitchToSimulator, onOpenTargetModal, target }: ArScannerViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mindarRef = useRef<MindARInstance | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const payloadsRef = useRef<ArPayloads | null>(null);

  const [status, setStatus] = useState<ScanStatus>('initializing');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [retryKey, setRetryKey] = useState<number>(0);

  // Initialize MindAR and Three.js
  useEffect(() => {
    let isCancelled = false;

    async function initAR() {
      if (!containerRef.current) return;

      try {
        const MindARThreeClass = await loadMindARThree();
        if (isCancelled) return;

        // Clear any prior children in container
        containerRef.current.innerHTML = '';

        const mindFileUrl = target?.mind_file_url || '/ar/card.mind';
        const targetIndex = target?.target_index ?? 0;
        const aspect = target?.aspect_ratio && target.aspect_ratio > 0 ? target.aspect_ratio : 1.6;

        const objectsToRender: ArObject3D[] = (target?.objects && target.objects.length > 0)
          ? target.objects
          : [
              {
                id: 'fallback-video',
                tracker_id: target?.id || 'default',
                name: 'Video Kenangan',
                type: 'video',
                asset_url: '/ar/sample-video.mp4',
                scale: [1, 1 / aspect, 1],
                position: [0, 0, 0],
                rotation: [0, 0, 0],
                auto_rotate: false,
                loop: true,
                has_audio: true,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            ];

        const mindarThree = new (MindARThreeClass as unknown as {
          new (opts: Record<string, unknown>): MindARInstance;
        })({
          container: containerRef.current,
          imageTargetSrc: mindFileUrl,
          uiLoading: 'no',
          uiScanning: 'no',
          uiError: 'no',
          filterMinCF: 0.001,
          filterBeta: 1000,
          warmupTolerance: 5,
          missTolerance: 5,
        });

        mindarRef.current = mindarThree;

        const { renderer, scene, camera } = mindarThree;
        rendererRef.current = renderer;

        // Ensure proper color encoding
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        // Group anchored to image target index
        const anchor = mindarThree.addAnchor(targetIndex);

        // Instantiate all active 3D, video, and mesh payloads
        const payloads = createArPayloads(objectsToRender, {
          onError: (msg) => {
            console.warn('AR payload warning:', msg);
          },
        });
        payloadsRef.current = payloads;
        anchor.group.add(payloads.group);

        if (payloads.videos.length > 0) {
          videoRef.current = payloads.videos[0];
        }

        // Neo-brutalist 3D Frame around the primary marker
        const planeW = 1.0;
        const planeH = planeW / aspect;
        const planeGeo = new THREE.PlaneGeometry(planeW, planeH);
        const borderGeo = new THREE.EdgesGeometry(planeGeo);
        const borderMat = new THREE.LineBasicMaterial({
          color: 0xfd5392,
          linewidth: 3,
        });
        const borderLine = new THREE.LineSegments(borderGeo, borderMat);
        borderLine.position.z = 0.002;
        anchor.group.add(borderLine);

        // Corner accent dots
        const cornerGeo = new THREE.BoxGeometry(0.04, 0.04, 0.01);
        const cornerMat = new THREE.MeshBasicMaterial({ color: 0x4150b1 });
        const halfW = planeW / 2;
        const halfH = planeH / 2;
        const corners = [
          [-halfW, -halfH],
          [halfW, -halfH],
          [-halfW, halfH],
          [halfW, halfH],
        ];
        corners.forEach(([x, y]) => {
          const c = new THREE.Mesh(cornerGeo, cornerMat);
          c.position.set(x, y, 0.005);
          anchor.group.add(c);
        });

        // Ambient and directional lighting for 3D elements
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
        scene.add(ambientLight);
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        dirLight.position.set(2, 3, 4);
        scene.add(dirLight);

        // Setup Target Handlers
        anchor.onTargetFound = () => {
          setStatus('target_found');
          payloads.play().then(() => {
            setIsVideoPlaying(true);
          }).catch((err) => {
            console.warn('Video/media autoplay constrained:', err);
          });
        };

        anchor.onTargetLost = () => {
          setStatus('target_lost');
          payloads.pause();
          setIsVideoPlaying(false);
        };

        // Start AR camera & tracking loop
        await mindarThree.start();
        if (!isCancelled) {
          setStatus('scanning');
        }

        const clock = new THREE.Clock();
        // Continuous render loop managed by Three.js
        renderer.setAnimationLoop(() => {
          const delta = clock.getDelta();
          payloads.update(delta);
          renderer.render(scene, camera);
        });
      } catch (err: unknown) {
        if (isCancelled) return;
        console.error('AR initialization error:', err);
        setStatus('error');
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('Permission') || msg.includes('NotAllowedError')) {
          setErrorMessage('Akses kamera ditolak. Mohon izinkan akses kamera di pengaturan peramban Anda untuk memindai AR.');
        } else if (msg.includes('NotFound') || msg.includes('DevicesNotFoundError')) {
          setErrorMessage('Kamera tidak ditemukan pada perangkat Anda. Silakan coba gunakan Simulator 3D.');
        } else {
          setErrorMessage('Gagal memuat sistem AR: ' + msg);
        }
      }
    }

    initAR();

    return () => {
      isCancelled = true;
      if (payloadsRef.current) {
        payloadsRef.current.dispose();
        payloadsRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = '';
      }
      if (mindarRef.current) {
        try {
          mindarRef.current.stop();
          const videoEl = mindarRef.current.video;
          if (videoEl && videoEl.srcObject) {
            const stream = videoEl.srcObject as MediaStream;
            stream.getTracks().forEach((track) => track.stop());
          }
        } catch (e) {
          console.warn('Error stopping MindAR:', e);
        }
      }
      if (rendererRef.current) {
        rendererRef.current.setAnimationLoop(null);
        rendererRef.current.dispose();
      }
    };
  }, [
    retryKey,
    target?.id,
    target?.mind_file_url,
    target?.aspect_ratio,
    target?.target_index,
    target?.objects,
  ]);

  // Handle retry
  const handleRetry = () => {
    setStatus('initializing');
    setErrorMessage('');
    setRetryKey((k) => k + 1);
  };

  // Audio Toggle
  const toggleAudio = () => {
    const nextMuted = !isMuted;
    if (payloadsRef.current) {
      payloadsRef.current.setMuted(nextMuted);
    }
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted && videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
      }
    }
    setIsMuted(nextMuted);
  };

  return (
    <div className={styles.viewport}>
      {/* MindAR Three.js Canvas Container */}
      <div
        ref={containerRef}
        className={styles.scene}
      />

      <div className={styles.hud}>
      {/* HUD Layer: Top Status Bar */}
      <div className="flex items-start justify-between gap-2 min-w-0">
        {/* Status Pill */}
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto min-w-0 flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-black shadow-[3px_3px_0px_0px_#000000] text-[10px] sm:text-xs font-mono font-bold [&>svg]:shrink-0 [&>span:first-child]:shrink-0"
        >
          {status === 'initializing' && (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#4150B1]" />
              <span>MEMUAT ENGINE AR...</span>
            </>
          )}
          {status === 'scanning' && (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse border border-black" />
              <span>MENCARI FOTO BUKU TAHUNAN...</span>
            </>
          )}
          {status === 'target_found' && (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-[#FD5392] border border-black" />
              <span className="text-[#FD5392] font-black">TARGET TERKUNCI • KENANGAN AKTIF</span>
            </>
          )}
          {status === 'target_lost' && (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-400 border border-black" />
              <span>TARGET TERLEPAS • ARAHKAN KE FOTO</span>
            </>
          )}
          {status === 'error' && (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-[#F86F64]" />
              <span className="text-[#F86F64]">KAMERA GAGAL</span>
            </>
          )}
        </div>

        {/* Quick Help & Target Preview Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onOpenTargetModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F6BF75] hover:bg-[#e0ad64] text-black font-bold text-xs border-2 border-black shadow-[2px_2px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
            title="Lihat foto target untuk di-scan"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Foto Target</span>
          </button>
        </div>
      </div>

      {/* HUD Reticle Overlay (Active when scanning or target found) */}
      <div className={styles.scanArea}>
      {(status === 'scanning' || status === 'target_lost' || status === 'target_found') && (
          <div
            data-testid="ar-reticle"
            className={`${styles.reticle} ${status === 'target_found' ? styles.locked : ''}`}
          >
            {status !== 'target_found' && <div className={styles.scanline} />}
            {/* Corner brackets */}
            <div className="absolute -top-2 -left-2 w-6 h-6 border-t-4 border-l-4 border-[#FD5392]" />
            <div className="absolute -top-2 -right-2 w-6 h-6 border-t-4 border-r-4 border-[#FD5392]" />
            <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-4 border-l-4 border-[#FD5392]" />
            <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-4 border-r-4 border-[#FD5392]" />

            {/* Target Found Indicator Badge */}
            {status === 'target_found' && (
              <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 bg-[#FD5392] text-white font-mono text-[10px] font-bold border border-black shadow-[2px_2px_0px_0px_#000000]">
                <Sparkles className="w-3 h-3" />
                <span>VIDEO AR TERKUNCI</span>
              </div>
            )}
          </div>
      )}
      </div>

      <div className="flex flex-col items-center gap-3">
      {/* Floating Audio Unmute Pill (Prominently displayed when video is playing) */}
      {status === 'target_found' && isVideoPlaying && (
          <div className="flex justify-center pointer-events-none">
          <button
            onClick={toggleAudio}
            className="pointer-events-auto flex items-center gap-2 px-4 py-2 bg-[#FD5392] hover:bg-[#e04580] text-white font-bold text-xs border-2 border-black shadow-[4px_4px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>KLIK UNTUK SUARA KENANGAN (UNMUTE)</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>SUARA AKTIF (KLIK UNTUK MUTE)</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Bottom Controls Bar */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onSwitchToSimulator}
            className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-neutral-100 text-black font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
          >
            <Layers className="w-3.5 h-3.5 text-[#4150B1]" />
            <span>Beralih ke Simulator 3D</span>
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={handleRetry}
            disabled={status === 'initializing'}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-neutral-100 disabled:opacity-50 text-black font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
            title="Muat ulang kamera"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${status === 'initializing' ? 'animate-spin' : ''}`} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      </div>
      </div>

      {/* Error Overlay */}
      {status === 'error' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/85 backdrop-blur-sm text-black">
          <div className="max-w-md w-full bg-[#F8F6EF] border-2 border-black p-6 shadow-[6px_6px_0px_0px_#000000] space-y-4">
            <div className="flex items-center gap-2 text-[#F86F64] font-black font-space text-lg border-b-2 border-black pb-2">
              <Camera className="w-5 h-5 text-black" />
              <span>KAMERA TIDAK TERHUBUNG</span>
            </div>
            <p className="text-xs text-neutral-800 leading-relaxed font-medium">
              {errorMessage || 'Peramban tidak dapat mengakses modul kamera perangkat Anda.'}
            </p>
            <div className="p-3 bg-white border border-black text-xs space-y-1">
              <span className="font-bold block text-neutral-900">Solusi Cepat:</span>
              <ul className="list-disc list-inside text-neutral-600 space-y-0.5 text-[11px]">
                <li>Pastikan URL diakses melalui protokol aman (HTTPS atau localhost).</li>
                <li>Periksa izin kamera di ikon gembok pada bilah alamat peramban.</li>
                <li>Atau langsung gunakan Simulator 3D interaktif tanpa kamera.</li>
              </ul>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={onSwitchToSimulator}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#4150B1] hover:bg-[#344192] text-white font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <Layers className="w-4 h-4" />
                Buka Simulator 3D Sekarang
              </button>
              <button
                onClick={handleRetry}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-white hover:bg-neutral-100 text-black font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Coba Lagi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
