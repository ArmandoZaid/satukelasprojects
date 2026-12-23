# Rilis Git → Supabase → Dokploy

> Hosting produksi adalah Dokploy (Docker Swarm + Traefik), bukan Vercel. Dokploy hanya melakukan auto-deploy produksi dari branch `main`. Panduan server ada di [DOKPLOY_DEPLOYMENT.md](DOKPLOY_DEPLOYMENT.md).

## Urutan rilis

1. Audit worktree dan `git fetch origin`. Pertahankan alur promosi `dev` → `dev-staging` → `main`; gunakan fast-forward bila histori memungkinkan, tanpa force push.
2. Jalankan `npm test`, `npx tsc --noEmit`, `npm run build`, pemeriksaan lint file yang berubah, dan `git diff --check`. Push `dev`, tunggu CI `dev` lulus, lalu promosikan commit yang sama ke `dev-staging`. Promosikan ke `main` hanya setelah CI `dev-staging` lulus.
3. Perlakukan `dev-staging` hanya sebagai branch promosi dan target CI. Branch ini tidak memiliki URL, deployment, webhook, environment runtime, atau database staging. CI memakai fallback JSON lokal tanpa secret dan tidak menguji grant atau migrasi Supabase.
4. Push atau merge ke `main` memicu auto-deploy produksi Dokploy (build `Dockerfile` multi-stage, output `standalone`). Pantau juga CI `main`, tetapi bedakan hasil CI dari status deploy Dokploy.
5. Verifikasi log build dan deploy Dokploy untuk SHA yang baru, lalu pastikan versi tersebut benar-benar live di domain produksi. Sukses push, CI, atau build lokal saja belum membuktikan deploy produksi berhasil.
6. Setelah deploy dan sebelum backup, batasi smoke test produksi pada operasi baca: cocokkan SHA live; lakukan `GET` pada halaman publik, `/robots.txt`, serta endpoint dan halaman SEO di bawah; periksa redirect `/admin`, penolakan guest, dan akses baca admin tanpa memutasi data. Jangan kirim formulir, menyimpan perubahan admin, membuat data uji, menjalankan cleanup, atau menjalankan migrasi pada fase ini.
7. Sebelum write produksi pertama, selesaikan backup tabel Supabase dan sumber JSON lokal di luar repository, lalu verifikasi bahwa backup dan jalur pemulihannya dapat digunakan. Backup dapat memuat data privat; jangan commit atau lampirkan ke laporan publik. Gate ini berlaku untuk setiap `POST`, `PUT`, `PATCH`, atau `DELETE`, smoke test yang menulis, cleanup, DDL, dan migrasi.
8. Hanya setelah backup selesai, jalankan uji persistensi kategori/proyek melalui API admin dengan data uji yang aman dan otorisasi operator. Konfirmasi readback Supabase, periksa RLS serta penolakan guest, lalu bersihkan data uji dan verifikasi cleanup. Bandingkan skema Supabase melalui OpenAPI PostgREST dengan `src/lib/supabase/schema.sql` dan migrasi tambahan. Jangan menjalankan ulang seluruh seed/schema untuk memperbaiki perbedaan konten.
9. Pisahkan migrasi struktur dari pemindahan data. Jangan menyalin record pengujian lokal atau mengganti ID/assignment produksi. Pertahankan record yang hanya ada di produksi. Pencabutan policy insert publik pada `leads` dan pembatasan grant pada `services` mengikuti urutan pascadeploy di bawah dan hanya boleh dimulai setelah backup pada langkah 7 selesai. Produksi adalah target migrasi yang dikendalikan operator, bukan lingkungan untuk mencoba migrasi yang belum diuji.

### Migrasi akses `leads` setelah deploy

