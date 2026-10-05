'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { 
  Database, 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink, 
  Terminal, 
  Sparkles,
  Key,
  ShieldCheck
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';

const SQL_SCHEMA = `-- =======================================================
-- SATUKELAS PROJECTS - DATABASE SCHEMA (SUPABASE POSTGRES)
-- =======================================================

-- 1. Tabel Services (Layanan Kreatif)
CREATE TABLE IF NOT EXISTS public.services (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  icon_name TEXT DEFAULT 'Sparkles',
  badge TEXT,
  image_url TEXT,
  starting_price BIGINT DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  features TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabel Portfolio (Portofolio Proyek BTS, Video, Wisuda)
CREATE TABLE IF NOT EXISTS public.portfolio (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  school_name TEXT NOT NULL,
  category TEXT NOT NULL,
  year INTEGER NOT NULL,
  description TEXT,
  cover_image TEXT NOT NULL,
  gallery_images TEXT[] DEFAULT '{}',
  video_url TEXT,
  has_ar BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  client_feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabel Leads (Formulir Konsultasi & Permintaan Penawaran)
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  school_name TEXT NOT NULL,
  role TEXT,
  whatsapp TEXT NOT NULL,
  email TEXT,
  service_interest TEXT,
  estimated_graduates INTEGER,
  budget_range TEXT,
  notes TEXT,
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tabel Testimonials (Ulasan Siswa & Guru)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  role TEXT,
  school TEXT NOT NULL,
  avatar TEXT,
  rating INTEGER DEFAULT 5,
  quote TEXT NOT NULL,
  year INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Tabel Site Settings (Pengaturan Nomor WA, IG, TikTok, Tagline)
CREATE TABLE IF NOT EXISTS public.settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  site_name TEXT DEFAULT 'Satukelas Projects',
  tagline TEXT,
  description TEXT,
  whatsapp_number TEXT DEFAULT '6281234567890',
  whatsapp_display TEXT DEFAULT '+62 812-3456-7890',
  instagram_handle TEXT DEFAULT '@satukelasprojects',
  instagram_url TEXT DEFAULT 'https://instagram.com/satukelasprojects',
  tiktok_handle TEXT DEFAULT '@satukelasprojects',
  tiktok_url TEXT DEFAULT 'https://tiktok.com/@satukelasprojects',
  threads_handle TEXT DEFAULT '@satukelasprojects',
  threads_url TEXT DEFAULT 'https://threads.net/@satukelasprojects',
  email TEXT DEFAULT 'satukelasprojects@gmail.com',
  address TEXT,
  city TEXT DEFAULT 'Surabaya, Jawa Timur',
  hero_headline TEXT,
  hero_subheadline TEXT,
  ar_feature_active BOOLEAN DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS)
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Services" ON public.services FOR SELECT USING (true);
CREATE POLICY "Public Read Portfolio" ON public.portfolio FOR SELECT USING (true);
CREATE POLICY "Public Read Testimonials" ON public.testimonials FOR SELECT USING (true);
CREATE POLICY "Public Read Settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Public Insert Leads" ON public.leads FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin All Services" ON public.services FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Portfolio" ON public.portfolio FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Leads" ON public.leads FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Testimonials" ON public.testimonials FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Settings" ON public.settings FOR ALL TO authenticated USING (true);
`;

