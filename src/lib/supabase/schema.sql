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
  is_hidden BOOLEAN NOT NULL DEFAULT false,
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
  ADD COLUMN IF NOT EXISTS seo_no_index BOOLEAN DEFAULT false,
  -- Sembunyikan dari publik tanpa menghapus; lihat migrasi 20261213_portfolio_visibility.sql.
  ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT false;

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
-- Batasi kolom publik `services` agar `starting_price` hanya bisa dibaca/diubah server (`service_role`).
-- Lihat migrasi `20261126_services_hide_starting_price.sql`.
REVOKE ALL ON TABLE public.services FROM PUBLIC;
REVOKE ALL ON TABLE public.services FROM anon;
REVOKE ALL ON TABLE public.services FROM authenticated;
GRANT SELECT (
  id, slug, title, tagline, description, icon_name, badge, image_url,
  featured, features, seo_title, seo_description, seo_keywords,
  seo_canonical_url, seo_image, seo_no_index, created_at
) ON TABLE public.services TO anon, authenticated;
GRANT ALL ON TABLE public.services TO service_role;
DROP POLICY IF EXISTS "Public Read Portfolio" ON public.portfolio;
CREATE POLICY "Public Read Portfolio" ON public.portfolio FOR SELECT USING (is_hidden = false);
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

-- Leads: tidak ada policy insert publik. Form konsultasi disimpan oleh server
-- (`POST /api/leads`) memakai service role; lihat migrasi 20261116_leads_server_insert_only.sql.
DROP POLICY IF EXISTS "Public Insert Leads" ON public.leads;

-- Policy: Authenticated admin bisa mengelola semua data
-- Services: tidak ada policy write untuk role `authenticated`; seluruh mutasi dan baca
-- `starting_price` dilakukan server (`/api/admin/services/**`) dengan `service_role`.
DROP POLICY IF EXISTS "Admin All Services" ON public.services;

DROP POLICY IF EXISTS "Admin All Portfolio" ON public.portfolio;
CREATE POLICY "Admin All Portfolio" ON public.portfolio FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

DROP POLICY IF EXISTS "Admin All Articles" ON public.articles;
CREATE POLICY "Admin All Articles" ON public.articles FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

DROP POLICY IF EXISTS "Admin All Leads" ON public.leads;
CREATE POLICY "Admin All Leads" ON public.leads FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

DROP POLICY IF EXISTS "Admin All Testimonials" ON public.testimonials;
CREATE POLICY "Admin All Testimonials" ON public.testimonials FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

DROP POLICY IF EXISTS "Admin All Settings" ON public.settings;
CREATE POLICY "Admin All Settings" ON public.settings FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

DROP POLICY IF EXISTS "Admin All Homepage" ON public.homepage_content;
CREATE POLICY "Admin All Homepage" ON public.homepage_content FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

DROP POLICY IF EXISTS "Admin All Logos" ON public.logos;
CREATE POLICY "Admin All Logos" ON public.logos FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

