'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { ArTargetWithPayload } from '@/types';
import {
  Camera,
  Layers,
  ArrowLeft,
  Sparkles,
  Smartphone,
  MessageCircle,
  Eye,
} from 'lucide-react';
import { TargetPreviewModal } from './TargetPreviewModal';
import { useSiteSettings } from '@/components/layout/SiteSettingsProvider';
import { buildWhatsappUrl, contactCtaLabel, whatsappLinkProps } from '@/lib/public-contact';
import { checkBrowserArCapabilities } from '@/lib/mindar';
import { INITIAL_AR_TRACKERS, INITIAL_AR_OBJECTS } from '@/lib/data/mock-data';

const DEFAULT_INITIAL_TARGETS: ArTargetWithPayload[] = INITIAL_AR_TRACKERS.map((t) => ({
  ...t,
  objects: INITIAL_AR_OBJECTS.filter((o) => o.tracker_id === t.id),
}));

// Dynamic import of 3D and AR scanner views with SSR disabled
const ArScannerView = dynamic(
  () => import('./ArScannerView').then((m) => m.ArScannerView),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center h-[600px] bg-black text-white p-6 border-2 border-black">
        <div className="w-12 h-12 border-4 border-[#FD5392] border-t-transparent animate-spin mb-4" />
        <p className="font-mono text-sm font-bold tracking-wider">MENYIAPKAN SCANNER WEBAR...</p>
      </div>
    ),
  }
);

const ArSimulatorView = dynamic(
  () => import('./ArSimulatorView').then((m) => m.ArSimulatorView),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center h-[600px] bg-[#121214] text-white p-6 border-2 border-black">
        <div className="w-12 h-12 border-4 border-[#4150B1] border-t-transparent animate-spin mb-4" />
        <p className="font-mono text-sm font-bold tracking-wider">MEMUAT SIMULATOR 3D THREE.JS...</p>
      </div>
    ),
  }
);

