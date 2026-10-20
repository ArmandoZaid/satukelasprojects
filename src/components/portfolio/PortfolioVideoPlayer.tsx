'use client';

import React from 'react';
import { parseVideoEmbed } from '@/lib/video-embed';
import { Play, ExternalLink, Video } from 'lucide-react';

interface PortfolioVideoPlayerProps {
  videoUrl: string;
  title: string;
}

export function PortfolioVideoPlayer({ videoUrl, title }: PortfolioVideoPlayerProps) {
  const embed = parseVideoEmbed(videoUrl);

  if (!embed) return null;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[4px] border-2 border-black bg-black shadow-[4px_4px_0px_0px_#000]">
      {embed.type === 'youtube' || embed.type === 'vimeo' ? (
        <iframe
          src={embed.embedUrl}
          title={`Video teaser proyek ${title}`}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : embed.type === 'html5' ? (
        <video
          controls
          preload="metadata"
          className="h-full w-full object-contain"
          aria-label={`Video proyek ${title}`}
        >
          <source src={embed.embedUrl} />
          Browser Anda tidak mendukung pemutar video HTML5.
        </video>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-[#F8F6EF] text-black">
          <div className="flex size-14 items-center justify-center rounded-[3px] border-2 border-black bg-[#FFBD12] shadow-[2px_2px_0px_#000] mb-4">
            <Video className="size-7 text-black" />
          </div>
          <h3 className="text-base font-black uppercase tracking-wider mb-2">
            Showreel Video Proyek
          </h3>
          <p className="max-w-md text-xs font-medium text-neutral-700 mb-5">
            Video teaser ini dihosting pada platform eksternal. Klik tombol di bawah untuk menyaksikan dokumentasi lengkap di tab baru.
          </p>
          <a
            href={embed.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-5 py-2.5 text-xs font-black text-black hover:bg-pink-400 shadow-[2px_2px_0px_#000] transition-transform active:translate-x-0.5 active:translate-y-0.5"
          >
            <Play className="size-4 fill-current" />
            Tonton Video di Tab Baru
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
