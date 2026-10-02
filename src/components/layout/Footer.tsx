'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Camera, Mail, MapPin, MessageSquare } from 'lucide-react';
import { InstagramIcon } from '@/components/ui/icons';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';

const pageLinks = [
  { label: 'Beranda', href: '/' },
  { label: 'Layanan', href: '/services' },
  { label: 'Portofolio', href: '/portfolio' },
  { label: 'Tentang', href: '/about' },
  { label: 'Kontak', href: '/contact' },
];

export function Footer() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  const currentYear = new Date().getFullYear();
  const whatsappNumber = settings?.whatsapp_number || '6281234567890';
  const whatsappDisplay = settings?.whatsapp_display || '+62 812-3456-7890';
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;
  const email = settings?.email || 'satukelasprojects@gmail.com';
  const address = settings?.address || 'Jl. Ahmad Yani No. 88, Wonokromo';
  const city = settings?.city || 'Surabaya, Jawa Timur';

  return (
    <footer className="border-t-2 border-black bg-[#F5F2EA] text-black">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-14">
          <section aria-labelledby="footer-heading">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <span className="flex size-11 -rotate-2 items-center justify-center rounded-lg border-2 border-black bg-[#FACC15] shadow-[3px_3px_0_0_#000]">
                <Camera className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-black tracking-tight">SATUKELAS PROJECTS</span>
            </Link>

            <h2
              id="footer-heading"
              className="mt-6 max-w-2xl text-3xl font-black leading-[0.95] tracking-tight sm:text-5xl"
            >
              CERITA SEKOLAH LAYAK DIABADIKAN DENGAN SERIUS.
            </h2>
            <p className="mt-5 max-w-xl text-base font-medium leading-relaxed">
              Produksi buku tahunan, video profil, dokumentasi acara, dan materi visual
              sekolah dari Surabaya.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 text-xs font-black uppercase tracking-[0.06em] shadow-[4px_4px_0_0_#000] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <MessageSquare className="size-4" aria-hidden="true" />
                Tanya via WhatsApp
              </a>
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-black bg-white px-5 text-xs font-black uppercase tracking-[0.06em] shadow-[4px_4px_0_0_#000] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <Mail className="size-4" aria-hidden="true" />
                Kirim Email
              </a>
            </div>
          </section>

          <section
            aria-label="Kontak Satukelas Projects"
            className="rounded-2xl border-2 border-black bg-white p-5 shadow-[6px_6px_0_0_#000] sm:p-6"
          >
            <p className="inline-block -rotate-1 border-2 border-black bg-[#FB923C] px-3 py-1 text-xs font-black uppercase tracking-[0.08em]">
              Basis Produksi
            </p>
            <address className="mt-5 space-y-4 not-italic">
              <p className="flex items-start gap-3 font-bold leading-relaxed">
                <MapPin className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <span>{address}, {city}</span>
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-3 rounded-lg font-bold underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <MessageSquare className="size-5 shrink-0" aria-hidden="true" />
                {whatsappDisplay}
              </a>
              <a
                href={`mailto:${email}`}
                className="flex min-h-11 items-center gap-3 break-all rounded-lg font-bold underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <Mail className="size-5 shrink-0" aria-hidden="true" />
                {email}
              </a>
            </address>
          </section>
        </div>

        <div className="mt-10 border-t-2 border-black pt-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <nav aria-label="Navigasi footer">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {pageLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center rounded-lg text-sm font-black underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-wrap gap-2">
              <a
                href={settings?.instagram_url || 'https://instagram.com/satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-black bg-white px-3 text-xs font-black uppercase focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <InstagramIcon className="size-4" aria-hidden="true" />
                Instagram
              </a>
              <a
                href={settings?.tiktok_url || 'https://tiktok.com/@satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-xl border-2 border-black bg-white px-3 text-xs font-black uppercase focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                TikTok
              </a>
              <a
                href={settings?.threads_url || 'https://threads.net/@satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-xl border-2 border-black bg-white px-3 text-xs font-black uppercase focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Threads
              </a>
            </div>
          </div>

          <p className="mt-6 text-xs font-bold">
            © {currentYear} Satukelas Projects. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
