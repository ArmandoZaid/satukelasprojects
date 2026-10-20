-- Migration: 20261020_schools_dynamic_crud.sql
-- Description: Add optional established_year, address, and updated_at to public.schools table for dynamic School CRUD
-- Target: Supabase PostgreSQL

-- 1. Add columns to public.schools if not exists
ALTER TABLE public.schools
  ADD COLUMN IF NOT EXISTS established_year INTEGER,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL;

-- 2. Add comment for clarity
COMMENT ON COLUMN public.schools.established_year IS 'Tahun berdirinya sekolah mitra (misal: 1985)';
COMMENT ON COLUMN public.schools.address IS 'Alamat lengkap institusi sekolah';
COMMENT ON COLUMN public.schools.updated_at IS 'Timestamp terakhir data sekolah diperbarui';
