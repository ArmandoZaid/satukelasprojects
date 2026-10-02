'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';
import { 
  Camera, 
  MapPin, 
  Phone, 
  Mail, 
  ExternalLink, 
  Heart,
  Sparkles
} from 'lucide-react';
import { InstagramIcon } from '@/components/ui/icons';

export function Footer() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  const s = settings;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-800/80 bg-neutral-950 text-neutral-400 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-neutral-800/60">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-neutral-950 font-black shadow-lg shadow-amber-500/20">
                <Camera className="w-5 h-5 text-neutral-950" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight text-white">
                  SATUKELAS <span className="text-amber-400">PROJECTS</span>
                </span>
                <span className="text-[10px] tracking-widest text-neutral-500 uppercase">
                  SURABAYA • INDONESIA
                </span>
              </div>
            </Link>

            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Vendor kreatif spesialis Buku Tahunan Sekolah (AR), Video Profile, 
              Dokumentasi Wisuda, dan After Movie. Menghidupkan memori masa sekolah 
              dengan teknologi interaktif dan visual sinematik berkelas.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={s?.instagram_url || 'https://instagram.com/satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-300 hover:text-amber-400 hover:border-amber-500/40 transition-colors"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={s?.tiktok_url || 'https://tiktok.com/@satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-xs font-bold text-neutral-300 hover:text-amber-400 hover:border-amber-500/40 transition-colors"
                aria-label="TikTok"
              >
                TikTok
              </a>
              <a
                href={s?.threads_url || 'https://threads.net/@satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-xs font-bold text-neutral-300 hover:text-amber-400 hover:border-amber-500/40 transition-colors"
                aria-label="Threads"
              >
                Threads
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Navigasi</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-amber-400 transition-colors">Beranda</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-400 transition-colors">Tentang Kami</Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-amber-400 transition-colors">Daftar Layanan</Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-amber-400 transition-colors">Portofolio Showcase</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-400 transition-colors">Hubungi Kami</Link>
              </li>
            </ul>
          </div>

          {/* Layanan Kami */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Layanan Kreatif</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/services/buku-tahunan-sekolah-ar" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Buku Tahunan (AR)
                </Link>
              </li>
              <li>
                <Link href="/services/video-profile-sekolah" className="hover:text-amber-400 transition-colors">
                  Video Profile Sekolah
                </Link>
              </li>
              <li>
                <Link href="/services/after-movie-event-sekolah" className="hover:text-amber-400 transition-colors">
                  After Movie & Pensi
                </Link>
              </li>
              <li>
                <Link href="/services/wisuda-livestreaming" className="hover:text-amber-400 transition-colors">
                  Live Streaming Wisuda
                </Link>
              </li>
              <li>
                <Link href="/services/school-branding-merchandise" className="hover:text-amber-400 transition-colors">
                  Merch & School Branding
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak & Lokasi */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Kantor & Info</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{s?.address || 'Jl. Ahmad Yani No. 88, Wonokromo'}, {s?.city || 'Surabaya, Jawa Timur'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <a 
                  href={`https://wa.me/${s?.whatsapp_number || '6281234567890'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {s?.whatsapp_display || '+62 812-3456-7890'}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`mailto:${s?.email || 'satukelasprojects@gmail.com'}`} className="hover:text-white transition-colors">
                  {s?.email || 'satukelasprojects@gmail.com'}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© {currentYear} Satukelas Projects. Seluruh hak cipta dilindungi undang-undang.</p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-amber-400 transition-colors">
              Panel Admin
            </Link>
            <span>•</span>
            <span>Surabaya Creative Production House</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
