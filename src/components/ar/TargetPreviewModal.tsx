'use client';

import React from 'react';
import Image from 'next/image';
import { X, Download, ExternalLink, HelpCircle, Sparkles } from 'lucide-react';

interface TargetPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl?: string;
  title?: string;
  subtitle?: string;
}

export function TargetPreviewModal({
  isOpen,
  onClose,
  imageUrl = '/ar/card.png',
  title = 'KARTU TARGET FOTO AR',
  subtitle = 'TARGET #01: SATUKELAS MEMORIES',
}: TargetPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="target-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg bg-[#F8F6EF] border-2 border-black shadow-[6px_6px_0px_0px_#000000] p-6 text-black max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-[#FD5392] border-2 border-black text-white font-bold text-sm shadow-[2px_2px_0px_0px_#000000]">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              {title !== 'KARTU TARGET FOTO AR' && (
                <span className="font-mono text-[10px] font-bold text-neutral-600 uppercase tracking-wider block">
                  KARTU TARGET FOTO AR
                </span>
              )}
              <h2 id="target-modal-title" className="text-lg font-black font-space tracking-tight">
                {title}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1 border-2 border-black bg-white hover:bg-[#FD5392] hover:text-white transition-colors duration-150 shadow-[2px_2px_0px_0px_#000000]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="mt-4 space-y-4">
          <p className="text-sm font-medium text-neutral-800 leading-relaxed">
            Arahkan kamera smartphone Anda ke foto/kartu target di bawah ini untuk melihat video pesan kenangan angkatan berputar langsung di atas foto cetak:
          </p>

          {/* Target Card Image with Contra Styling */}
          <div className="relative border-2 border-black bg-white p-3 shadow-[4px_4px_0px_0px_#000000]">
            <div
              className="relative aspect-[16/10] w-full h-52 sm:h-64 overflow-hidden border border-black bg-neutral-100 flex items-center justify-center"
              style={{ position: 'relative', height: '240px' }}
            >
              <Image
                src={imageUrl}
                alt="Target Marker Satukelas AR Yearbook"
                fill
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-contain"
                priority
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs font-mono font-bold text-neutral-600">
              <span>{subtitle}</span>
              <span className="text-[#4150B1]">STATUS: AKTIF</span>
            </div>
          </div>

          {/* Quick instructions */}
          <div className="p-3 bg-white border-2 border-black space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-[#4150B1] shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Cara Memindai:</strong>
                <ol className="list-decimal list-inside space-y-1 text-neutral-700 mt-1">
                  <li>Buka modal ini di layar laptop/komputer Anda atau cetak gambar target.</li>
                  <li>Buka kamera pemindai AR di smartphone Anda pada rute demo ini.</li>
                  <li>Arahkan lensa kamera tepat menghadap ke gambar di atas hingga video terputar.</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={imageUrl}
              download="satukelas-ar-target-card.png"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F6BF75] hover:bg-[#e5b066] text-black font-bold text-sm border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#000000] transition-all"
            >
              <Download className="w-4 h-4" />
              Unduh Gambar Kartu
            </a>
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-neutral-100 text-black font-bold text-sm border-2 border-black shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#000000] transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              Buka di Tab Baru
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
