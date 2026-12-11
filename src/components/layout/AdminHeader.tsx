'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { clearLegacyArticlesCache } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { ExternalLink, LogOut } from 'lucide-react';
import { logoutAction } from '@/app/admin/actions';
import { adminHeaderLayout } from './admin-header-layout';

export function AdminHeader({ email }: { email: string }) {
  const supabaseActive = isSupabaseConfigured();

  useEffect(() => {
    clearLegacyArticlesCache();
  }, []);

  return (
    <header className={adminHeaderLayout.header}>
      <div className={adminHeaderLayout.content}>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="shrink-0 text-sm font-black text-black">Panel Administrasi</span>
          <span className="hidden font-bold text-neutral-400 sm:inline">/</span>
          <span className="hidden truncate text-xs font-semibold text-neutral-600 sm:inline">Satukelas Projects Web Setup</span>
        </div>

        <div className={adminHeaderLayout.actions}>
        {/* Supabase Status Pill */}
          <div className={adminHeaderLayout.status}>
            {supabaseActive ? (
              <span className="flex min-h-11 w-full items-center gap-2 border-2 border-black bg-[#00C6AE] px-3 py-1 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] sm:w-auto">
                <span className="size-2 shrink-0 rounded-full bg-black" />
                <span className="truncate">Supabase Cloud Aktif</span>
              </span>
            ) : (
              <Link href="/admin/setup-supabase" className="flex min-h-11 w-full items-center gap-2 border-2 border-black bg-[#FFBD12] px-3 py-1 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] transition-colors hover:bg-amber-300 sm:w-auto">
                <span className="size-2 shrink-0 rounded-full bg-black" />
                <span className="truncate">Mode Demo Lokal</span>
              </Link>
            )}
          </div>

          <span className="hidden max-w-44 truncate text-xs font-bold text-neutral-600 xl:inline" title={email}>{email}</span>
          <Link href="/" target="_blank" className={adminHeaderLayout.action}>
            <Button variant="outline" size="sm" className="h-11 w-full gap-1.5 border-2 border-black bg-white text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FD5392] sm:h-9 sm:w-auto">
              <ExternalLink className="size-3.5" />
              Buka Website
            </Button>
          </Link>
          <form
            action={logoutAction}
            onSubmit={() => clearLegacyArticlesCache()}
            className={adminHeaderLayout.action}
          >
            <Button type="submit" variant="outline" size="sm" className="h-11 w-full gap-1.5 border-2 border-black bg-white text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#F86F64] sm:h-9 sm:w-auto">
              <LogOut className="size-3.5" />
              Keluar
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
