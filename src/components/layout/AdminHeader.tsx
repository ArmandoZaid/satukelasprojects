'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { Database, ExternalLink, ShieldCheck, HelpCircle } from 'lucide-react';

export function AdminHeader() {
  const [supabaseActive, setSupabaseActive] = useState(false);

  useEffect(() => {
    setSupabaseActive(isSupabaseConfigured());
  }, []);

  return (
    <header className="h-16 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-white">Panel Administrasi</span>
        <span className="text-neutral-600">/</span>
        <span className="text-xs text-neutral-400">Satukelas Projects Web Setup</span>
      </div>

      <div className="flex items-center gap-3">
        {/* Supabase Status Pill */}
        {supabaseActive ? (
          <Badge variant="emerald" className="gap-1.5 py-1 px-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Supabase Cloud Aktif
          </Badge>
        ) : (
          <Link href="/admin/setup-supabase">
            <Badge variant="amber" className="gap-1.5 py-1 px-3 cursor-pointer hover:bg-amber-500/20">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Mode Demo Lokal (Klik untuk Hubungkan Supabase)
            </Badge>
          </Link>
        )}

        <Link href="/" target="_blank">
          <Button variant="outline" size="sm" className="text-xs gap-1.5 h-8 border-neutral-800">
            <ExternalLink className="w-3.5 h-3.5" />
            Buka Website
          </Button>
        </Link>
      </div>
    </header>
  );
}
