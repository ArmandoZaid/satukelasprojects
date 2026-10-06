-- =======================================================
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
  ADD COLUMN IF NOT EXISTS seo_no_index BOOLEAN DEFAULT false;

-- Row Level Security (RLS)
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;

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

-- Storage bucket untuk Upload Foto/Video Cover
INSERT INTO storage.buckets (id, name, public) 
VALUES ('satukelas-media', 'satukelas-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read Bucket" ON storage.objects;
CREATE POLICY "Public Read Bucket" ON storage.objects FOR SELECT USING (bucket_id = 'satukelas-media');
DROP POLICY IF EXISTS "Auth Upload Bucket" ON storage.objects;
CREATE POLICY "Auth Upload Bucket" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'satukelas-media');