-- 8. Tabel Schools (Sekolah Mitra Buku Tahunan)
CREATE TABLE IF NOT EXISTS public.schools (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  city TEXT DEFAULT 'Surabaya',
  established_year INTEGER,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed default schools agar relasi foreign key members & yearbooks terpenuhi pada instalasi database baru
INSERT INTO public.schools (id, slug, name, city)
VALUES
  ('school-cakrawala', 'sekolah-demo-cakrawala', 'Sekolah Demo Cakrawala', 'Surabaya'),
  ('school-arunika', 'sekolah-demo-arunika', 'Sekolah Demo Arunika', 'Surabaya'),
  ('school-nawasena', 'sekolah-demo-nawasena', 'Sekolah Demo Nawasena', 'Surabaya')
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  city = EXCLUDED.city;

-- 8. Tabel Members (Akun Anggota / Siswa Terdaftar Per Sekolah)
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id TEXT NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  school_name TEXT NOT NULL DEFAULT '',
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'committee', 'school_admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Tabel Yearbooks (Buku Tahunan Digital Privat Berbasis Sekolah)
CREATE TABLE IF NOT EXISTS public.yearbooks (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  school_name TEXT NOT NULL DEFAULT '',
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  cohort TEXT NOT NULL,
  year INTEGER NOT NULL,
  edition TEXT,
  description TEXT,
  cover_image TEXT,
  accent TEXT DEFAULT '#FD5392',
  secondary TEXT DEFAULT '#4150B1',
  paper TEXT DEFAULT '#FFF9F1',
  ink TEXT DEFAULT '#111111',
  featured BOOLEAN DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  pages JSONB NOT NULL DEFAULT '[]'::jsonb,
  pdf JSONB,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Tabel Junction Member Yearbook Assignments (Akses Many-to-Many Buku per Member)
CREATE TABLE IF NOT EXISTS public.member_yearbook_assignments (
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  yearbook_id TEXT NOT NULL REFERENCES public.yearbooks(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (member_id, yearbook_id)
);

-- Row Level Security (RLS) untuk Entitas Yearbook Privat
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yearbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_yearbook_assignments ENABLE ROW LEVEL SECURITY;

-- Policy Schools: Member hanya bisa membaca sekolahnya sendiri, Admin mengelola semua
DROP POLICY IF EXISTS "Member Read Own School" ON public.schools;
CREATE POLICY "Member Read Own School" ON public.schools FOR SELECT TO authenticated
  USING (
    id IN (SELECT school_id FROM public.members WHERE id = auth.uid() AND is_active = true)
  );

DROP POLICY IF EXISTS "Admin All Schools" ON public.schools;
CREATE POLICY "Admin All Schools" ON public.schools FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

-- Policy Members: Member hanya bisa membaca profil sendiri, Admin mengelola semua
DROP POLICY IF EXISTS "Member Read Own Profile" ON public.members;
CREATE POLICY "Member Read Own Profile" ON public.members FOR SELECT TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Admin All Members" ON public.members;
CREATE POLICY "Admin All Members" ON public.members FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

-- Policy Member Assignments: Member membaca assignment miliknya, Admin mengelola semua
DROP POLICY IF EXISTS "Member Read Own Assignments" ON public.member_yearbook_assignments;
CREATE POLICY "Member Read Own Assignments" ON public.member_yearbook_assignments FOR SELECT TO authenticated
  USING (member_id = auth.uid());

DROP POLICY IF EXISTS "Admin All Assignments" ON public.member_yearbook_assignments;
CREATE POLICY "Admin All Assignments" ON public.member_yearbook_assignments FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

-- Policy Yearbooks: Member HANYA bisa membaca buku terbit milik sekolahnya sendiri DAN terdaftar dalam assignment
DROP POLICY IF EXISTS "Member Read Own School Yearbooks" ON public.yearbooks;
DROP POLICY IF EXISTS "Member Read Assigned School Yearbooks" ON public.yearbooks;
CREATE POLICY "Member Read Assigned School Yearbooks" ON public.yearbooks FOR SELECT TO authenticated
  USING (
    is_published = true AND
    school_id IN (SELECT school_id FROM public.members WHERE id = auth.uid() AND is_active = true) AND
    id IN (SELECT yearbook_id FROM public.member_yearbook_assignments WHERE member_id = auth.uid())
  );

DROP POLICY IF EXISTS "Admin All Yearbooks" ON public.yearbooks;
CREATE POLICY "Admin All Yearbooks" ON public.yearbooks FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

-- Storage bucket untuk Upload Foto/Video Cover
INSERT INTO storage.buckets (id, name, public) 
VALUES ('satukelas-media', 'satukelas-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read Bucket" ON storage.objects;
CREATE POLICY "Public Read Bucket" ON storage.objects FOR SELECT USING (bucket_id = 'satukelas-media');
DROP POLICY IF EXISTS "Auth Upload Bucket" ON storage.objects;
CREATE POLICY "Auth Upload Bucket" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'satukelas-media');

ALTER TABLE public.yearbooks
  ADD COLUMN IF NOT EXISTS pdf JSONB;

-- Storage bucket privat untuk Dokumen PDF dan Media Buku Tahunan (Service-role only proxy)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'satukelas-yearbooks-private',
  'satukelas-yearbooks-private',
  false,
  52428800,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Deny Public Read Private Yearbooks" ON storage.objects;
CREATE POLICY "Deny Public Read Private Yearbooks"
ON storage.objects FOR SELECT TO anon
USING (bucket_id <> 'satukelas-yearbooks-private');

DROP POLICY IF EXISTS "Deny Auth Direct Access Private Yearbooks" ON storage.objects;
CREATE POLICY "Deny Auth Direct Access Private Yearbooks"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id <> 'satukelas-yearbooks-private')
WITH CHECK (bucket_id <> 'satukelas-yearbooks-private');

-- 11. RPC: Atomic Member Creation and Updates (admin_save_member)
CREATE OR REPLACE FUNCTION public.admin_save_member(
  p_member jsonb,
  p_yearbook_ids text[],
  p_create boolean
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_school_id text;
  v_school_name text;
  v_email text;
  v_password_hash text;
  v_full_name text;
  v_role text;
  v_is_active boolean;
  v_created_at timestamptz;
  v_updated_at timestamptz;
  v_yearbook_count integer;
  v_clean_yearbook_ids text[];
BEGIN
  -- 1. Optional check: ensure role is service_role when executed in Supabase auth context
  IF current_setting('request.jwt.claim.role', true) IS NOT NULL AND
     current_setting('request.jwt.claim.role', true) <> 'service_role' THEN
    RAISE EXCEPTION 'Hanya service_role yang berhak memanggil admin_save_member';
  END IF;

  -- 2. Validate input member JSON structure
  IF p_member IS NULL OR jsonb_typeof(p_member) <> 'object' THEN
    RAISE EXCEPTION 'p_member harus berupa objek jsonb';
  END IF;

  BEGIN
    v_id := (p_member->>'id')::uuid;
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'ID member tidak valid';
  END;

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'ID member tidak boleh null';
  END IF;

  v_school_id := trim(COALESCE(p_member->>'school_id', ''));
  v_school_name := trim(COALESCE(p_member->>'school_name', ''));
  v_email := lower(trim(COALESCE(p_member->>'email', '')));
  v_password_hash := trim(COALESCE(p_member->>'password_hash', ''));
  v_full_name := trim(COALESCE(p_member->>'full_name', ''));
  v_role := trim(COALESCE(p_member->>'role', ''));
  v_is_active := COALESCE((p_member->>'is_active')::boolean, true);

  IF v_school_id = '' THEN
    RAISE EXCEPTION 'school_id tidak boleh kosong';
  END IF;

  IF v_email = '' OR position('@' in v_email) = 0 THEN
    RAISE EXCEPTION 'Format email member tidak valid';
  END IF;

  IF v_password_hash = '' THEN
    RAISE EXCEPTION 'password_hash tidak boleh kosong';
  END IF;

  IF v_full_name = '' THEN
    RAISE EXCEPTION 'full_name tidak boleh kosong';
  END IF;

  IF v_role NOT IN ('student', 'committee', 'school_admin') THEN
    RAISE EXCEPTION 'Role member tidak valid: %', v_role;
  END IF;

  -- Parse timestamps or fallback to now()
  BEGIN
    v_created_at := COALESCE((p_member->>'created_at')::timestamptz, timezone('utc'::text, now()));
    v_updated_at := COALESCE((p_member->>'updated_at')::timestamptz, timezone('utc'::text, now()));
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'Format timestamp tidak valid';
  END;

  -- 3. Verify target school exists
  IF NOT EXISTS (SELECT 1 FROM public.schools WHERE id = v_school_id) THEN
    RAISE EXCEPTION 'Sekolah dengan ID % tidak ditemukan', v_school_id;
  END IF;

  -- 4. Verify unique normalized email
  IF EXISTS (
    SELECT 1 FROM public.members
    WHERE lower(trim(email)) = v_email AND id <> v_id
  ) THEN
    RAISE EXCEPTION 'Email % sudah terdaftar untuk member lain', v_email;
  END IF;

  -- 5. Validate yearbook assignments if provided
  IF p_yearbook_ids IS NOT NULL AND array_length(p_yearbook_ids, 1) > 0 THEN
    SELECT COALESCE(array_agg(DISTINCT yb_id), '{}')
    INTO v_clean_yearbook_ids
    FROM unnest(p_yearbook_ids) AS yb_id
    WHERE trim(yb_id) <> '';

    WITH locked_yearbooks AS (
      SELECT id
      FROM public.yearbooks
      WHERE id = ANY(v_clean_yearbook_ids)
        AND school_id = v_school_id
      FOR SHARE
    )
    SELECT count(*)
    INTO v_yearbook_count
    FROM locked_yearbooks;

    IF v_yearbook_count <> array_length(v_clean_yearbook_ids, 1) THEN
      RAISE EXCEPTION 'Satu atau lebih yearbook ID tidak valid atau tidak dimiliki sekolah %', v_school_id;
    END IF;
  ELSE
    v_clean_yearbook_ids := '{}';
  END IF;

  -- 6. Insert or update member row
  IF p_create THEN
    INSERT INTO public.members (
      id,
      school_id,
      school_name,
      email,
      password_hash,
      full_name,
      role,
      is_active,
      created_at,
      updated_at
    ) VALUES (
      v_id,
      v_school_id,
      v_school_name,
      v_email,
      v_password_hash,
      v_full_name,
      v_role,
      v_is_active,
      v_created_at,
      v_updated_at
    );
  ELSE
    PERFORM 1 FROM public.members WHERE id = v_id FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Member dengan ID % tidak ditemukan untuk diperbarui', v_id;
    END IF;

    UPDATE public.members
    SET
      school_id = v_school_id,
      school_name = v_school_name,
      email = v_email,
      password_hash = v_password_hash,
      full_name = v_full_name,
      role = v_role,
      is_active = v_is_active,
      updated_at = v_updated_at
    WHERE id = v_id;
  END IF;

  -- 7. Replace yearbook assignments atomically
  DELETE FROM public.member_yearbook_assignments
  WHERE member_id = v_id;

  IF array_length(v_clean_yearbook_ids, 1) > 0 THEN
    INSERT INTO public.member_yearbook_assignments (member_id, yearbook_id, assigned_at)
    SELECT v_id, yb_id, timezone('utc'::text, now())
    FROM unnest(v_clean_yearbook_ids) AS yb_id;
  END IF;

  RETURN v_id;
END;
$$;

-- Revoke all permissions and grant strictly to service_role
REVOKE ALL ON FUNCTION public.admin_save_member(jsonb, text[], boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_save_member(jsonb, text[], boolean) FROM anon;
REVOKE ALL ON FUNCTION public.admin_save_member(jsonb, text[], boolean) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.admin_save_member(jsonb, text[], boolean) TO service_role;