export function ArDemoClient() {
  const settings = useSiteSettings();
  const arConsultLink = whatsappLinkProps(
    buildWhatsappUrl(
      settings?.whatsapp_number,
      'Halo Satukelas Projects, saya tertarik dengan fitur Augmented Reality (AR) untuk Buku Tahunan Sekolah kami.'
    )
  );
  const [activeMode, setActiveMode] = useState<'scanner' | 'simulator'>(() => {
    if (typeof window !== 'undefined') {
      const caps = checkBrowserArCapabilities();
      if (!caps.hasGetUserMedia) {
        return 'simulator';
      }
    }
    return 'scanner';
  });
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [targets, setTargets] = useState<ArTargetWithPayload[]>(DEFAULT_INITIAL_TARGETS);
  const [selectedTargetId, setSelectedTargetId] = useState<string>(DEFAULT_INITIAL_TARGETS[0]?.id || '');

  useEffect(() => {
    let isCancelled = false;
    async function loadActiveTargets() {
      try {
        const res = await fetch('/api/ar-targets');
        if (!res.ok) return;
        const data = await res.json();
        const incoming = (data.trackers || data.targets) as ArTargetWithPayload[] | undefined;
        if (!isCancelled && Array.isArray(incoming)) {
          setTargets(incoming);
          if (incoming.length > 0) {
            setSelectedTargetId((current) => {
              const exists = incoming.some((t: ArTargetWithPayload) => t.id === current);
              return exists ? current : incoming[0].id;
            });
          } else {
            setSelectedTargetId('');
          }
        }
      } catch {
        // Fallback gracefully to default targets
      }
    }
    loadActiveTargets();
    return () => {
      isCancelled = true;
    };
  }, []);

  const activeTarget = targets.find((t) => t.id === selectedTargetId) || targets[0];

  return (
    <div className="min-h-screen bg-[#F8F6EF] text-black">
      {/* Top Header Navigation */}
      <header className="border-b-2 border-black bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F6EF] hover:bg-neutral-200 text-black font-bold text-xs border-2 border-black shadow-[2px_2px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </Link>
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#FD5392] border border-black" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-600">
                LABS & INNOVATION • SATUKELAS WEBAR
              </span>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center p-1 bg-[#F8F6EF] border-2 border-black shadow-[2px_2px_0px_0px_#000000]">
            <button
              onClick={() => setActiveMode('scanner')}
              className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold font-mono transition-all ${
                activeMode === 'scanner'
                  ? 'bg-black text-white shadow-[1px_1px_0px_0px_#000000]'
                  : 'text-neutral-700 hover:text-black'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>KAMERA ASLI</span>
            </button>
            <button
              onClick={() => setActiveMode('simulator')}
              className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold font-mono transition-all ${
                activeMode === 'simulator'
                  ? 'bg-[#4150B1] text-white shadow-[1px_1px_0px_0px_#000000]'
                  : 'text-neutral-700 hover:text-black'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>SIMULATOR 3D</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Title & Description */}
        <section className="bg-white border-2 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] relative overflow-hidden">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FD5392] text-white border-2 border-black font-mono font-bold text-xs shadow-[2px_2px_0px_0px_#000000]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ZERO-INSTALL WEBAR EXPERIMENT</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black font-space tracking-tight text-neutral-900 leading-tight">
              DEMO AUGMENTED REALITY (AR) BUKU TAHUNAN
            </h1>
            <p className="text-sm sm:text-base text-neutral-700 font-medium leading-relaxed">
              Rasakan pengalaman membaca buku tahunan masa depan di mana lembaran foto cetak dapat berbicara. Cukup pindai menggunakan peramban smartphone Anda tanpa perlu mengunduh aplikasi tambahan di App Store maupun Play Store.
            </p>
          </div>

          {/* Quick CTA to Target Card */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F6BF75] hover:bg-[#e0ad64] text-black font-bold text-xs sm:text-sm border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
            >
              <Eye className="w-4 h-4" />
              <span>Lihat Foto Target untuk Dipindai</span>
            </button>

            <span className="text-xs font-mono text-neutral-500 font-bold hidden sm:inline">
              MINDAR + THREE.JS • 60 FPS CLIENT ENGINE
            </span>
          </div>
        </section>

        {/* Dynamic Targets Selector when multiple exist */}
        {targets.length > 1 && (
          <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000000] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#4150B1] border border-black" />
              <span className="font-mono text-xs font-black uppercase text-neutral-800">
                PILIH TARGET MARKER BUKU TAHUNAN:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {targets.map((t) => {
                const isSelected = (activeTarget?.id === t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTargetId(t.id)}
                    className={`px-3 py-1.5 text-xs font-bold border-2 border-black transition-all ${
                      isSelected
                        ? 'bg-[#FD5392] text-white shadow-[2px_2px_0px_0px_#000000]'
                        : 'bg-[#F8F6EF] text-neutral-800 hover:bg-neutral-200'
                    }`}
                  >
                    #{t.target_index}: {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* AR Viewport Section */}
        <section aria-label="AR Viewport Area" className="shadow-[6px_6px_0px_0px_#000000]">
          {targets.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-white border-2 border-black text-center space-y-3">
              <span className="w-3 h-3 bg-[#FD5392] border border-black inline-block" />
              <p className="font-bold text-neutral-800">Belum ada target AR aktif.</p>
              <p className="text-xs text-neutral-500 font-mono">Silakan aktifkan target marker melalui Admin Panel.</p>
            </div>
          ) : activeMode === 'scanner' ? (
            <ArScannerView
              onSwitchToSimulator={() => setActiveMode('simulator')}
              onOpenTargetModal={() => setIsModalOpen(true)}
              target={activeTarget}
            />
          ) : (
            <ArSimulatorView
              onSwitchToScanner={() => setActiveMode('scanner')}
              onOpenTargetModal={() => setIsModalOpen(true)}
              target={activeTarget}
            />
          )}
        </section>

        {/* Instruction Steps & Value Props */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000000] space-y-2">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 flex items-center justify-center bg-[#FD5392] text-white font-mono font-black border-2 border-black">
                01
              </span>
              <Smartphone className="w-5 h-5 text-neutral-600" />
            </div>
            <h3 className="font-space font-black text-lg">Buka di Smartphone</h3>
            <p className="text-xs text-neutral-700 leading-relaxed font-medium">
              Akses halaman ini langsung lewat Chrome (Android) atau Safari (iOS). Tidak memerlukan instalasi aplikasi tambahan.
            </p>
          </div>

          <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000000] space-y-2">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 flex items-center justify-center bg-[#4150B1] text-white font-mono font-black border-2 border-black">
                02
              </span>
              <Eye className="w-5 h-5 text-neutral-600" />
            </div>
            <h3 className="font-space font-black text-lg">Arahkan ke Foto</h3>
            <p className="text-xs text-neutral-700 leading-relaxed font-medium">
              Buka foto target di layar monitor atau cetak di kertas, lalu arahkan lensa kamera ponsel Anda tepat ke arah foto tersebut.
            </p>
          </div>

          <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000000] space-y-2">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 flex items-center justify-center bg-[#F6BF75] text-black font-mono font-black border-2 border-black">
                03
              </span>
              <Sparkles className="w-5 h-5 text-neutral-600" />
            </div>
            <h3 className="font-space font-black text-lg">Video & Suara Berputar</h3>
            <p className="text-xs text-neutral-700 leading-relaxed font-medium">
              Seketika foto akan berubah menjadi layar video bergerak. Sentuh tombol suara untuk mendengarkan pesan kenangan teman sekelas.
            </p>
          </div>
        </section>

        {/* Consultation Callout Banner */}
        <section className="bg-white border-2 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="inline-block px-2.5 py-0.5 bg-[#F8F6EF] border border-black font-mono font-bold text-xs">
              KONSULTASI BUKU TAHUNAN BER-AR
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-space">
              Ingin Buku Tahunan Sekolah Anda Memiliki Fitur AR Ini?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl font-medium">
              Diskusikan konsep pemotretan, produksi video BTS, dan integrasi WebAR interaktif untuk angkatan sekolah Anda bersama tim Satukelas Projects.
            </p>
          </div>

          <a
            {...arConsultLink}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#FD5392] hover:bg-[#e04580] text-white font-bold text-sm border-2 border-black shadow-[4px_4px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{contactCtaLabel(arConsultLink, 'Konsultasi Fitur AR via WhatsApp', 'Konsultasi Fitur AR lewat formulir kontak')}</span>
          </a>
        </section>
      </main>

      {/* Target Preview Modal */}
      <TargetPreviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        imageUrl={activeTarget?.image_url}
        title={activeTarget?.name}
        subtitle={activeTarget ? `TARGET #${activeTarget.target_index}: ${activeTarget.school_name || 'SATUKELAS MEMORIES'}` : undefined}
      />
    </div>
  );
}
