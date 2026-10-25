'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { loadMindARThree } from '@/lib/mindar';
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

export function ArScannerView({ onSwitchToSimulator, onOpenTargetModal }: ArScannerViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mindarRef = useRef<MindARInstance | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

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

        const mindarThree = new (MindARThreeClass as unknown as {
          new (opts: Record<string, unknown>): MindARInstance;
        })({
          container: containerRef.current,
          imageTargetSrc: '/ar/card.mind',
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

        // Create video element for target overlay
        const video = document.createElement('video');
        video.src = '/ar/sample-video.mp4';
        video.crossOrigin = 'anonymous';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        videoRef.current = video;

        const videoTexture = new THREE.VideoTexture(video);
        videoTexture.minFilter = THREE.LinearFilter;
        videoTexture.magFilter = THREE.LinearFilter;
        videoTexture.colorSpace = THREE.SRGBColorSpace;

        // Group anchored to image target 0 (1:1.6 width-to-height ratio for business/yearbook card)
        const anchor = mindarThree.addAnchor(0);

        // Main video plane (width: 1.0, height: 0.625 for 16:10 aspect ratio)
        const planeGeo = new THREE.PlaneGeometry(1.0, 0.625);
        const planeMat = new THREE.MeshBasicMaterial({
          map: videoTexture,
          side: THREE.DoubleSide,
        });
        const videoPlane = new THREE.Mesh(planeGeo, planeMat);
        anchor.group.add(videoPlane);

        // Neo-brutalist 3D Frame around the video plane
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
        const corners = [
          [-0.5, -0.3125],
          [0.5, -0.3125],
          [-0.5, 0.3125],
          [0.5, 0.3125],
        ];
        corners.forEach(([x, y]) => {
          const c = new THREE.Mesh(cornerGeo, cornerMat);
          c.position.set(x, y, 0.005);
          anchor.group.add(c);
        });

        // Ambient lighting for standard scene elements
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
        scene.add(ambientLight);

        // Setup Target Handlers
        anchor.onTargetFound = () => {
          setStatus('target_found');
          video.play().then(() => {
            setIsVideoPlaying(true);
          }).catch((err) => {
            console.warn('Video autoplay constrained:', err);
          });
        };

        anchor.onTargetLost = () => {
          setStatus('target_lost');
          video.pause();
          setIsVideoPlaying(false);
        };

        // Start AR camera & tracking loop
        await mindarThree.start();
        if (!isCancelled) {
          setStatus('scanning');
        }

        // Continuous render loop managed by Three.js
        renderer.setAnimationLoop(() => {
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
  }, [retryKey]);

  // Handle retry
  const handleRetry = () => {
    setStatus('initializing');
    setErrorMessage('');
    setRetryKey((k) => k + 1);
  };

  // Audio Toggle
  const toggleAudio = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <div className="relative w-full h-[650px] max-h-[85vh] bg-black border-2 border-black overflow-hidden select-none">
      {/* MindAR Three.js Canvas Container */}
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full [&>video]:absolute [&>video]:inset-0 [&>video]:w-full [&>video]:h-full [&>video]:object-cover [&>canvas]:absolute [&>canvas]:inset-0 [&>canvas]:w-full [&>canvas]:h-full [&>canvas]:z-10"
      />

      {/* HUD Layer: Top Status Bar */}
      <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
        {/* Status Pill */}
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-black shadow-[3px_3px_0px_0px_#000000] text-xs font-mono font-bold"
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
      {(status === 'scanning' || status === 'target_lost' || status === 'target_found') && (
        <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center p-8">
          <div
            className={`relative w-64 h-80 sm:w-80 sm:h-96 border-2 transition-all duration-300 ${
              status === 'target_found'
                ? 'border-[#FD5392] shadow-[0_0_20px_rgba(253,83,146,0.6)]'
                : 'border-white/50 border-dashed'
            }`}
          >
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
        </div>
      )}

      {/* Floating Audio Unmute Pill (Prominently displayed when video is playing) */}
      {status === 'target_found' && isVideoPlaying && (
        <div className="absolute bottom-20 inset-x-0 z-30 flex justify-center pointer-events-none">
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
      <div className="absolute bottom-4 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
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
