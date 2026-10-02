'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Menu, MessageSquare, X } from 'lucide-react';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';

const navLinks = [
  { label: 'Beranda', href: '/' },
  { label: 'Layanan', href: '/services' },
  { label: 'Portofolio', href: '/portfolio' },
  { label: 'Tentang', href: '/about' },
  { label: 'Kontak', href: '/contact' },
];

const mobileMenuId = 'public-mobile-navigation';

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileMenuOpen]);

  const waNumber = settings?.whatsapp_number || '6281234567890';
  const waMessage = encodeURIComponent(
    'Halo Satukelas Projects, saya ingin konsultasi mengenai proyek sekolah.'
  );
  const waUrl = `https://wa.me/${waNumber}?text=${waMessage}`;
  const isActive = (href: string) =>
    href === '/' ? pathname === href : pathname.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto max-w-7xl rounded-2xl border-2 border-black bg-[#FDFBF7] px-3 shadow-[4px_4px_0_0_#000] sm:px-4">
        <div className="flex min-h-16 items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Satukelas Projects, kembali ke beranda"
            className="group flex min-h-11 min-w-0 items-center gap-2 rounded-xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black sm:gap-3"
          >
            <span className="flex size-10 shrink-0 -rotate-2 items-center justify-center rounded-lg border-2 border-black bg-[#FACC15] shadow-[3px_3px_0_0_#000] transition-transform duration-150 group-hover:rotate-0">
              <Camera className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 leading-none">
              <span className="block truncate text-sm font-black tracking-tight text-black sm:text-base">
                SATUKELAS
              </span>
              <span className="mt-1 block truncate text-[10px] font-black uppercase tracking-[0.12em] text-black">
                Projects
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-black transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black lg:px-4 ${
                    active ? 'border-2 border-black bg-[#FACC15]' : 'hover:bg-[#F5F2EA]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-4 text-xs font-black uppercase tracking-[0.06em] text-black shadow-[3px_3px_0_0_#000] transition-[transform,box-shadow] duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_#000] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black sm:flex"
            >
              <MessageSquare className="size-4" aria-hidden="true" />
              Tanya WhatsApp
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileMenuId}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-3 text-sm font-black text-black shadow-[3px_3px_0_0_#000] transition-[transform,box-shadow] duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_#000] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id={mobileMenuId}
            aria-label="Navigasi seluler"
            className="border-t-2 border-black pb-3 pt-3 lg:hidden"
          >
            <div className="grid gap-2">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-11 items-center rounded-xl border-2 border-black px-4 text-sm font-black text-black focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black ${
                      active ? 'bg-[#FACC15]' : 'bg-white hover:bg-[#F5F2EA]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-4 text-xs font-black uppercase tracking-[0.06em] text-black shadow-[3px_3px_0_0_#000] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black sm:hidden"
              >
                <MessageSquare className="size-4" aria-hidden="true" />
                Tanya WhatsApp
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
