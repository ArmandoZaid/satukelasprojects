'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { ExternalLink, LogOut } from 'lucide-react';
import { logoutAction } from '@/app/admin/actions';

export function AdminHeader({ email }: { email: string }) {
  const supabaseActive = isSupabaseConfigured();

  return (
    <header className="h-16 border-b-2 border-black bg-white px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <span className="text-sm font-black text-black">Panel Administrasi</span>
        <span className="text-neutral-400 font-bold">/</span>
        <span className="text-xs font-semibold text-neutral-600">Satukelas Projects Web Setup</span>
      </div>

      <div className="flex items-center gap-3">
        {/* Supabase Status Pill */}
        {supabaseActive ? (
          <span className="inline-flex items-center gap-2 border-2 border-black bg-[#00C6AE] px-3 py-1 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
            <span className="size-2 rounded-full bg-black" />
            Supabase Cloud Aktif
          </span>
        ) : (
          <Link href="/admin/setup-supabase">
            <span className="inline-flex items-center gap-2 border-2 border-black bg-[#FFBD12] hover:bg-amber-300 px-3 py-1 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] cursor-pointer transition-all">
              <span className="size-2 rounded-full bg-black" />
              Mode Demo Lokal (Klik untuk Hubungkan Supabase)
            </span>
          </Link>
        )}

        <span className="hidden max-w-44 truncate text-xs font-bold text-neutral-600 xl:inline" title={email}>{email}</span>
        <Link href="/" target="_blank">
          <Button variant="outline" size="sm" className="h-9 gap-1.5 border-2 border-black bg-white hover:bg-[#FD5392] text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
            <ExternalLink className="size-3.5" />
            Buka Website
          </Button>
        </Link>
        <form action={logoutAction}>
          <Button type="submit" variant="outline" size="sm" className="h-9 gap-1.5 border-2 border-black bg-white hover:bg-[#F86F64] text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
            <LogOut className="size-3.5" />
            Keluar
          </Button>
        </form>
      </div>
    </header>
  );
}
