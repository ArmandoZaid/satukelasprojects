'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { 
  Copy, 
  Check, 
  ExternalLink 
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
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  seo_canonical_url TEXT,
  seo_image TEXT,
  seo_no_index BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabel Portfolio (Portofolio Proyek BTS, Video, Wisuda)
CREATE TABLE IF NOT EXISTS public.portfolio (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  school_name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'yearbook', 'video-profile', 'after-movie', 'wisuda', 'branding'
  year INTEGER NOT NULL,
  description TEXT,
  cover_image TEXT NOT NULL,
  gallery_images TEXT[] DEFAULT '{}',
  video_url TEXT,
  has_ar BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  client_feedback TEXT,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  seo_canonical_url TEXT,
  seo_image TEXT,
  seo_no_index BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabel Articles (Artikel dan Insight)
CREATE TABLE IF NOT EXISTS public.articles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  seo_canonical_url TEXT,
  seo_image TEXT,
  seo_no_index BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tabel Leads (Formulir Konsultasi & Permintaan Penawaran)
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
  status TEXT DEFAULT 'new', -- 'new', 'contacted', 'negotiation', 'closed'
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
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  seo_canonical_url TEXT,
  seo_image TEXT,
  seo_no_index BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Tabel Homepage Content (Konten Dinamis Teks, Urutan, dan Media Beranda)
CREATE TABLE IF NOT EXISTS public.homepage_content (
  id TEXT PRIMARY KEY DEFAULT 'default',
  content JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Tabel Logos (Pustaka Logo Brand, Simbol, dan Aset Visual)
CREATE TABLE IF NOT EXISTS public.logos (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'primary',
  is_active BOOLEAN NOT NULL DEFAULT false,
  alt_text TEXT NOT NULL DEFAULT 'Satukelas Projects',
  notes TEXT,
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Migrasi aman untuk project yang sudah memakai schema versi sebelumnya
ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS seo_title TEXT,
  ADD COLUMN IF NOT EXISTS seo_description TEXT,
  ADD COLUMN IF NOT EXISTS seo_keywords TEXT,
  ADD COLUMN IF NOT EXISTS seo_canonical_url TEXT,
  ADD COLUMN IF NOT EXISTS seo_image TEXT,
  ADD COLUMN IF NOT EXISTS seo_no_index BOOLEAN DEFAULT false;

ALTER TABLE public.portfolio
  ADD COLUMN IF NOT EXISTS seo_title TEXT,
  ADD COLUMN IF NOT EXISTS seo_description TEXT,
  ADD COLUMN IF NOT EXISTS seo_keywords TEXT,
  ADD COLUMN IF NOT EXISTS seo_canonical_url TEXT,
  ADD COLUMN IF NOT EXISTS seo_image TEXT,
  ADD COLUMN IF NOT EXISTS seo_no_index BOOLEAN DEFAULT false;

ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS seo_title TEXT,
  ADD COLUMN IF NOT EXISTS seo_description TEXT,
  ADD COLUMN IF NOT EXISTS seo_keywords TEXT,
  ADD COLUMN IF NOT EXISTS seo_canonical_url TEXT,
  ADD COLUMN IF NOT EXISTS seo_image TEXT,
  ADD COLUMN IF NOT EXISTS seo_no_index BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS logo_url TEXT,
  ADD COLUMN IF NOT EXISTS logo_alt TEXT,
  ADD COLUMN IF NOT EXISTS logo_height INTEGER DEFAULT 40,
  ADD COLUMN IF NOT EXISTS logo_variant TEXT DEFAULT 'logo_only',
  ADD COLUMN IF NOT EXISTS favicon_url TEXT;

-- Row Level Security (RLS)
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logos ENABLE ROW LEVEL SECURITY;

-- Policy: Publik bisa membaca konten
DROP POLICY IF EXISTS "Public Read Services" ON public.services;
CREATE POLICY "Public Read Services" ON public.services FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public Read Portfolio" ON public.portfolio;
CREATE POLICY "Public Read Portfolio" ON public.portfolio FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public Read Published Articles" ON public.articles;
CREATE POLICY "Public Read Published Articles" ON public.articles FOR SELECT USING (status = 'published');
DROP POLICY IF EXISTS "Public Read Testimonials" ON public.testimonials;
CREATE POLICY "Public Read Testimonials" ON public.testimonials FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public Read Settings" ON public.settings;
CREATE POLICY "Public Read Settings" ON public.settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public Read Homepage" ON public.homepage_content;
CREATE POLICY "Public Read Homepage" ON public.homepage_content FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public Read Logos" ON public.logos;
CREATE POLICY "Public Read Logos" ON public.logos FOR SELECT USING (true);

-- Policy: Publik bisa mengirim form konsultasi (Leads)
DROP POLICY IF EXISTS "Public Insert Leads" ON public.leads;
CREATE POLICY "Public Insert Leads" ON public.leads FOR INSERT WITH CHECK (true);

-- Policy: Authenticated admin bisa mengelola semua data
DROP POLICY IF EXISTS "Admin All Services" ON public.services;
CREATE POLICY "Admin All Services" ON public.services FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin All Portfolio" ON public.portfolio;
CREATE POLICY "Admin All Portfolio" ON public.portfolio FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin All Articles" ON public.articles;
CREATE POLICY "Admin All Articles" ON public.articles FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin All Leads" ON public.leads;
CREATE POLICY "Admin All Leads" ON public.leads FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin All Testimonials" ON public.testimonials;
CREATE POLICY "Admin All Testimonials" ON public.testimonials FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin All Settings" ON public.settings;
CREATE POLICY "Admin All Settings" ON public.settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin All Homepage" ON public.homepage_content;
CREATE POLICY "Admin All Homepage" ON public.homepage_content FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin All Logos" ON public.logos;
CREATE POLICY "Admin All Logos" ON public.logos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Storage bucket untuk Upload Foto/Video Cover
INSERT INTO storage.buckets (id, name, public) 
VALUES ('satukelas-media', 'satukelas-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read Bucket" ON storage.objects;
CREATE POLICY "Public Read Bucket" ON storage.objects FOR SELECT USING (bucket_id = 'satukelas-media');
DROP POLICY IF EXISTS "Auth Upload Bucket" ON storage.objects;
CREATE POLICY "Auth Upload Bucket" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'satukelas-media');
`;

export default function SetupSupabasePage() {
  const [copied, setCopied] = useState(false);
  const [supabaseConnected] = useState(() => (typeof window !== 'undefined' ? isSupabaseConfigured() : false));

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
          <li>Klik <strong>&ldquo;New Project&rdquo;</strong>.</li>
          <li>Isi Nama Project (contoh: <code>satukelas-db</code>), buat Database Password aman, dan pilih Region <strong>Singapore</strong> (terdekat dan tercepat dari Indonesia).</li>
          <li>Klik <strong>&ldquo;Create new project&rdquo;</strong> dan tunggu beberapa detik sampai database siap.</li>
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
          Di dashboard Supabase proyekmu, klik menu <strong>&ldquo;SQL Editor&rdquo;</strong> di bilah kiri &rarr; klik <strong>&ldquo;New Query&rdquo;</strong> &rarr; paste script di bawah &rarr; klik tombol hijau <strong>&ldquo;Run&rdquo;</strong>.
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
