-- Pembatalan manual untuk migrasi `src/lib/supabase/migrations/20261213_portfolio_visibility.sql`.
-- Disimpan di luar `migrations/` agar tidak pernah dijalankan otomatis.
--
-- PERINGATAN: setelah `COMMIT;`, policy publik kembali `USING (true)` sehingga portofolio
-- yang ditandai `is_hidden = true` KEMBALI TERBACA PUBLIK lewat Data API Supabase (anon key),
-- dan juga di situs bila aplikasi yang dideploy adalah versi lama. Periksa dulu baris yang
-- masih tersembunyi dan putuskan penanganannya sebelum rollback:
--   SELECT id, slug FROM public.portfolio WHERE is_hidden;
--
-- Dengan kata lain: rollback SQL ini membuka kembali entri tersembunyi ke publik walau flag
-- `is_hidden` tetap tersimpan di tabel; flag itu tidak lagi ditegakkan oleh RLS.
--
-- Aset media/gambar portofolio (cover, galeri, video) di bucket publik Supabase Storage /
-- Cloudflare R2 TIDAK pernah ikut disembunyikan oleh fitur ini, baik sebelum maupun sesudah
-- rollback: aset yang memang publik tetap dapat diakses via URL langsung.
--
-- Rollback APLIKASI tidak memerlukan skrip ini. Panduan singkat (lengkapnya di migrasi):
-- - Policy RLS baru tetap aktif saat rollback aplikasi; jangan jalankan skrip ini hanya karena
--   kode di-rollback.
-- - Tahan mutasi CMS portofolio versi lama yang bisa mengirim flag `is_hidden`, atau pertahankan
--   route kompatibilitas yang membuang flag `is_hidden` sebelum menulis ke tabel.
-- - Tidak ada pengecualian untuk `main`: saat rollback aplikasi ke `main` (`579dfa8`), policy RLS
--   baru tetap aktif dan mutasi CMS portofolio lama harus ditahan atau tetap lewat endpoint yang
--   menyaring flag, sebab versi itu dapat membawa flag `is_hidden` dari snapshot.
-- - Saat maju lagi: migrasi maju mendahului kode baru, dan pengoperasian hide menunggu sampai
--   semua instance memakai versi baru.
-- - Validasi sebelum produksi memakai Supabase/PostgREST lokal atau project uji terpisah, baik
--   untuk migrasi maju maupun skrip ini; `dev-staging` hanya menjalankan CI.
--
-- Kolom `is_hidden` sengaja TIDAK di-drop agar status sembunyi tidak hilang dan migrasi dapat
-- diterapkan ulang. Aplikasi versi baru membutuhkan kolom ini; jalankan skrip ini hanya bila
-- policy publik memang harus dikembalikan persis seperti `main`.

BEGIN;

DROP POLICY IF EXISTS "Public Read Portfolio" ON public.portfolio;
CREATE POLICY "Public Read Portfolio" ON public.portfolio FOR SELECT USING (true);

COMMIT;
