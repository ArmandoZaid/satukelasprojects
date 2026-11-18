-- Leads: hanya server yang boleh menyimpan formulir konsultasi.
--
-- Sejak form /contact dikirim ke route handler `POST /api/leads` (validasi,
-- honeypot, rate limit per IP) dan disimpan dengan service role, policy insert
-- anonim tidak lagi dibutuhkan. Membiarkannya berarti siapa pun yang memegang
-- anon key publik bisa menulis langsung ke tabel `leads` dan melewati proteksi
-- spam di server.
--
-- Jalankan SETELAH versi aplikasi dengan `POST /api/leads` sudah live; client
-- lama masih menulis langsung lewat anon key. Pastikan
-- SUPABASE_SERVICE_ROLE_KEY tersedia di environment produksi.
-- Policy "Admin All Leads" (admin terautentikasi / service_role) tidak diubah.

DROP POLICY IF EXISTS "Public Insert Leads" ON public.leads;
