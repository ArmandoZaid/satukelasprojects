'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, MessageSquare, X } from 'lucide-react';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';

const navLinks = [
  { label: 'Beranda', href: '/' },
  { label: 'Layanan', href: '/services' },
  { label: 'Portofolio', href: '/portfolio' },
  { label: 'Buku Digital', href: '/yearbooks' },
  { label: 'Artikel', href: '/articles' },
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
    <header className="fixed inset-x-0 top-0 z-50 border-b-2 border-black bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-18 items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Satukelas Projects, kembali ke beranda"
            className="group flex min-h-11 min-w-0 items-center gap-2.5 rounded-sm py-1 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FD5392]"
          >
            <div className="relative flex items-center justify-center">
              <Image
                src={settings?.logo_url || '/brand/satukelas-logo-tight.png'}
                alt={settings?.logo_alt || 'Satukelas Projects'}
                width={160}
                height={settings?.logo_height || 40}
                priority
                unoptimized
                className="h-9 sm:h-10 w-auto object-contain transition-transform duration-150 group-hover:scale-105"
                style={{ maxHeight: `${Math.max(28, Math.min(60, settings?.logo_height || 40))}px` }}
              />
            </div>
            {settings?.logo_variant === 'logo_and_text' && (
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-base font-black tracking-tight text-black">
                  Satukelas
                </span>
                <span className="block truncate text-xs font-bold text-black">
                  Projects
                </span>
              </span>
            )}
          </Link>

          <nav aria-label="Navigasi utama" className="hidden self-stretch lg:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex min-h-11 items-center border-x border-transparent px-4 text-sm font-semibold text-black transition-colors duration-150 focus-visible:z-10 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#FD5392] ${
                    active
                      ? 'border-black bg-[#FD5392]'
                      : 'hover:border-black hover:bg-[#FFF4F8]'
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
              className="hidden min-h-11 items-center gap-2 rounded-md border-2 border-black bg-[#FD5392] px-4 text-sm font-bold text-black transition-colors duration-150 hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] sm:flex"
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
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border-2 border-black bg-white px-3 text-sm font-bold text-black transition-colors duration-150 hover:bg-[#FFF4F8] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] lg:hidden"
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
            className="border-t-2 border-black pb-4 pt-3 lg:hidden"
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
                    className={`flex min-h-11 items-center rounded-md border-2 border-black px-4 text-sm font-semibold text-black focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] ${
                      active ? 'bg-[#FD5392]' : 'bg-white hover:bg-[#FFF4F8]'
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
                className="flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-black bg-[#FD5392] px-4 text-sm font-bold text-black focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] sm:hidden"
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