1. Sebelum deploy, pastikan `SUPABASE_SERVICE_ROLE_KEY` tersedia di environment runtime Dokploy. `POST /api/leads` memakai service role di server dan mengonfirmasi ID hasil insert sebelum mengembalikan HTTP 201 untuk lead yang tersimpan ([penyimpanan lead](../src/lib/leads.ts#L127)).
2. Setelah SHA baru live dan backup wajib pada langkah 7 di atas selesai, kirim formulir uji dari `/contact`. Konfirmasi HTTP 201 dengan `id` dan `created_at`, lalu cocokkan ID dan status `new` di inbox admin dan melalui pembacaan independen di Supabase.
3. Terapkan [`20261116_leads_server_insert_only.sql`](../src/lib/supabase/migrations/20261116_leads_server_insert_only.sql). Migrasi mencabut `Public Insert Leads`. Versi aplikasi sebelum `POST /api/leads` masih bergantung pada policy itu untuk menyimpan formulir.
4. Periksa `pg_policies` untuk `public.leads`. Pastikan `Public Insert Leads` sudah hilang, anon dan member biasa tidak memiliki policy yang mengizinkan insert, dan `Admin All Leads` tetap ada. Ulangi submit lewat `/contact`, cocokkan ID baru di inbox admin dan Supabase, lalu hapus kedua lead uji melalui inbox. Catat SHA deploy, status migrasi, dan hasil verifikasi tanpa menyertakan data pribadi.

### Migrasi akses `services` setelah deploy

Versi lama masih meminta seluruh kolom `services`; kueri itu gagal setelah grant dibatasi. Selama produksi belum dimigrasi, akses langsung ke Data API Supabase masih dapat membaca harga walaupun aplikasi baru membuangnya dari respons publik. Ikuti urutan ini bersama [panduan Dokploy untuk rilis pembatasan harga](DOKPLOY_DEPLOYMENT.md#rilis-pembatasan-akses-harga-layanan).

#### Bukti uji sebelum produksi

Uji terpisah Nemo item 55 di Supabase lokal dengan skema `src/lib/supabase/schema.sql` dari `origin/main` telah lulus. Uji tersebut mencakup grant `anon` dan `authenticated`, kueri yang dipakai aplikasi, akses admin melalui `service_role`, idempotensi migrasi, transaksi gagal, rollback, dan migrasi ulang. Uji ini tidak menyentuh produksi.

Uji lokal tersebut belum mencakup UI Next.js penuh, login admin melalui browser, atau grant, view, RPC, dan objek tambahan yang mungkin hanya ada di produksi. CI pada `dev-staging` juga tidak menggantikan uji database karena workflow berjalan tanpa secret Supabase. Karena itu, operator tetap wajib memeriksa kondisi produksi sebelum migrasi dan mengulang seluruh verifikasi yang relevan setelah migrasi.

Komentar pada [`20261126_services_hide_starting_price.sql`](../src/lib/supabase/migrations/20261126_services_hide_starting_price.sql) masih memakai judul `Verifikasi Staging`. Dalam topologi saat ini, kueri itu adalah kueri verifikasi yang sebelumnya lulus di Supabase lokal berbasis skema `origin/main`, bukan instruksi untuk database staging. Operator harus menjalankannya kembali pada produksi setelah migrasi, termasuk inventaris view/RPC dan pemeriksaan privilege efektif.

#### Urutan produksi

1. Pastikan `SUPABASE_SERVICE_ROLE_KEY` tersedia hanya di environment runtime Dokploy dan API admin layanan benar-benar memakai `service_role`. Dapatkan izin operator untuk perubahan produksi, catat privilege aktual, dan buat backup privat di luar repository. Jangan mulai bila backup atau jalur pemulihan belum dapat diverifikasi.
2. Promosikan commit yang sudah lulus CI ke `main`. Tunggu auto-deploy Dokploy, cocokkan SHA/versi yang live, dan periksa log startup. Jangan menjalankan migrasi hanya karena CI atau build selesai.
3. Sebelum migrasi, lakukan pemeriksaan read-only yang aman pada versi baru: `/contact`, `/services`, `GET /api/services`, dan pembacaan layanan dari admin. Pastikan respons publik tidak memuat `starting_price`. Tunda migrasi bila versi baru belum live atau alur admin tidak memakai service role. [Handler admin](../src/app/api/admin/services/route.ts#L24), [penyimpanan admin](../src/lib/services-admin.ts#L19).
4. Dengan izin operator, jalankan [`20261126_services_hide_starting_price.sql`](../src/lib/supabase/migrations/20261126_services_hide_starting_price.sql) satu kali pada Supabase produksi. Produksi bukan tempat menguji rancangan migrasi; langkah ini menerapkan migrasi yang sudah diuji lokal pada kondisi produksi yang sudah diperiksa.
5. Jalankan kueri verifikasi pada komentar migrasi. Pastikan `anon` dan `authenticated` hanya dapat memilih kolom publik, tidak dapat membaca `starting_price`, dan tidak memiliki hak tulis langsung. Periksa juga view, materialized view, RPC, schema terekspos, serta grant tambahan produksi yang dapat membuka jalur harga.
6. Ulangi smoke test publik pascamigrasi. Pastikan `/contact` dan `/services` tampil, HTML serta payload publik tidak memuat harga, `GET /api/services` tetap berhasil tanpa `starting_price`, kueri kolom publik berhasil, dan permintaan langsung untuk `starting_price` ditolak. [Kontak](../src/app/contact/page.tsx#L26), [katalog](../src/app/services/page.tsx#L26), [API publik](../src/app/api/services/route.ts#L16).
7. Uji alur admin pascamigrasi dengan perubahan harga yang terkontrol, konfirmasi readback melalui API admin/service role, lalu kembalikan nilai semula. Catat SHA live, waktu migrasi, hasil privilege, hasil alur publik/admin, dan cleanup tanpa menyalin secret atau data privat ke laporan. [Handler simpan harga](../src/app/api/admin/services/%5Bid%5D/route.ts#L22).

#### Rollback pembatasan harga

Rollback aplikasi ke versi lama memerlukan pemulihan ACL terlebih dahulu. Gunakan hanya skrip manual [`20261126_services_hide_starting_price.rollback.sql`](../src/lib/supabase/rollbacks/20261126_services_hide_starting_price.rollback.sql), bukan runner migrasi otomatis.

1. Dapatkan persetujuan rollback, simpan backup privat, dan catat privilege aktual produksi. Siapkan artefak versi lama tanpa menerima trafik dan tanpa mengakses database produksi.
2. Dalam jendela cutover yang disetujui, jalankan skrip rollback secara manual. Skrip mengembalikan `GRANT ALL ON TABLE public.services` kepada `anon`, `authenticated`, dan `service_role`, serta membuat ulang policy `Admin All Services` untuk `authenticated`.
3. Verifikasi pemulihan ACL dan kueri yang dibutuhkan versi lama. Pemulihan serta verifikasi ini harus selesai sebelum versi lama menerima trafik. Jika proses build atau startup versi lama mengkueri database produksi, jangan jalankan proses tersebut sebelum ACL pulih dan terverifikasi.
4. Setelah verifikasi berhasil, baru mulai atau arahkan trafik ke versi lama. Catat hasil cutover dan alasan rollback.

Begitu transaksi rollback berhasil melakukan `COMMIT`, akses baca `starting_price` untuk `anon` dan `authenticated` kembali terbuka melalui Data API, termasuk selama jeda sebelum trafik berpindah ke versi lama. Perlakukan periode itu sebagai paparan yang disengaja dan batasi durasinya. Untuk mengamankan harga lagi, deploy kembali kode baru lalu terapkan ulang migrasi hardening sesuai urutan produksi di atas.

Opsional setelah `npm run build`, jalankan `node scripts/verify-no-public-price-leak.mjs` untuk memeriksa artefak HTML, RSC, dan chunk JavaScript dari build. Skrip ini belum menjadi langkah CI. Verifikasi grant tetap dilakukan di database. [Skrip verifikasi](../scripts/verify-no-public-price-leak.mjs#L285), [workflow CI](../.github/workflows/ci.yml#L38).

### Pemeriksaan SEO pascadeploy

- Ambil HTML awal beranda, daftar layanan dan portofolio, serta satu halaman detail dari tiap daftar. Periksa H1, konten utama, dan tautan detail `<a href>` tanpa menjalankan JavaScript. Coba slug yang tidak ada dan periksa HTTP 404 ([detail layanan](../src/app/services/%5Bslug%5D/page.tsx#L33), [detail portofolio](../src/app/portfolio/%5Bslug%5D/page.tsx)).
- Periksa blok `application/ld+json` pada HTML awal. Validasi JSON dan tipe yang sesuai dengan halaman, misalnya `Service` dan `BreadcrumbList` pada detail layanan serta `CreativeWork` pada detail portofolio.
- Periksa HTTP 200, XML valid, URL kanonis, dan entri konten terbit di `/sitemap.xml`. Konfigurasi [sitemap](../src/app/sitemap.ts#L6) menetapkan ISR 300 detik. Untuk memeriksa interval, amati header cache dan waktu perubahan XML pada request berulang ke deployment yang sama. Jika memakai perubahan CMS untuk cek kesegaran, lakukan hanya setelah backup wajib pada langkah 7 selesai dan catat jalurnya karena [revalidasi on-demand](../src/lib/public-revalidation.ts#L8) dapat menyegarkan konten sebelum interval 300 detik.
- Periksa file verifikasi IndexNow di `/<INDEXNOW_KEY>.txt` (pola root dokumentasi IndexNow, dilayani `src/proxy.ts`): bila `INDEXNOW_KEY` disetel di environment runtime produksi, pastikan respons HTTP 200 dengan `Content-Type: text/plain; charset=utf-8`, `Cache-Control: no-store`, dan isi tepat sama dengan kunci; path lain (termasuk `/indexnow-key.txt` lama atau key yang salah) harus 404, dan `/robots.txt` tetap normal; bila belum disetel, semua path key harus 404. Host dan `keyLocation` production IndexNow terkunci ke `yearbooksurabaya.com` (`https://yearbooksurabaya.com/<INDEXNOW_KEY>.txt`) dan endpoint resmi `https://api.indexnow.org/indexnow` (redirect tidak diikuti) (nilai `NEXT_PUBLIC_SITE_URL` non-production dilewati aman tanpa mengalihkan pengiriman ke host lain). Notifikasi IndexNow hanya dikirim setelah mutasi konten publik berubah di Admin CMS (bukan saat render/build, bukan untuk draft/hidden/no-op, dan mengecualikan `/api/admin/ar/*` karena `/ar-demo` memuat target AR secara client-side dari `/api/ar-targets` yang ditutup `robots.txt` serta mengecualikan `/api/admin/content/logos` karena logo publik dirender dari `settings.logo_url` lewat `/api/admin/settings`). IndexNow sepenuhnya independen dari Google Search Console — Google tetap mengindeks melalui `/sitemap.xml`, `/robots.txt`, canonical, dan tautan internal.
- `INDEXNOW_KEY` wajib acak berentropi tinggi, misalnya 32 karakter hex atau lebih (`openssl rand -hex 16` menghasilkan 32 karakter; `openssl rand -hex 32` menghasilkan 64), karena key itu sekaligus nama file publik `/<INDEXNOW_KEY>.txt`. Jangan memakai kata, nama domain, atau pola yang mudah ditebak. Pencocokan path dilakukan dalam waktu konstan (digest SHA-256 + `timingSafeEqual` di runtime Node.js Proxy), tetapi keamanannya tetap bergantung pada entropi key.

## Kontrak kategori portofolio

- `portfolio.category` adalah `TEXT`, bukan enum PostgreSQL. Penambahan kategori tidak membutuhkan tabel baru atau DDL per kategori.
- Daftar kategori disimpan pada `homepage_content`, row `id = 'default'`, key `content.portfolio_categories` (array objek `id`, `label`, `is_default`, dan `description` opsional).
- Merge perubahan kategori ke object `content` yang sudah ada; jangan menimpa copy homepage lain.
- Bila row belum ada, API menginisialisasi `content` dari `INITIAL_HOMEPAGE_CONTENT` lalu mengganti hanya key `portfolio_categories`. Kegagalan membaca row bukan tanda bahwa row belum ada: request gagal tanpa menulis ulang homepage.
- `PUT /api/admin/content/portfolio_categories` menerima array metadata kategori. `PUT /api/admin/content/portfolio` menerima array proyek untuk upsert (bukan penghapusan seluruh tabel); `DELETE /api/admin/content/portfolio` menerima `{ "id": "..." }` untuk menghapus tepat satu proyek.
- Seluruh handler memeriksa sesi admin sebelum mengakses backend. JSON/payload tidak valid menghasilkan HTTP 400; sesi tidak valid 401; service client tidak tersedia 503; kegagalan cloud atau hasil mutasi yang tidak mengonfirmasi ID yang diminta 502. Cloud tidak boleh beralih ke JSON lokal atau mengembalikan sukses dari cache browser.
- Mutasi produksi menggunakan `createAdminServiceClient()` dengan `SUPABASE_SERVICE_ROLE_KEY` hanya di server. Browser mengirim request same-origin ke API admin; cache browser baru diperbarui setelah API sukses. Jangan mengekspos service key lewat `NEXT_PUBLIC_*` atau melonggarkan RLS untuk mengizinkan anon menulis.
- Pembaca publik tetap menggunakan SELECT anon pada `portfolio` dan `homepage_content.content.portfolio_categories` sesuai policy yang sudah ada, tanpa login admin. Daftar proyek cloud kosong harus tetap kosong, bukan diisi kembali dari cache lokal.
- Dalam mode lokal, API menyimpan `portfolio.json` dan `portfolio_categories.json` melalui atomic JSON store. Resource CMS lain mempertahankan perilaku sebelumnya; dukungan cloud baru di route ini hanya berlaku untuk dua resource tersebut.

### Pemeriksaan regresi persistensi

```bash
npm test -- 'src/app/api/admin/content/[resource]/route.test.ts' src/lib/portfolio-persistence.test.ts src/lib/portfolio-categories.test.ts
npx tsc --noEmit
npx eslint 'src/app/api/admin/content/[resource]/route.ts' 'src/app/api/admin/content/[resource]/route.test.ts' src/lib/data-service.ts src/lib/portfolio-persistence.test.ts src/lib/portfolio-categories.test.ts
graphify update .
```

Test otomatis memverifikasi auth, payload, kegagalan cloud, konfirmasi ID, pelestarian key homepage lain, pembacaan publik, dan cache hanya setelah sukses. Test menggunakan mock Supabase atau JSON lokal sementara; tidak menggantikan uji create–update–delete pada deployment yang diotorisasi.

## Audit 22 Oktober 2026

- Semua 12 tabel yang dibutuhkan aplikasi tersedia di Supabase: `services`, `portfolio`, `articles`, `leads`, `testimonials`, `settings`, `homepage_content`, `logos`, `schools`, `members`, `yearbooks`, `member_yearbook_assignments`.
- Seluruh kolom pada deklarasi tabel di `schema.sql` ditemukan pada OpenAPI cloud. Cloud juga memiliki kolom branding `settings` dari migrasi terdahulu. Tidak ada DDL baru yang diperlukan untuk rilis kategori dinamis dan redesign pengantar homepage.
- `homepage_content` sebelumnya kosong. Row `default` diinisialisasi dengan 5 kategori bawaan yang sama dengan sumber lokal; POST menghasilkan HTTP 201 dan GET independen mengonfirmasi kelima kategori.
- Seluruh row asli pada 11 tabel lain dibandingkan sebagai multiset object lengkap sebelum/sesudah inisialisasi dan tetap identik. Data sisa pengujian lokal tidak dipindahkan.
- Backup dan bukti audit privat berada di direktori laporan profil operator, di luar Git. Laporan akhir operator mencatat path dan hasil deployment aktual; dokumen ini bukan bukti bahwa setiap rilis berikutnya telah berhasil.

## Audit Sinkronisasi Katalog Konsep (Oktober 2026)
- Sinkronisasi data 22 katalog konsep pemotretan angkatan (Canva Slide 3) ke tabel Supabase `homepage_content` baris `id = 'default'`.
- Menyimpan properti `content.concepts` (22 item) dan `content.concept_categories` (4 kategori kanonis) secara aman via PATCH dengan `Prefer: return=representation`.
- Properti `content.portfolio_categories` tetap dipertahankan utuh (5 kategori portofolio terverifikasi).
- Pengujian query REST publik menggunakan `NEXT_PUBLIC_SUPABASE_ANON_KEY` mengonfirmasi 22 item konsep dapat dibaca secara instan (HTTP 200) tanpa memerlukan bypass autentikasi.

## Rilis Homepage Marquee, Browser Icon, dan SEO (November 2026)

- Baseline kode sebelum catatan rilis: `cabf573` (`feat(home): animate marquee and align browser icon`), setelah optimasi SEO `1c4c9fa`.
- Homepage memiliki satu information marquee di bawah hero dengan dua grup visual identik, loop `translate3d(-50%, 0, 0)` selama `28s`, pause pada hover/focus, duplikat `aria-hidden`, gradient edge, dan fallback statis `prefers-reduced-motion`.
- Identitas browser menggunakan logo resmi `/brand/satukelas-logo.png` untuk metadata icon, shortcut, Apple touch icon, App Router `icon.png`, dan sumber field `settings.favicon_url`; `/favicon.ico` tetap menjadi fallback browser lama.
- Canonical subhalaman, Schema.org JSON-LD, fallback Open Graph image, dan sitemap dinamis tetap menjadi bagian dari baseline produksi.
- Rilis ini tidak membutuhkan tabel atau kolom baru. Sinkronisasi Supabase dibatasi pada `settings.favicon_url` row `default`, setelah backup privat dan dengan readback independen; data lain tidak boleh berubah.
- Gate rilis: full test suite, TypeScript, lint, production build, `git diff --check`, `graphify update .`, promosi fast-forward `dev` → `dev-staging` → `main`, lalu probe domain produksi dan aset ikon.
- Hasil verifikasi lokal setelah upgrade keamanan yang disetujui: Next.js dan `eslint-config-next` dipin pada `16.4.6`; 1.207 tes pada 92 file lulus, typecheck dan build produksi lulus, lint tanpa error dengan satu warning existing pada gambar admin portofolio. Audit `--omit=dev` melaporkan 0 kerentanan; audit seluruh dependensi masih memiliki 13 temuan tooling development/test (8 moderate, 3 high, 2 critical), bukan berarti seluruh repository bebas kerentanan.
- Uji Chromium headless pada build lokal memastikan pergerakan track, hover pause, reduced-motion tanpa animasi/transform, tidak ada overflow pada viewport 375px, metadata ikon logo, dan tidak ada `pageerror`. Ini bukan uji perangkat fisik atau bukti deployment SHA terbaru.
- Readback Supabase mengonfirmasi `settings/default.favicon_url = '/brand/satukelas-logo.png'`. Pembaruan field telah dilakukan dengan backup dan pemeriksaan pelestarian field lain; tidak ada migrasi skema baru atau penyalinan katalog lokal.
- Script `npx tsx scripts/sync-release-branding.ts` secara default hanya memeriksa data (read-only). Penulisan ulang memerlukan `--apply` serta `SATUKELAS_BACKUP_DIR` berupa path absolut di luar repository; jangan commit backup privat. Script ini bersifat manual dan bukan bagian dari build/deploy otomatis.