export default function SetupSupabasePage() {
  const [copied, setCopied] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState(false);

  useEffect(() => {
    setSupabaseConnected(isSupabaseConfigured());
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className={`inline-flex items-center gap-1.5 border-2 border-black px-2.5 py-0.5 text-xs font-black uppercase ${
            supabaseConnected ? 'bg-[#00C6AE] text-black shadow-[2px_2px_0px_0px_#000]' : 'bg-[#FFBD12] text-black shadow-[2px_2px_0px_0px_#000]'
          }`}>
            <span className="size-2 rounded-full bg-black" />
            {supabaseConnected ? 'Supabase Terhubung' : 'Status: Belum Terhubung (Mode Demo Aktif)'}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-black">
          Panduan 3 Langkah Menghubungkan Supabase Cloud
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
          Ikuti petunjuk praktis di bawah untuk menghubungkan database PostgreSQL Supabase (Gratis) ke website Satukelas Projects.
        </p>
      </div>

      {/* Illustrated Guide Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_15rem] items-center">
          <div className="p-5 sm:p-6 space-y-2">
            <span className="border border-black bg-[#4150B1] text-white px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
              Cloud Database
            </span>
            <h2 className="text-base sm:text-lg font-black text-black">
              Penyimpanan Permanen Portofolio & Leads Klien
            </h2>
            <p className="text-xs font-medium text-neutral-700 leading-relaxed">
              Supabase menyediakan database PostgreSQL berkecepatan tinggi dengan Row Level Security. Data leads panitia sekolah dan portofolio buku tahunan tersimpan aman dan dapat diakses multi-admin.
            </p>
          </div>
          <div className="border-t-2 border-black sm:border-t-0 sm:border-l-2 sm:border-black bg-white p-4 flex flex-col items-center justify-center">
            <div className="h-24 w-24">
              <CharacterPerson variant="presenting" className="h-full w-full object-contain translate-y-[2px]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-600 mt-1">
              Integrasi Database Satukelas
            </span>
          </div>
        </div>
      </div>

      {/* Step 1 */}
      <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-[3px] border-2 border-black bg-[#FFBD12] text-black flex items-center justify-center font-black text-sm shadow-[2px_2px_0px_0px_#000]">
            1
          </div>
          <div>
            <h3 className="text-base font-black text-black">Buat Project Gratis di Supabase</h3>
            <p className="text-xs text-neutral-600 font-medium">Dibutuhkan waktu kurang dari 2 menit.</p>
          </div>
        </div>

        <ol className="text-xs space-y-2 text-neutral-800 list-decimal pl-5 font-medium leading-relaxed">
          <li>Buka <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-black font-bold underline inline-flex items-center gap-1">supabase.com <ExternalLink className="size-3" /></a> dan buat akun (bisa langsung login dengan Google atau GitHub).</li>
          <li>Klik <strong>"New Project"</strong>.</li>
          <li>Isi Nama Project (contoh: <code>satukelas-db</code>), buat Database Password aman, dan pilih Region <strong>Singapore</strong> (terdekat dan tercepat dari Indonesia).</li>
          <li>Klik <strong>"Create new project"</strong> dan tunggu beberapa detik sampai database siap.</li>
        </ol>
      </div>

      {/* Step 2 */}
      <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-[3px] border-2 border-black bg-[#FFBD12] text-black flex items-center justify-center font-black text-sm shadow-[2px_2px_0px_0px_#000]">
              2
            </div>
            <div>
              <h3 className="text-base font-black text-black">Jalankan Script Tabel Database (1-Klik)</h3>
              <p className="text-xs text-neutral-600 font-medium">Otomatis membuat tabel portfolio, services, leads, dan settings.</p>
            </div>
          </div>

          <Button
            onClick={handleCopy}
            size="sm"
            className="gap-2 text-xs font-black border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black shadow-[2px_2px_0px_0px_#000]"
          >
            {copied ? <Check className="size-4 text-black" /> : <Copy className="size-4" />}
            {copied ? 'Tersalin ke Clipboard!' : 'Salin Script SQL'}
          </Button>
        </div>

        <p className="text-xs text-neutral-700 font-medium leading-relaxed">
          Di dashboard Supabase proyekmu, klik menu <strong>"SQL Editor"</strong> di bilah kiri &rarr; klik <strong>"New Query"</strong> &rarr; paste script di bawah &rarr; klik tombol hijau <strong>"Run"</strong>.
        </p>

        <div className="relative rounded-[3px] bg-neutral-900 border-2 border-black p-4 font-mono text-[11px] text-neutral-200 max-h-48 overflow-y-auto shadow-[2px_2px_0px_0px_#000]">
          <pre>{SQL_SCHEMA}</pre>
        </div>
      </div>

      {/* Step 3 */}
      <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-[3px] border-2 border-black bg-[#FFBD12] text-black flex items-center justify-center font-black text-sm shadow-[2px_2px_0px_0px_#000]">
            3
          </div>
          <div>
            <h3 className="text-base font-black text-black">Salin Kredensial ke File .env.local</h3>
            <p className="text-xs text-neutral-600 font-medium">Masukkan Project URL dan Anon Key ke proyek Next.js.</p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-neutral-800 font-medium leading-relaxed">
          <p>
            Di Supabase, buka menu <strong>Project Settings &rarr; Data API</strong> (atau <strong>API Keys</strong>), lalu salin:
          </p>
          
          <div className="p-4 rounded-[3px] bg-[#F8F6EF] border-2 border-black font-mono text-[11px] space-y-1.5 text-black font-bold shadow-[2px_2px_0px_0px_#000]">
            <div>NEXT_PUBLIC_SUPABASE_URL=https://xyzcompany.supabase.co</div>
            <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...</div>
          </div>

          <p className="text-neutral-600">
            Simpan di dalam file <code>.env.local</code> di folder root proyek:
            <br />
            <code>C:\Users\MSI-PC\source\repos\satukelasprojects\.env.local</code>
          </p>
        </div>
      </div>
    </div>
  );
}
