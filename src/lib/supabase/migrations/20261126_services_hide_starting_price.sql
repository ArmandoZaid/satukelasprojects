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
