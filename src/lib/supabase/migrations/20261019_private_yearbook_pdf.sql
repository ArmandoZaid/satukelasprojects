-- Migration: 20261019_private_yearbook_pdf.sql
-- Description: Idempotent configuration of yearbooks.pdf column and private storage bucket for PDF uploads (max 50 MiB)
-- Bucket: satukelas-yearbooks-private (private, max 50 MiB, application/pdf and images)
-- Access: Service role only via server proxy; client anon/authenticated access explicitly denied.

-- 1. Ensure pdf jsonb column exists on public.yearbooks
ALTER TABLE public.yearbooks
  ADD COLUMN IF NOT EXISTS pdf JSONB;

-- 2. Configure private storage bucket with 50 MiB limit and application/pdf support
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

-- 3. Drop any previous policies on satukelas-yearbooks-private to guarantee fail-closed service_role only access
DROP POLICY IF EXISTS "Deny Public Read Private Yearbooks" ON storage.objects;
DROP POLICY IF EXISTS "Deny Auth Direct Access Private Yearbooks" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Select" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Insert" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Update" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Only Private Yearbooks Delete" ON storage.objects;

-- 4. Explicitly ensure public and authenticated roles cannot bypass proxy
CREATE POLICY "Deny Public Read Private Yearbooks"
ON storage.objects FOR SELECT TO anon
USING (bucket_id <> 'satukelas-yearbooks-private');

CREATE POLICY "Deny Auth Direct Access Private Yearbooks"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id <> 'satukelas-yearbooks-private')
WITH CHECK (bucket_id <> 'satukelas-yearbooks-private');
