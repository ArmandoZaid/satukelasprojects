-- ============================================================================
-- Migration: 20261026_ar_trackers_objects_crud.sql
-- Description: Tabel AR Trackers (Markers) & AR Objects (3D/Video) untuk fitur WebAR
-- Target: Supabase PostgreSQL
-- ============================================================================

-- 1. Tabel Object Tracker (Target Marker Image & Mind file)
CREATE TABLE IF NOT EXISTS public.ar_trackers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  school_name TEXT DEFAULT '',
  description TEXT DEFAULT '',
  target_index INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  mind_file_url TEXT NOT NULL,
  aspect_ratio NUMERIC NOT NULL DEFAULT 1.6,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabel AR Objects (Objek 3D, Video, Mesh Interaktif yang diproyeksikan)
CREATE TABLE IF NOT EXISTS public.ar_objects (
  id TEXT PRIMARY KEY,
  tracker_id TEXT NOT NULL REFERENCES public.ar_trackers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'video' CHECK (type IN ('video', '3d_model', 'interactive_mesh')),
  asset_url TEXT NOT NULL,
  thumbnail_url TEXT DEFAULT '',
  scale NUMERIC[] DEFAULT '{1, 1, 1}',
  position NUMERIC[] DEFAULT '{0, 0, 0.05}',
  rotation NUMERIC[] DEFAULT '{0, 0, 0}',
  auto_rotate BOOLEAN DEFAULT false,
  rotation_speed NUMERIC DEFAULT 1.0,
  has_audio BOOLEAN DEFAULT true,
  audio_url TEXT DEFAULT '',
  loop BOOLEAN DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexing untuk performa kueri relasi tracker & status aktif
CREATE INDEX IF NOT EXISTS idx_ar_trackers_active ON public.ar_trackers(is_active, target_index);
CREATE INDEX IF NOT EXISTS idx_ar_objects_tracker ON public.ar_objects(tracker_id, is_active);

-- Row Level Security (RLS)
ALTER TABLE public.ar_trackers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ar_objects ENABLE ROW LEVEL SECURITY;

-- Policy: Publik boleh membaca (SELECT) data tracker dan objek yang aktif
DROP POLICY IF EXISTS "Public read active ar_trackers" ON public.ar_trackers;
CREATE POLICY "Public read active ar_trackers"
  ON public.ar_trackers FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "Public read active ar_objects" ON public.ar_objects;
CREATE POLICY "Public read active ar_objects"
  ON public.ar_objects FOR SELECT
  USING (is_active = true);

-- Policy: Service role / Authenticated admin memiliki akses penuh (ALL)
DROP POLICY IF EXISTS "Admin full access ar_trackers" ON public.ar_trackers;
CREATE POLICY "Admin full access ar_trackers"
  ON public.ar_trackers FOR ALL
  TO authenticated, service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access ar_objects" ON public.ar_objects;
CREATE POLICY "Admin full access ar_objects"
  ON public.ar_objects FOR ALL
  TO authenticated, service_role
  USING (true)
  WITH CHECK (true);

-- Storage bucket untuk asset AR (satukelas-media/ar/...)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'satukelas-media',
  'satukelas-media',
  true,
  52428800,
  ARRAY[
    'image/jpeg', 'image/png', 'image/webp', 'image/svg+xml',
    'application/octet-stream', 'model/gltf-binary', 'model/gltf+json',
    'video/mp4', 'video/webm', 'audio/mpeg', 'audio/wav', 'audio/ogg'
  ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read satukelas-media" ON storage.objects;
CREATE POLICY "Public read satukelas-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'satukelas-media');

DROP POLICY IF EXISTS "Admin manage satukelas-media" ON storage.objects;
CREATE POLICY "Admin manage satukelas-media"
  ON storage.objects FOR ALL
  TO authenticated, service_role
  USING (bucket_id = 'satukelas-media')
  WITH CHECK (bucket_id = 'satukelas-media');

COMMENT ON TABLE public.ar_trackers IS 'Koleksi marker target pelacakan gambar WebAR (MindAR .mind & preview)';
COMMENT ON TABLE public.ar_objects IS 'Koleksi objek proyeksi AR (video overlay, 3D model .glb, atau interactive mesh)';
