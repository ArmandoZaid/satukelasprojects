'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, MapPin, MessageSquare } from 'lucide-react';
import { InstagramIcon } from '@/components/ui/icons';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';

const pageLinks = [
  { label: 'Beranda', href: '/' },
  { label: 'Layanan', href: '/services' },
  { label: 'Portofolio', href: '/portfolio' },
  { label: 'Artikel', href: '/articles' },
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
  const focusStyles = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FD5392]';

  return (
    <footer className="border-t-2 border-black bg-white text-black">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid border-2 border-black lg:grid-cols-[1.35fr_0.65fr]">
          <section aria-labelledby="footer-heading" className="p-5 sm:p-8 lg:border-r-2 lg:border-black lg:p-10">
            <Link
              href="/"
              className={`inline-flex min-h-11 items-center gap-3 rounded-sm ${focusStyles}`}
            >
              <div className="relative flex items-center justify-center">
                <Image
                  src={settings?.logo_url || '/brand/satukelas-logo-tight.png'}
                  alt={settings?.logo_alt || 'Satukelas Projects'}
                  width={160}
                  height={44}
                  unoptimized
                  className="h-10 w-auto object-contain"
                />
              </div>
            </Link>

            <h2
              id="footer-heading"
              className="mt-8 max-w-3xl text-3xl font-bold leading-[1.05] tracking-tight sm:text-5xl"
            >
              Cerita sekolah layak diabadikan dengan serius.
            </h2>
            <p className="mt-5 max-w-xl text-base font-medium leading-relaxed">
              Produksi buku tahunan, video profil, dokumentasi acara, dan materi visual
              sekolah dari Surabaya.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-black bg-[#FD5392] px-5 text-sm font-bold transition-colors duration-150 hover:bg-black hover:text-white ${focusStyles}`}
              >
                <MessageSquare className="size-4" aria-hidden="true" />
                Tanya via WhatsApp
              </a>
              <a
                href={`mailto:${email}`}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-black bg-white px-5 text-sm font-bold transition-colors duration-150 hover:bg-[#F6BF75] ${focusStyles}`}
              >
                <Mail className="size-4" aria-hidden="true" />
                Kirim Email
              </a>
            </div>
          </section>

          <section
            aria-label="Kontak Satukelas Projects"
            className="border-t-2 border-black bg-[#F6BF75] p-5 sm:p-8 lg:border-t-0 lg:p-10"
          >
            <p className="text-sm font-bold">Basis produksi</p>
            <address className="mt-5 space-y-4 not-italic">
              <p className="flex items-start gap-3 font-bold leading-relaxed">
                <MapPin className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <span>{address}, {city}</span>
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex min-h-11 items-center gap-3 rounded-sm font-semibold underline decoration-2 underline-offset-4 ${focusStyles}`}
              >
                <MessageSquare className="size-5 shrink-0" aria-hidden="true" />
                {whatsappDisplay}
              </a>
              <a
                href={`mailto:${email}`}
                className={`flex min-h-11 items-center gap-3 break-all rounded-sm font-semibold underline decoration-2 underline-offset-4 ${focusStyles}`}
              >
                <Mail className="size-5 shrink-0" aria-hidden="true" />
                {email}
              </a>
            </address>
          </section>
        </div>

        <div className="border-x-2 border-b-2 border-black">
          <nav aria-label="Navigasi footer" className="border-b-2 border-black p-3 sm:p-4">
            <ul className="flex flex-wrap gap-x-2 gap-y-1">
              {pageLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-semibold underline decoration-2 underline-offset-4 hover:bg-[#FFF4F8] ${focusStyles}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-sm">
              © {currentYear} Satukelas Projects. Seluruh hak cipta dilindungi.
            </p>

            <div className="flex flex-wrap gap-2">
              <a
                href={settings?.instagram_url || 'https://instagram.com/satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-black bg-white px-3 text-sm font-semibold hover:bg-[#FD5392] ${focusStyles}`}
              >
                <InstagramIcon className="size-4" aria-hidden="true" />
                Instagram
              </a>
              <a
                href={settings?.tiktok_url || 'https://tiktok.com/@satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center rounded-md border-2 border-black bg-white px-3 text-sm font-semibold hover:bg-[#F86F64] ${focusStyles}`}
              >
                TikTok
              </a>
              <a
                href={settings?.threads_url || 'https://threads.net/@satukelasprojects'}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center rounded-md border-2 border-black bg-white px-3 text-sm font-semibold hover:bg-[#8766AC] hover:text-white ${focusStyles}`}
              >
                Threads
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
