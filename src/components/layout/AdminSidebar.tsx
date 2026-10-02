'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Layers, 
  Briefcase, 
  Inbox, 
  Settings, 
  Database, 
  ExternalLink,
  Camera,
  LogOut
} from 'lucide-react';

export function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Ringkasan Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Kelola Portofolio', href: '/admin/portfolio', icon: Layers },
    { label: 'Kelola Layanan', href: '/admin/services', icon: Briefcase },
    { label: 'Formulir Klien (Leads)', href: '/admin/leads', icon: Inbox },
    { label: 'Pengaturan Website', href: '/admin/settings', icon: Settings },
    { label: 'Panduan Supabase', href: '/admin/setup-supabase', icon: Database },
  ];

  return (
    <aside className="w-64 border-r border-neutral-800 bg-neutral-950 p-6 flex flex-col justify-between shrink-0 min-h-screen">
      <div className="space-y-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-neutral-950 font-black shadow-md">
            <Camera className="w-5 h-5 text-neutral-950" />
          </div>
          <div>
            <div className="text-sm font-black text-white">SATUKELAS</div>
            <div className="text-[10px] font-bold text-amber-400 tracking-wider">CMS DASHBOARD</div>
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
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-neutral-500'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Bar: Back to Public Site */}
      <div className="pt-6 border-t border-neutral-800/80 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
        >
          <span>Lihat Website Publik</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </aside>
  );
}
