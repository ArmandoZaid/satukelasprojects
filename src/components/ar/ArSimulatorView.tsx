'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Camera,
  Sparkles,
  HelpCircle,
  Move,
} from 'lucide-react';

interface ArSimulatorViewProps {
  onSwitchToScanner: () => void;
  onOpenTargetModal: () => void;
}

export function ArSimulatorView({ onSwitchToScanner, onOpenTargetModal }: ArSimulatorViewProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const bookGroupRef = useRef<THREE.Group | null>(null);
  const videoPlaneRef = useRef<THREE.Mesh | null>(null);
  const frameBorderRef = useRef<THREE.LineSegments | null>(null);

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isOverlayActive, setIsOverlayActive] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  // Mouse & Touch Orbit State
  const isDraggingRef = useRef(false);
  const previousPointerPos = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0.15, y: -0.2 });

  // Init Three.js Scene
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x121214);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 3.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight.position.set(3, 4, 5);
    scene.add(dirLight);

    const pinkSpot = new THREE.PointLight(0xfd5392, 2.0, 10);
    pinkSpot.position.set(-2, 2, 2);
    scene.add(pinkSpot);

    // Create 3D Book / Photo Card Group
    const bookGroup = new THREE.Group();
    bookGroupRef.current = bookGroup;
    bookGroup.rotation.x = targetRotation.current.x;
    bookGroup.rotation.y = targetRotation.current.y;
    scene.add(bookGroup);

    // Load Target Image Texture
    const textureLoader = new THREE.TextureLoader();
    const cardTexture = textureLoader.load('/ar/card.png');
    cardTexture.colorSpace = THREE.SRGBColorSpace;

    // Book Dimensions: 1.6 x 1.0 x 0.04 (Ratio matches 16:10 card target)
    const bookWidth = 1.6;
    const bookHeight = 1.0;
    const bookDepth = 0.05;

    // Materials for 6 faces: Right, Left, Top, Bottom, Front (Photo), Back
    const coverMaterial = new THREE.MeshStandardMaterial({
      color: 0xf8f6ef,
      roughness: 0.6,
      metalness: 0.1,
    });
    const frontMaterial = new THREE.MeshStandardMaterial({
      map: cardTexture,
      roughness: 0.4,
      metalness: 0.05,
    });
    const materials = [
      coverMaterial, // right
      coverMaterial, // left
      coverMaterial, // top
      coverMaterial, // bottom
      frontMaterial, // front (target photo)
      coverMaterial, // back
    ];

    const bookGeo = new THREE.BoxGeometry(bookWidth, bookHeight, bookDepth);
    const bookMesh = new THREE.Mesh(bookGeo, materials);
    bookGroup.add(bookMesh);

    // Black wireframe edge around the book for neo-brutalist style
    const edgeGeo = new THREE.EdgesGeometry(bookGeo);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 });
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    bookGroup.add(edgeLines);

    // Video Element & Video Texture for AR overlay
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
    videoTexture.colorSpace = THREE.SRGBColorSpace;

    // Video plane sits slightly above front cover
    const videoGeo = new THREE.PlaneGeometry(bookWidth * 0.98, bookHeight * 0.98);
    const videoMat = new THREE.MeshBasicMaterial({
      map: videoTexture,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const videoPlane = new THREE.Mesh(videoGeo, videoMat);
    videoPlane.position.z = bookDepth / 2 + 0.03;
    videoPlane.visible = false;
    videoPlaneRef.current = videoPlane;
    bookGroup.add(videoPlane);

    // 3D Neon pink frame around overlay
    const frameBorderGeo = new THREE.EdgesGeometry(videoGeo);
    const frameBorderMat = new THREE.LineBasicMaterial({
      color: 0xfd5392,
      linewidth: 3,
      transparent: true,
      opacity: 0,
    });
    const frameBorder = new THREE.LineSegments(frameBorderGeo, frameBorderMat);
    frameBorder.position.z = bookDepth / 2 + 0.035;
    frameBorder.visible = false;
    frameBorderRef.current = frameBorder;
    bookGroup.add(frameBorder);

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Smooth damping toward target rotation
      if (bookGroupRef.current) {
        bookGroupRef.current.rotation.x +=
          (targetRotation.current.x - bookGroupRef.current.rotation.x) * 0.1;
        bookGroupRef.current.rotation.y +=
          (targetRotation.current.y - bookGroupRef.current.rotation.y) * 0.1;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = '';
      }
      renderer.dispose();
      bookGeo.dispose();
      videoGeo.dispose();
      frameBorderGeo.dispose();
    };
  }, []);

  // Pointer drag to orbit 3D model
  const onPointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    previousPointerPos.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - previousPointerPos.current.x;
    const deltaY = e.clientY - previousPointerPos.current.y;

    targetRotation.current.y += deltaX * 0.008;
    targetRotation.current.x += deltaY * 0.008;

    // Limit X angle to avoid flipping upside down
    targetRotation.current.x = Math.max(-0.8, Math.min(0.8, targetRotation.current.x));

    previousPointerPos.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = () => {
    isDraggingRef.current = false;
  };

  // Trigger AR Simulation
  const handleSimulateScan = useCallback(() => {
    if (isScanning) return;
    setIsScanning(true);

    // Animate book to face camera nicely
    targetRotation.current = { x: 0.0, y: 0.0 };

    // After brief simulated scanning effect (700ms), reveal video overlay
    setTimeout(() => {
      if (videoPlaneRef.current && frameBorderRef.current && videoRef.current) {
        videoPlaneRef.current.visible = true;
        frameBorderRef.current.visible = true;
        (videoPlaneRef.current.material as THREE.MeshBasicMaterial).opacity = 1;
        (frameBorderRef.current.material as THREE.LineBasicMaterial).opacity = 1;

        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch((e) => console.warn('Simulator video play:', e));

        setIsOverlayActive(true);
      }
      setIsScanning(false);
    }, 800);
  }, [isScanning]);

  // Toggle Video Play/Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  // Toggle Audio
  const toggleAudio = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Reset Scene
  const handleReset = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    if (videoPlaneRef.current && frameBorderRef.current) {
      videoPlaneRef.current.visible = false;
      frameBorderRef.current.visible = false;
      (videoPlaneRef.current.material as THREE.MeshBasicMaterial).opacity = 0;
    }
    targetRotation.current = { x: 0.15, y: -0.2 };
    setIsOverlayActive(false);
    setIsPlaying(false);
  };

  return (
    <div className="relative w-full h-[650px] max-h-[85vh] bg-[#121214] border-2 border-black overflow-hidden select-none">
      {/* 3D Three.js Viewport */}
      <div
        ref={mountRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Top HUD Bar */}
      <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-black shadow-[3px_3px_0px_0px_#000000] text-xs font-mono font-bold">
          <span className="w-2.5 h-2.5 rounded-full bg-[#4150B1] border border-black" />
          <span>SIMULATOR 3D TAHUNAN INTERAKTIF</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onOpenTargetModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F6BF75] hover:bg-[#e0ad64] text-black font-bold text-xs border-2 border-black shadow-[2px_2px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
            title="Lihat target foto"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Info Target</span>
          </button>
        </div>
      </div>

      {/* Interactive Drag Hint */}
      <div className="absolute top-16 left-4 z-10 pointer-events-none flex items-center gap-2 px-3 py-1.5 bg-black/60 text-white/90 text-[11px] font-mono border border-white/20">
        <Move className="w-3.5 h-3.5 text-[#FD5392]" />
        <span>Geser / Sentuh untuk memutar buku 3D</span>
      </div>

      {/* Scanning Laser Effect Overlay */}
      {isScanning && (
        <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-48 h-1 bg-[#FD5392] shadow-[0_0_15px_#FD5392] animate-pulse" />
            <div className="px-3 py-1 bg-black border-2 border-[#FD5392] text-[#FD5392] font-mono font-black text-xs">
              MEMINDAI TARGET FOTO...
            </div>
          </div>
        </div>
      )}

      {/* Bottom Controls Bar */}
      <div className="absolute bottom-4 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {!isOverlayActive ? (
            <button
              onClick={handleSimulateScan}
              disabled={isScanning}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#FD5392] hover:bg-[#e04580] disabled:opacity-50 text-white font-bold text-xs border-2 border-black shadow-[4px_4px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Simulasikan Scan AR</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-neutral-100 text-black font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
              </button>

              <button
                onClick={toggleAudio}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-neutral-100 text-black font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-neutral-500" /> : <Volume2 className="w-3.5 h-3.5 text-[#FD5392]" />}
                <span>{isMuted ? 'Nyalakan Suara' : 'Mute'}</span>
              </button>

              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-neutral-100 text-black font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
                title="Reset simulasi"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onSwitchToScanner}
            className="flex items-center gap-2 px-3.5 py-2 bg-[#4150B1] hover:bg-[#344192] text-white font-bold text-xs border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Beralih ke Kamera Asli</span>
          </button>
        </div>
      </div>
    </div>
  );
}
