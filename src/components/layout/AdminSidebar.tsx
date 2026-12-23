'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Layers, 
  Briefcase, 
  FileText,
  Inbox, 
  Settings, 
  Database, 
  ExternalLink,
  LayoutTemplate,
  Palette,
  Users,
  BookOpen,
  MessageSquareQuote,
  Handshake,
  Sparkles,
  ScanLine,
  Globe
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';

export function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Ringkasan Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Konten Homepage', href: '/admin/homepage', icon: LayoutTemplate },
    { label: 'Kelola Mitra', href: '/admin/partners', icon: Handshake },
    { label: 'Katalog Konsep', href: '/admin/concepts', icon: Sparkles },
    { label: 'Kelola Logo Brand', href: '/admin/branding', icon: Palette },
    { label: 'Kelola Artikel', href: '/admin/articles', icon: FileText },
    { label: 'Kelola Portofolio', href: '/admin/portfolio', icon: Layers },
    { label: 'Kelola Layanan', href: '/admin/services', icon: Briefcase },
    { label: 'Kelola WebAR & 3D', href: '/admin/ar', icon: ScanLine },
    { label: 'Kelola Testimoni', href: '/admin/testimonials', icon: MessageSquareQuote },
    { label: 'Buku Digital', href: '/admin/yearbooks', icon: BookOpen },
    { label: 'Anggota Yearbook', href: '/admin/members', icon: Users },
    { label: 'Formulir Klien (Leads)', href: '/admin/leads', icon: Inbox },
    { label: 'SEO Halaman Statis', href: '/admin/seo', icon: Globe },
    { label: 'Pengaturan Website', href: '/admin/settings', icon: Settings },
    { label: 'Panduan Supabase', href: '/admin/setup-supabase', icon: Database },
  ];

  return (
    <aside className="w-64 border-r-2 border-black bg-white p-5 sm:p-6 flex flex-col justify-between shrink-0 min-h-screen">
      <div className="space-y-6">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="size-10 rounded-[3px] border-2 border-black bg-white flex items-center justify-center p-1 shadow-[2px_2px_0px_0px_#000] group-hover:bg-[#FFF4F8] transition-colors">
            <Image
              src="/brand/satukelas-symbol.png"
              alt="Logo Satukelas"
              width={32}
              height={32}
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="text-base font-black tracking-tight text-black">SATUKELAS</div>
            <span className="inline-block border border-black bg-[#FFBD12] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-black">
              Admin CMS
            </span>
          </div>
        </Link>

        {/* Menu Navigation */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[3px] text-xs font-bold transition-all ${
                  isActive
                    ? 'border-2 border-black bg-[#FD5392] text-black shadow-[2px_2px_0px_0px_#000]'
                    : 'border-2 border-transparent text-neutral-700 hover:text-black hover:bg-[#F8F6EF] hover:border-black'
                }`}
              >
                <Icon className="size-4 shrink-0 text-black" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Character Widget & Public Site Shortcut */}
      <div className="space-y-4 pt-6 border-t-2 border-black">
        <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-3 text-center">
          <div className="flex justify-center -mb-1">
            <CharacterPerson variant="wrist-device" className="h-16 w-16 object-contain" />
          </div>
          <div className="text-[11px] font-black uppercase tracking-wider text-black">Tim Produksi</div>
          <p className="mt-0.5 text-[10px] font-medium text-neutral-600 leading-tight">
            Perubahan portofolio dan kontak langsung aktif di situs publik.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-[3px] border-2 border-black bg-white hover:bg-[#FFBD12] text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] transition-all"
        >
          <span>Lihat Website Publik</span>
          <ExternalLink className="size-3.5" />
        </Link>
      </div>
    </aside>
  );
}
