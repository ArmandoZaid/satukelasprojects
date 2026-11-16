# Rilis Git → Supabase → Dokploy

> Hosting produksi adalah Dokploy (Docker Swarm + Traefik), bukan Vercel. Panduan server ada di [DOKPLOY_DEPLOYMENT.md](DOKPLOY_DEPLOYMENT.md).

## Urutan rilis

1. Audit worktree dan `git fetch origin`. Pertahankan alur `dev` → `dev-staging` → `main`; gunakan fast-forward bila histori memungkinkan, tanpa force push.
2. Jalankan `npm test`, `npx tsc --noEmit`, `npm run build`, pemeriksaan lint file yang berubah, dan `git diff --check` sebelum push final.
3. Backup tabel Supabase dan sumber JSON lokal di luar repository sebelum remote write. Backup dapat memuat data privat; jangan commit atau lampirkan ke laporan publik.
4. Bandingkan skema Supabase melalui OpenAPI PostgREST dengan `src/lib/supabase/schema.sql` dan migrasi tambahan. Terapkan DDL additive hanya jika diperlukan. Jangan menjalankan ulang seluruh seed/schema untuk memperbaiki perbedaan konten.
5. Pisahkan migrasi struktur dari pemindahan data. Jangan menyalin record pengujian lokal atau mengganti ID/assignment produksi. Pertahankan record yang hanya ada di produksi.
6. Push berurutan. Push `main` memicu Auto Deploy Dokploy (build `Dockerfile` multi-stage, output `standalone`).
7. Verifikasi log build/deploy Dokploy untuk SHA yang baru, lalu periksa domain produksi (halaman publik, `/robots.txt`, `/sitemap.xml`, dan redirect `/admin` → login). Sukses push atau build lokal saja bukan bukti deploy berhasil.
8. Uji login admin, persistensi kategori/proyek melalui API admin, readback Supabase, halaman publik, penolakan guest, dan cleanup data uji. Jangan mengubah environment hosting hanya untuk menjalankan localhost.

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
