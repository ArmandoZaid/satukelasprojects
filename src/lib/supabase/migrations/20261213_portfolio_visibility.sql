-- Portfolio: sembunyikan/tampilkan kembali entri secara reversibel tanpa menghapus.
--
-- Model:
-- - Kolom baru `is_hidden BOOLEAN NOT NULL DEFAULT false`. Baris lama otomatis bernilai
--   `false` (tetap tampil). Insert dari kode lama yang tidak mengenal kolom ini juga
--   mendapat `false`.
-- - Admin menyembunyikan/menampilkan kembali lewat aksi eksplisit per-ID
--   `PUT /api/admin/portfolio/[id]/visibility` (sesi admin `getAdminIdentity` + `service_role`
--   di server). Edit metadata memakai `PATCH /api/admin/portfolio/[id]` (hanya kolom yang
--   dikirim; `is_hidden` ditolak) dan insert `POST /api/admin/portfolio` (default false).
--   Jalur lama `PUT /api/admin/content/portfolio` (snapshot katalog) tidak pernah menulis
--   `is_hidden`. Tidak ada data yang dihapus.
--
-- Keamanan (RLS):
-- - Policy `"Public Read Portfolio"` (tanpa klausa TO -> berlaku untuk PUBLIC/anon/authenticated)
--   diubah dari `USING (true)` menjadi `USING (is_hidden = false)`, sehingga anon key /
--   JWT non-admin tidak bisa membaca baris tersembunyi lewat PostgREST
--   (`GET /rest/v1/portfolio?select=*`).
-- - Policy `"Admin All Portfolio"` (authenticated dengan `app_metadata.role = 'admin'` atau
--   klaim `service_role`) tidak diubah: admin tetap bisa membaca dan mengelola baris tersembunyi.
--   `service_role` mem-bypass RLS.
-- - Grant tabel tidak diubah; tidak ada policy tulis untuk anon / authenticated non-admin.
--
-- URUTAN RILIS (JANGAN TERBALIK):
-- 1. Jalankan migrasi ini dulu: validasi sebelum produksi memakai Supabase/PostgREST lokal atau
--    project uji terpisah, lalu terapkan di produksi. `dev-staging` hanya menjalankan CI (bukan
--    target validasi migrasi/RLS). Migrasi bersifat aditif dan aman untuk kode lama yang tidak
--    memakai `is_hidden`; semua baris lama tetap tampil.
-- 2. Baru deploy aplikasi yang memfilter `.eq('is_hidden', false)` dan menyimpan `is_hidden`.
--    Jika aplikasi baru dideploy sebelum migrasi, pembaca publik gagal (fail-closed, kolom
--    tidak ada -> ISR mempertahankan halaman terakhir) dan simpan admin portofolio gagal 502.
--
-- PANDUAN ROLLOUT & ROLLBACK APLIKASI (wajib dibaca sebelum deploy/rollback):
-- 1. Migrasi maju mendahului kode baru: terapkan migrasi ini (validasi lokal/project uji,
--    lalu produksi) SEBELUM instance mana pun menjalankan kode yang memakai `is_hidden`.
-- 2. Pengoperasian hide menunggu sampai semua instance memakai versi baru: jangan menyembunyikan
--    portofolio selama rolling deploy masih menyisakan instance lama, karena instance/tab lama
--    bisa menulis ulang snapshot katalog yang membawa nilai `is_hidden` basi.
-- 3. Policy RLS baru tetap aktif saat rollback aplikasi, termasuk rollback aplikasi ke `main`
--    (`579dfa8`): rollback kode TIDAK mengubah policy
--    `"Public Read Portfolio"` (`USING (is_hidden = false)`), sehingga pembaca publik versi lama
--    (anon key) tetap tidak melihat baris tersembunyi. Jangan jalankan rollback SQL hanya karena
--    aplikasi di-rollback.
-- 4. Selama aplikasi di-rollback, tahan mutasi CMS portofolio versi lama yang bisa mengirim flag
--    `is_hidden` (mis. versi yang membaca `select *` lalu meng-upsert snapshot penuh: nilai basi
--    `false` akan menampilkan kembali baris tersembunyi), ATAU pertahankan route kompatibilitas
--    yang membuang flag `is_hidden` (`PUT /api/admin/content/portfolio` versi ini) di depan
--    penulisan tersebut. Tidak ada pengecualian untuk `main`: saat rollback aplikasi ke `main`
--    (`579dfa8`), policy RLS baru tetap aktif dan mutasi CMS portofolio lama harus ditahan atau
--    tetap lewat endpoint yang menyaring flag, sebab versi itu dapat membawa flag `is_hidden` dari
--    snapshot (baris hasil `select *` yang dikirim balik utuh).
--
-- ROLLBACK SQL: rollback SQL membuka kembali entri tersembunyi ke publik (policy kembali
-- `USING (true)`) walau flag `is_hidden = true` tetap tersimpan di tabel.
--
-- ASET MEDIA: menyembunyikan hanya menyaring baris database. Aset media/gambar (cover,
-- galeri, video) yang memang publik di bucket publik Supabase Storage / Cloudflare R2 tetap
-- dapat diakses via URL langsung bagi siapa pun yang sudah tahu URL-nya. Hapus atau pindahkan
-- asetnya secara terpisah bila kontennya harus benar-benar privat.
--
-- Idempotent: aman dijalankan ulang. Pembatalan manual: `src/lib/supabase/rollbacks/
-- 20261213_portfolio_visibility.rollback.sql`.
--
-- Verifikasi sebelum produksi (manual, di Supabase/PostgREST lokal atau project uji terpisah;
-- `dev-staging` hanya menjalankan CI), lalu ulangi di produksi setelah migrasi:
--   SELECT column_name, is_nullable, column_default FROM information_schema.columns
--   WHERE table_schema = 'public' AND table_name = 'portfolio' AND column_name = 'is_hidden';
--   SELECT policyname, roles, cmd, qual FROM pg_policies WHERE tablename = 'portfolio';
--   -- Harapan: is_nullable = NO, default false; "Public Read Portfolio" qual = (is_hidden = false).
--   -- PostgREST anon: GET /rest/v1/portfolio?select=slug&is_hidden=eq.true -> [] (kosong).

BEGIN;

ALTER TABLE public.portfolio
  ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "Public Read Portfolio" ON public.portfolio;
CREATE POLICY "Public Read Portfolio" ON public.portfolio FOR SELECT USING (is_hidden = false);

COMMIT;
