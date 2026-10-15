-- Migration: 20261016_private_yearbook_assets.sql
-- Description: Idempotent configuration of private storage bucket for yearbook assets
-- Bucket: satukelas-yearbooks-private (private, max 3 MiB, strictly raster JPEG/PNG/WebP)
-- Access: Service role only via server proxy; client anon/authenticated access explicitly denied.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'satukelas-yearbooks-private',
  'satukelas-yearbooks-private',
  false,
  3145728,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 3145728,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Drop any previous policies on satukelas-yearbooks-private to guarantee fail-closed service_role only access
DROP POLICY IF EXISTS "Deny Public Read Private Yearbooks" ON storage.objects;
DROP POLICY IF EXISTS "Deny Auth Direct Access Private Yearbooks" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Select" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Insert" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Update" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Delete" ON storage.objects;

-- Explicitly ensure public and authenticated roles cannot bypass proxy
CREATE POLICY "Deny Public Read Private Yearbooks"
ON storage.objects FOR SELECT TO anon
USING (bucket_id <> 'satukelas-yearbooks-private');

CREATE POLICY "Deny Auth Direct Access Private Yearbooks"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id <> 'satukelas-yearbooks-private')
WITH CHECK (bucket_id <> 'satukelas-yearbooks-private');
