-- Services: tutup akses baca kolom `starting_price` bagi `anon` dan `authenticated`.
--
-- Konteks keamanan:
-- - Website publik (termasuk `/contact`, `/services`, `/`, sitemap, `GET /api/services`,
--   dan helper `getServices()`) tidak menampilkan harga (`starting_price`) dan hanya
--   memilih kolom publik eksplisit tanpa `starting_price`.
-- - Tanpa pencabutan privilege kolom ini, siapa pun yang memegang `NEXT_PUBLIC_SUPABASE_ANON_KEY`
--   atau JWT `authenticated` masih bisa memanggil PostgREST `GET /rest/v1/services?select=*`
--   atau `?select=starting_price` langsung ke Supabase.
-- - Mengapa `REVOKE ALL` lalu `GRANT SELECT (kolom...)`: di PostgreSQL, `GRANT SELECT ON TABLE`
--   mengalahkan pencabutan per-kolom kecuali table-level privilege dicabut dulu dari `PUBLIC`,
--   `anon`, dan `authenticated`. Kolom `created_at` tetap di-grant agar `ORDER BY created_at`
--   dan `sitemap.ts` tetap berjalan.
-- - CRUD admin untuk `services` (termasuk membaca dan mengubah `starting_price`) berjalan lewat
--   route server `/api/admin/services/**` yang memakai `SUPABASE_SERVICE_ROLE_KEY` (`service_role`).
--
-- URUTAN RILIS WAJIB (JANGAN TERBALIK):
-- 1. Deploy versi aplikasi yang sudah:
--    - Memilih kolom eksplisit tanpa `starting_price` di `server-content.ts`, `data-service.ts`,
--      `/api/services`, dan `/contact` (SSR).
--    - Memindahkan CRUD layanan admin ke `/api/admin/services` (`service_role`).
--    - Memiliki env `SUPABASE_SERVICE_ROLE_KEY` terpasang di environment produksi.
-- 2. Setelah aplikasi baru live, baru jalankan migrasi SQL ini di Supabase produksi.
--    Jika migrasi dijalankan sebelum aplikasi dideploy, `select('*')` pada kode lama akan gagal
--    dengan error PostgreSQL `42501 permission denied for table services`.

BEGIN;

DROP POLICY IF EXISTS "Admin All Services" ON public.services;

REVOKE ALL ON TABLE public.services FROM PUBLIC;
REVOKE ALL ON TABLE public.services FROM anon;
REVOKE ALL ON TABLE public.services FROM authenticated;

GRANT SELECT (
  id,
  slug,
  title,
  tagline,
  description,
  icon_name,
  badge,
  image_url,
  featured,
  features,
  seo_title,
  seo_description,
  seo_keywords,
  seo_canonical_url,
  seo_image,
  seo_no_index,
  created_at
) ON TABLE public.services TO anon, authenticated;

GRANT ALL ON TABLE public.services TO service_role;

-- Verifikasi Staging (jalankan manual di SQL Editor staging setelah migrasi):
-- 1. Cek privilege kolom efektif untuk `anon` dan `authenticated`:
--    SELECT grantee, column_name, privilege_type
--    FROM information_schema.role_column_grants
--    WHERE table_schema = 'public' AND table_name = 'services'
--      AND grantee IN ('anon', 'authenticated')
--    ORDER BY grantee, column_name;
--    SELECT has_column_privilege('anon', 'public.services', 'starting_price', 'SELECT') AS anon_can_read_price,
--           has_column_privilege('authenticated', 'public.services', 'starting_price', 'SELECT') AS auth_can_read_price;
--    -- Harapan: keduanya `false`, dan tidak ada baris `starting_price` di `role_column_grants`.
--
-- 2. Cek perilaku PostgREST langsung dengan anon key / JWT authenticated:
--    - `GET /rest/v1/services?select=*` -> HTTP 401/403 `42501 permission denied for table services`
--    - `GET /rest/v1/services?select=starting_price` -> HTTP 401/403 `42501 permission denied for table services`
--    - `GET /rest/v1/services?select=id,slug,title` -> HTTP 200 tanpa field `starting_price`
--
-- 3. Cek view, materialized view, dan RPC di seluruh schema non-sistem / terekspos PostgREST
--    (termasuk `public` dan schema lain pada `pgrst.db_schemas`, cek daftar aktif di
--    Dashboard -> API -> Exposed schemas atau `pg_db_role_setting` untuk role `authenticator`)
--    agar tidak ada kebocoran tidak langsung kolom `starting_price`, beserta privilege efektifnya:
--    WITH view_inventory AS (
--      SELECT n.nspname AS schema_name,
--             c.relname AS object_name,
--             c.relkind,
--             c.reloptions,
--             has_schema_privilege('anon', n.oid, 'USAGE') AS anon_schema_usage,
--             has_schema_privilege('authenticated', n.oid, 'USAGE') AS auth_schema_usage,
--             has_table_privilege('anon', c.oid, 'SELECT') AS anon_can_select,
--             has_table_privilege('authenticated', c.oid, 'SELECT') AS auth_can_select,
--             pg_get_viewdef(c.oid, true) AS definition
--      FROM pg_class c
--      JOIN pg_namespace n ON n.oid = c.relnamespace
--      WHERE c.relkind IN ('v', 'm')
--        AND n.nspname NOT IN ('pg_catalog', 'information_schema')
--        AND n.nspname NOT LIKE 'pg_toast%'
--        AND n.nspname NOT LIKE 'pg_temp%'
--    )
--    SELECT *
--    FROM view_inventory
--    WHERE definition ILIKE '%services%'
--    ORDER BY schema_name, object_name;
--
--    WITH routine_inventory AS (
--      SELECT n.nspname AS schema_name,
--             p.proname AS object_name,
--             p.prokind,
--             p.prosecdef AS is_security_definer,
--             has_schema_privilege('anon', n.oid, 'USAGE') AS anon_schema_usage,
--             has_schema_privilege('authenticated', n.oid, 'USAGE') AS auth_schema_usage,
--             has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_can_execute,
--             has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_can_execute,
--             CASE
--               WHEN p.prokind IN ('f', 'p') THEN pg_get_functiondef(p.oid)
--               ELSE NULL
--             END AS definition
--      FROM pg_proc p
--      JOIN pg_namespace n ON n.oid = p.pronamespace
--      WHERE p.prokind IN ('f', 'p')
--        AND n.nspname NOT IN ('pg_catalog', 'information_schema')
--        AND n.nspname NOT LIKE 'pg_toast%'
--        AND n.nspname NOT LIKE 'pg_temp%'
--    )
--    SELECT *
--    FROM routine_inventory
--    WHERE definition ILIKE '%services%'
--    ORDER BY schema_name, object_name;

COMMIT;

