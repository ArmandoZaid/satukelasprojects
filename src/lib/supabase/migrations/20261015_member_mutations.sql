-- Migration: 20261015_member_mutations.sql
-- Description: Atomic member creation and updates via admin_save_member RPC
-- Security Invoker, search_path=public, restricted strictly to service_role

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
  -- Deduplicate yearbook IDs while preserving clean list
  IF p_yearbook_ids IS NOT NULL AND array_length(p_yearbook_ids, 1) > 0 THEN
    SELECT COALESCE(array_agg(DISTINCT yb_id), '{}')
    INTO v_clean_yearbook_ids
    FROM unnest(p_yearbook_ids) AS yb_id
    WHERE trim(yb_id) <> '';

    -- Lock candidate yearbooks with FOR SHARE and ensure all exist and match school_id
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
    -- Lock existing member row FOR UPDATE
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
