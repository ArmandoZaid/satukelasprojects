-- Pembatalan manual untuk migrasi `src/lib/supabase/migrations/20261126_services_hide_starting_price.sql`.
-- File ini sengaja disimpan di luar `src/lib/supabase/migrations/` agar tidak pernah
-- diambil oleh runner atau eksekusi migrasi berurutan secara otomatis.
--
-- Tujuan:
-- - Membatalkan pembatasan privilege kolom dari `20261126_services_hide_starting_price.sql`.
-- - Mengembalikan ACL tabel `public.services` (grant kolom, table-level `GRANT ALL`,
--   dan policy RLS `"Admin All Services"`) ke kondisi `src/lib/supabase/schema.sql` versi `main`.
--
-- Prasyarat & urutan rollback wajib (JANGAN TERBALIK):
-- - Hanya dijalankan secara manual oleh operator/DBA saat rollback rilis (mis. via SQL Editor
--   Supabase atau `psql`), BUKAN bagian dari migrasi otomatis maupun pipeline deploy.
-- - Skrip ini hanya dipakai ketika rilis memang harus kembali ke kode versi lama yang masih memakai
--   `select('*')` (wildcard) atau mutasi admin `services` langsung lewat role `authenticated`.
--   Selama ACL pembatasan kolom dari `20261126_services_hide_starting_price.sql` masih aktif,
--   kueri `select('*')` pada kode versi lama akan gagal (`42501 permission denied for table services`).
-- - Lakukan backup / catat status privilege aktual sebelum mengeksekusi rollback di staging/produksi.
-- - Urutan cutover rollback:
--   1. Siapkan artefak/deployment aplikasi versi lama tanpa menerima trafik, sejauh tahap persiapan
--      tersebut tidak mengakses database target.
--   2. Dalam jendela cutover yang disetujui, jalankan pemulihan ACL
--      (`20261126_services_hide_starting_price.rollback.sql`) dan verifikasi hasilnya **sebelum**
--      aplikasi versi lama melayani trafik, serta **sebelum** tahap build/startup aplikasi versi
--      lama apabila tahap build/startup tersebut mengkueri database target (karena `select('*')`
--      pada versi lama akan gagal selama ACL migrasi `20261126` masih aktif).
--   3. Baru arahkan trafik ke aplikasi versi lama setelah pemulihan ACL dan verifikasi selesai.
--
-- Dampak pemulihan ACL lama:
-- - Mencabut grant `SELECT` per-kolom dan mengembalikan `GRANT ALL ON TABLE public.services`
--   kepada `anon`, `authenticated`, dan `service_role`, serta membuat ulang policy
--   `"Admin All Services"` untuk role `authenticated`.
-- - **Segera setelah `COMMIT;` transaksi rollback ini selesai**, `starting_price` kembali dapat
--   dibaca publik lewat Data API Supabase / PostgREST (`anon` dan `authenticated`, mis. via
--   `?select=*` atau `?select=starting_price`) — bahkan saat aplikasi versi baru masih melayani
--   trafik (selama jeda cutover hingga rollback aplikasi selesai, atau sampai kode baru dirilis
--   ulang dan migrasi hardening `20261126_services_hide_starting_price.sql` diterapkan kembali).

BEGIN;

REVOKE SELECT (
  id, slug, title, tagline, description, icon_name, badge, image_url, featured, features,
  seo_title, seo_description, seo_keywords, seo_canonical_url, seo_image, seo_no_index, created_at
) ON TABLE public.services FROM anon, authenticated;

GRANT ALL ON TABLE public.services TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Admin All Services" ON public.services;
CREATE POLICY "Admin All Services" ON public.services FOR ALL TO authenticated
  USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');

COMMIT;
