# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## Website Company Profile & Admin CMS: Satukelas Projects

---

## Optional object storage: Cloudflare R2

- Opt-in `STORAGE_PROVIDER=r2` for admin public images, AR assets, and private yearbook images/PDFs; absent opt-in retains existing storage behavior. Explicit R2 failures never fall back. Database routing and Supabase schema remain unchanged.
- Private assets retain session, school, assignment, same-book/reference authorization and no-store proxies; never expose private public/signed URLs. Existing URLs/descriptors remain compatible using an `r2-` private filename marker.
- Configurable lower per-file limits preserve existing content validators. Capacity is an application guard: paginated object usage across both buckets, default aggregate 9,000,000,000 bytes, optional bucket guards, process-local serialization only; not a native R2 quota or billing cap.
- Setup, security prerequisites, transport limitations, verification status, and cleanup limitations: [R2_INTEGRATION.md](../R2_INTEGRATION.md).

## 1. Executive Summary & Ringkasan Brand

**Satukelas Projects** (`@satukelasprojects`) adalah agensi produksi kreatif berbasis di Surabaya yang melayani sekolah dan institusi pendidikan di seluruh Indonesia (berdiri sejak 2024). Fokus utamanya mencakup:
1. **Buku Tahunan Sekolah (BTS) dengan Inovasi Augmented Reality (AR):** Foto di buku fisik dapat di-scan menggunakan kamera smartphone untuk menampilkan video pesan kenangan siswa & guru.
2. **Video Profile Institusi:** Produksi sinematik 4K + drone untuk kebutuhan akreditasi dan promosi PPDB.
3. **Event After Movie & Pensi:** Dokumentasi konser, pensi, study tour, dan prom night berstandar sinema.
4. **Dokumentasi Wisuda & Live Streaming:** Siaran langsung multi-kamera YouTube Full HD dan foto kelulusan.
5. **School Branding & Merchandise:** Jaket varsity, merchandise box, hoodie, dan identitas visual angkatan.

Dokumen ini mendefinisikan seluruh kebutuhan fungsional, non-fungsional, dan pengalaman pengguna untuk pengembangan website resmi yang dilengkapi dengan sistem Content Management System (CMS) mandiri.

---

## 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics)

### 2.1. Tujuan Bisnis
- **Membangun Kredibilitas Digital:** Menjadi etalase visual resmi yang meyakinkan pihak sekolah, yayasan, guru pendamping, dan komite orang tua murid.
- **Diferensiasi Inovasi (Unique Selling Proposition):** Menonjolkan fitur *Yearbook AR* sebagai inovasi pembeda dibandingkan vendor buku tahunan konvensional lainnya.
- **Konversi Penawaran (Lead Generation):** Mempermudah siswa panitia dan pihak sekolah menghubungi tim representatif atau meminta proposal resmi secara instan.
- **Pengelolaan Konten Mandiri (Self-Serve CMS):** Tim non-teknis Satukelas Projects dapat memperbarui portofolio, harga, informasi kontak, dan meninjau pesan masuk tanpa perlu mengubah kode.

### 2.2. Key Performance Indicators (KPIs)
- Kecepatan muat halaman di bawah 2 detik (*Core Web Vitals* optimal).
- Tingkat konversi pengunjung menjadi prospek formulir / klik chat WhatsApp > 5%.
- Kemudahan tim internal dalam menerbitkan proyek baru dalam waktu kurang dari 3 menit melalui admin dashboard.

---

## 3. Profil Pengguna & Persona (Target Audience)

### Persona A: Panitia Siswa / OSIS (Gen Z, 16-18 Tahun)
- **Karakteristik:** Visual-driven, aktif di Instagram/TikTok, menyukai hal estetik dan teknologi baru.
- **Kebutuhan:** Mencari inspirasi konsep tema BTS keren, ingin tahu cara kerja Yearbook AR, ingin melihat after movie pensi yang sinematik.
- **Pain Point:** Bosan dengan desain buku tahunan jadul yang monoton; takut vendor tidak bisa diajak komunikasi santai.

### Persona B: Guru Pendamping / Wakil Kepala Sekolah Kesiswaan (35-55 Tahun)
- **Karakteristik:** Mengutamakan legalitas, rekam jejak profesional, ketepatan waktu, dan kualitas fisik cetak.
- **Kebutuhan:** Memastikan vendor berpengalaman, legal, memiliki garansi cetak, dan dapat dipercaya mengelola anggaran angkatan.
- **Pain Point:** Khawatir cetakan buku terlambat, warna tidak sesuai monitor, atau vendor menghilang setelah pembayaran.

### Persona C: Administrator Internal Satukelas Projects
- **Karakteristik:** Tim operasional/marketing yang mengelola klien harian.
- **Kebutuhan:** Tampilan panel admin yang bersih, cepat, mudah menambah foto portofolio, memperbarui nomor WhatsApp, dan membalas calon klien.

---

## 4. Ruang Lingkup Produk (Product Scope)

### CMS Mitra dan Katalog Konsep
- `/admin/partners`: CRUD per mitra (nama, keterangan, logo, website) dengan pencarian dan konfirmasi hapus; sumber bersama homepage dan `/about`.
- `/admin/concepts`: CRUD konsep untuk bagian **Foto & Video Konsep Interaktif** dengan filter tema; kelola 22 tema konsep pemotretan angkatan (berdasarkan inspirasi kurasi tema Canva Slide 3) mencakup judul, kategori (`editorial`, `outdoor`, `retro`, `creative`), tagline, deskripsi filosofi, galeri foto terkurasi beserta caption, palet warna hex moodboard, video teaser opsional, panduan wardrobe, rekomendasi lokasi/properti, dan status badge.
- CRUD menggunakan API server terautentikasi per item (`/api/admin/catalog/concepts` dan `/api/admin/catalog/concept_categories`), bukan browser cache sebagai sumber kebenaran. Respons gagal tidak boleh dilaporkan sebagai simpan berhasil.
- Menyimpan form Homepage tidak boleh menimpa daftar mitra, konsep, atau kategori portofolio yang dikelola di menu terpisah.
- Data contoh pengisian awal diselaraskan antara basis data runtime lokal (`.satukelas-data/homepage.json`), basis data fallback statis (`src/components/home/impact-concept-data.ts`), dan baris produksi Supabase (`homepage_content.content.concepts`). Daftar kosong tetap kosong, tanpa fallback ke katalog statis setelah penghapusan eksplisit oleh admin.

### 4.0. Pemisahan Sistem Marketing CRM
- Seluruh fungsionalitas internal CRM Marketing, automasi penawaran harga interaktif, pipeline sales B2B, dan database prospek lanjutan **telah dipisahkan 100% ke repositori mandiri** (`satukelas-marketing`) dengan container Docker terisolasi (port aplikasi 3100, PostgreSQL port 5433). Repositori `satukelasprojects` ini fokus murni pada Company Profile publik dan CMS operasional studio.


### 4.1. Dalam Cakupan (In-Scope)
- **Website Publik Multi-Halaman:**
  - Halaman Beranda (`/`) dengan Hero Section, Spotlight Fitur AR, Grid Layanan, Showcase Portofolio, Alur Kerja, Logo Sekolah, dan Testimoni.
  - Halaman Tentang Kami (`/about`) yang memuat profil Surabaya, visi, misi, dan nilai tim kreatif.
  - Halaman Layanan (`/services`) dan Rincian Layanan Dinamis (`/services/[slug]`).
  - Halaman Portofolio (`/portfolio`) dengan filter kategori, pencarian, dan Rincian Proyek (`/portfolio/[slug]`).
  - Katalog buku tahunan digital privat (`/yearbooks`) dan reader PDF cover-to-cover (`/yearbooks/[slug]`) berbasis keanggotaan sekolah. Pengguna anonim wajib login; member aktif hanya dapat melihat dan membaca buku terbit dari sekolahnya yang di-assign secara eksplisit oleh admin. Akses lainnya ditolak secara seragam tanpa membocorkan eksistensi buku.
  - Halaman Kontak (`/contact`) berisi formulir konsultasi interaktif dan info resmi studio.
- **Panel Admin CMS (`/admin`):**
  - Login admin melalui Supabase Auth atau kredensial server untuk mode lokal.
  - Proteksi seluruh rute `/admin/*`, kecuali `/admin/login`, disertai logout dan redirect aman.
  - Ringkasan dashboard analitik sederhana.
  - Manajemen Akun Member & Assignment Buku Tahunan (`/admin/members`): Membuat, membaca, memperbarui, dan menghapus akun member sekolah serta menentukan daftar buku tahunan digital yang dapat diakses oleh masing-masing member. Dropdown dan filter sekolah memakai daftar sekolah tersimpan yang dinamis, bukan konstanta/demo.
  - Manajemen Buku Tahunan Digital (`/admin/yearbooks`): Kelola sekolah mitra (tambah, edit, hapus dengan konfirmasi), lalu pilih sekolah tersimpan dan unggah satu PDF; metadata dan jumlah halaman dibuat otomatis tanpa form judul/angkatan/edisi/slug/warna/cover atau editor halaman. Form sekolah terpisah dari form upload PDF. Daftar buku menyediakan preview, penggantian PDF, toggle terbit/draft, dan hapus dengan pencabutan akses instan. Assignment tetap dikelola terpisah di `/admin/members`.
  - Manajemen Artikel (Create, Read, Update, Delete) dengan status draft atau terbit.
  - Manajemen Portofolio (Create, Read, Update, Delete) dengan dukungan status AR dan link video.
  - Manajemen Layanan & Paket Harga.
  - Kotak Masuk Prospek (Leads Inbox) dengan status alur *new* $\rightarrow$ *contacted* $\rightarrow$ *negotiation* $\rightarrow$ *closed* dan tombol direct follow-up WhatsApp.
  - Pengaturan Kontak, Teks Beranda, dan SEO global.
  - Input SEO per artikel, portofolio, dan layanan.
  - Panduan interaktif integrasi database Supabase Cloud.
- **Arsitektur Dual-State (Hybrid Storage):**
  - Berjalan dalam mode lokal melalui penyimpanan JSON server, dengan localStorage sebagai fallback browser untuk data lama.
  - Otomatis menggunakan Supabase PostgreSQL saat kredensial cloud ditambahkan.
  - Metadata server-side dibaca dari Supabase saat terhubung atau penyimpanan JSON server lokal saat berjalan tanpa Supabase, sehingga input admin tetap memengaruhi route publik.
  - Khusus sekolah, sumber kanonis adalah `.satukelas-data/schools.json` (atau direktori data lokal yang dikonfigurasi) pada mode lokal dan tabel Supabase `schools` pada mode cloud. Tidak ada fallback browser, disk, atau seed ketika konfigurasi/operasi cloud gagal (fail-closed); lihat 5.2.

### 4.2. Di Luar Cakupan (Out-of-Scope)
- Sistem e-commerce pembayaran langsung di website (transaksi buku tahunan sekolah dilakukan secara B2B melalui termin kontrak/invoicing).
- Aplikasi AR native (iOS/Android) atau editor 3D kustom. WebAR berbasis browser (Three.js + MindAR) di `/ar-demo` beserta CMS tracker/objek di `/admin/ar` **termasuk dalam cakupan** sesuai FR-31 dan [AR_DEMO_SPECIFICATION.md](AR_DEMO_SPECIFICATION.md).
- Registrasi sekolah/member mandiri oleh publik; CRUD sekolah hanya untuk admin dan tidak menambah modul marketing atau penjualan baru.

---

## 5. Kebutuhan Fungsional (Functional Requirements)

| Kode | Modul | Deskripsi Kebutuhan | Prioritas |
|---|---|---|---|
| **FR-01** | Public - Hero & Branding | Menampilkan headline dinamis, video showreel, identitas Surabaya, dan CTA WhatsApp. | P0 (Must Have) |
| **FR-02** | Public - AR Spotlight | Edukasi interaktif fitur Augmented Reality Buku Tahunan tanpa instalasi aplikasi berat. | P0 (Must Have) |
| **FR-03** | Public - Portofolio Filter | Memfilter proyek berdasarkan kategori (*Yearbook, Video Profile, After Movie, Wisuda, Merch*) serta fitur pencarian. | P0 (Must Have) |
| **FR-04** | Public - Detail Proyek | Menampilkan galeri foto resolusi tinggi, video embed player, tahun angkatan, dan ulasan panitia. | P1 (High) |
| **FR-05** | Public - Form Konsultasi | Formulir prospek yang merekam nama, sekolah, peran, WA, estimasi siswa, dan kebutuhan paket. | P0 (Must Have) |
| **FR-06** | Admin - CRUD Portofolio | Menambah, mengedit, dan menghapus item portofolio lengkap dengan foto cover, video URL, dan toggle AR. | P0 (Must Have) |
| **FR-07** | Admin - Leads Management | Melihat daftar konsultasi masuk, memperbarui status prospek, dan tombol aksi balas WhatsApp otomatis. | P0 (Must Have) |
| **FR-08** | Admin - Site Settings | Mengatur identitas global situs, nomor WhatsApp konsultasi, tautan media sosial (Instagram, TikTok, Threads), alamat workshop, dan konfigurasi metadata global SEO. Teks hero dan visual beranda didelegasikan terpusat ke CMS Beranda (/admin/homepage) guna mencegah inkonsistensi ghost fields. | P0 (Must Have) |
| **FR-09** | Database Integration | Skrip SQL terotomasi untuk Supabase PostgreSQL dengan proteksi Row Level Security (RLS). | P0 (Must Have) |
| **FR-10** | Admin Authentication | Login email dan password, proteksi route, pemeliharaan sesi, redirect tujuan, dan logout. | P0 (Must Have) |
| **FR-11** | Admin - CRUD Artikel | Membuat, mengedit, menerbitkan, menarik ke draft, dan menghapus artikel. | P0 (Must Have) |
| **FR-12** | Dynamic SEO | Admin dapat mengatur metadata global serta metadata per artikel, portofolio, dan layanan. Konten utama halaman publik (beranda, layanan, portofolio, about, artikel) dirender di server sehingga HTML awal berisi H1 asli, teks utama, dan link `<a href>` ke setiap detail; slug tidak dikenal menghasilkan 404. Halaman publik di-cache dan direvalidasi tiap 300 detik, serta segera setelah admin menyimpan konten. | P0 (Must Have) |
| **FR-13** | Public - Artikel | Menampilkan daftar artikel terbit dan halaman detail berdasarkan slug. | P0 (Must Have) |
| **FR-14** | Admin - Media Uploader | Mengunggah gambar maksimal 3 MB per file sebagai alternatif berdampingan dengan input URL untuk field gambar CMS publik. Buku tahunan privat memakai upload PDF khusus pada FR-20, bukan uploader gambar publik. | P0 (Must Have) |
| **FR-15** | Admin - Homepage CMS | Mengelola teks headline, subheadline, CTA, gambar hero/AR, urutan, dan visibilitas section beranda secara dinamis. Mengelola daftar mitra terkurasi (nama, keterangan, logo, situs opsional, tambah/hapus/urut) yang tampil konsisten di homepage dan `/about`; daftar kosong tidak diisi dari sekolah demo atau Branding. Penyimpanan melalui API admin terautentikasi mempertahankan katalog kategori portofolio. | P0 (Must Have) |
| **FR-16** | Metadata Output | Route publik menghasilkan title (≤ 60 karakter), description (≤ 160 karakter), canonical, robots, Open Graph, dan Twitter Card dari data tersimpan; teks CMS yang lebih panjang dipendekkan di batas kata. Halaman tanpa gambar memakai OG default 1200×630 (`/og/satukelas-default.png`). JSON-LD: `LocalBusiness` (data settings, field kosong dihilangkan), `Service`, `CreativeWork`, `Article`, dan `BreadcrumbList` di halaman detail. | P0 (Must Have) |
| **FR-17** | Member - Private Digital Yearbook | Katalog dan reader PDF privat untuk member aktif, hanya buku terbit dari sekolah yang sama dan di-assign secara eksplisit. Pengguna anonim wajib login; akses buku atau berkas tanpa izin ditolak dengan 404 seragam. | P0 (Must Have) |
| **FR-18** | Admin - CRUD Akun Member | Membuat, menampilkan daftar, memperbarui, dan menghapus akun member. Admin menentukan sekolah, email, nama, peran, dan status aktif. Penghapusan akun mencabut seluruh assignment dan menolak login berikutnya secara instan. | P0 (Must Have) |
| **FR-19** | Admin - Assignment Buku per Member | Admin menentukan secara eksplisit daftar buku tahunan digital yang dapat diakses oleh setiap akun member (many-to-many). Member hanya dapat melihat dan membaca buku yang di-assign kepadanya; buku lain — meskipun satu sekolah — tidak tertampil dan ditolak secara seragam saat akses langsung. | P0 (Must Have) |
| **FR-20** | Admin - Buku Tahunan PDF-only | Admin memilih sekolah dan mengunggah satu PDF tervalidasi (maksimal 50 MiB, 1.000 halaman); metadata otomatis, tanpa editor metadata/halaman. Buku baru langsung terbit tetapi tidak otomatis di-assign. Mendukung preview, ganti PDF pada buku yang sama, toggle terbit/draft, dan hapus dengan pencabutan assignment terkait. | P0 (Must Have) |
| **FR-21** | Admin - Manajemen Fasilitas & Paket Layanan | Mengelola paket layanan secara fleksibel (Create, Read, Update, Delete) di `/admin/services`, termasuk editor dinamis daftar fasilitas (`features[]`), pengaturan badge promosi, gambar representasi, dan metadata SEO (tanpa pelampiran harga publik, mengedepankan konsultasi spesifikasi khusus per sekolah). | P1 (High) |
| **FR-22** | Admin - Multi-Image Gallery & Ulasan Portofolio | Mengelola kumpulan foto dokumentasi proyek (`gallery_images[]`) serta ulasan/kesan panitia sekolah (`client_feedback`) di `/admin/portfolio` dengan dukungan upload file langsung, penambahan via URL, pratinjau thumbnail, penataan urutan gambar, dan penghapusan item foto galeri. | P1 (High) |
| **FR-23** | Public - Video Embed Player Portofolio | Menyediakan pemutar video tersemat responsif (YouTube, Vimeo, atau direct video) pada rute `/portfolio/[slug]` saat `video_url` tersedia, berdampingan dengan carousel galeri foto. | P1 (High) |
| **FR-24** | Public - Showcase Interaktif Skala & Konsep Kreatif Beranda | Menampilkan seksi informatif dan penjelajah interaktif `#home-concept-explorer` pada beranda (`/`) yang menyajikan metrik skala produksi serta 22 katalog konsep pemotretan terkurasi (Canva Slide 3), lengkap dengan filtering kategori dinamis, galeri foto carousel + preview, palet warna hex moodboard, panduan wardrobe siswa/guru, rekomendasi properti & lokasi, dan tombol deeplink konsultasi WhatsApp. | P1 (High) |
| **FR-25** | Dynamic SEO - Sitemap & Robots | Penyediaan rute otomatis Next.js App Router `robots.ts` dan `sitemap.ts` yang memetakan URL publik dinamis serta memproteksi rute privat (/admin/*, /yearbooks/*, /api/*) dari perayap mesin pencari. `lastModified` diambil dari `updated_at`/`published_at`/`created_at` konten dan dihilangkan bila tidak ada; domain fallback `https://yearbooksurabaya.com`. | P2 (Medium) |
| **FR-26** | Member - Enhanced Flipbook Reader Controls | Kontrol pembaca buku tahunan digital dengan mode layar penuh native (Fullscreen API) dan pembesaran detail foto angkatan (Zooming) untuk kenyamanan baca imersif di desktop dan mobile. | P2 (Medium) |
| **FR-27** | Public - Dynamic Testimonial Rating Aggregation | Agregasi dinamis nilai rating rata-rata dan total ulasan di beranda dari data testimoni terverifikasi yang tersimpan di database/store lokal. | P2 (Medium) |
| **FR-28** | Admin - CRUD Sekolah Dinamis | Kelola sekolah di `/admin/yearbooks` dengan nama/kota wajib, tahun berdiri/alamat opsional, tambah/edit, dan hapus berkonfirmasi yang ditolak bila ada buku/member terkait. Pilihan sekolah di upload PDF dan `/admin/members` memakai data tersimpan yang sama, dengan loading/empty/error eksplisit, seed lokal hanya saat inisialisasi, dan cloud fail-closed. | P0 (Must Have) |
| **FR-29** | Admin - CRUD Katalog Konsep & Kategori | Pengelolaan mandiri katalog konsep (`/admin/concepts`) dan kategori dinamis (`/admin/concepts` modal kelola kategori). Mendukung penambahan, pengeditan, penghapusan item tema konsep pemotretan, penataan urutan galeri foto, pemilihan palet warna HEX, panduan wardrobe, dan sinkronisasi real-time ke Supabase cloud (`homepage_content.content.concepts`). | P0 (Must Have) |
| **FR-30** | Public - API Konten CMS | GET tanpa login `/api/services`, `/api/testimonials`, dan kontrak existing `/api/concepts` (opsi `?include=categories`), dari sumber CMS existing tanpa tabel baru. Hanya field publik tanpa harga/field internal; `no-store`, daftar kosong tetap kosong, error cloud `503` tanpa fallback lokal. Inisialisasi seed konsep existing tetap kompatibel. Kontrak, contoh, dan batasan demo: [PUBLIC_CONTENT_API.md](PUBLIC_CONTENT_API.md). Tidak mencakup Marketing CRM atau buku tahunan privat. | P1 (High) |
| **FR-31** | Public - WebAR Interactive Demo | Halaman mandiri `/ar-demo` menyajikan WebAR live camera scanner dan 3D interactive simulator Three.js + MindAR tanpa instalasi aplikasi native untuk mendemonstrasikan foto buku tahunan yang hidup memutar video kenangan saat dipindai. Menghubungkan CTA Beranda ("Coba Demo WebAR Sekarang"), mematuhi kebijakan autoplay audio iOS Safari, disposal WebGL context secara ketat, dan style Contra Satukelas. Spesifikasi lengkap: [AR_DEMO_SPECIFICATION.md](AR_DEMO_SPECIFICATION.md). | P1 (High) |
| **FR-32** | Public - Homepage Information Marquee & Browser Identity | Strip informasi kuning di bawah hero bergerak horizontal otomatis dengan loop `28s` yang mulus, berhenti saat hover/focus, tidak dibaca ganda oleh screen reader, dan menjadi statis pada `prefers-reduced-motion`. Metadata icon, shortcut icon, Apple touch icon, App Router icon, fallback ICO, fallback lokal, dan field `settings.favicon_url` Supabase memakai logo resmi `/brand/satukelas-logo.png`. | P1 (High) |

### 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah

- **Akses Eksklusif Member:** Buku digital tidak dapat diakses publik atau pengguna anonim. Navigasi ke `/yearbooks` dan `/yearbooks/[slug]` wajib memvalidasi sesi member terdaftar (`satukelas_member_session`). Pengguna yang belum login otomatis diarahkan ke halaman login member (`/yearbooks/login`).
- **Isolasi Berbasis Sekolah:** Setiap akun member dan entitas buku tahunan terikat pada `school_id`. Katalog `/yearbooks` hanya menyajikan buku milik sekolah yang sama dengan member aktif.
- **Assignment Eksplisit per Member:** Selain isolasi sekolah, setiap member memiliki daftar buku tahunan yang di-assign secara eksplisit oleh admin (many-to-many melalui tabel `member_yearbook_assignments`). Katalog `/yearbooks` hanya menampilkan buku yang terdaftar dalam daftar assignment member aktif. Buku lain dalam sekolah yang sama tetapi tidak di-assign tidak akan muncul di katalog maupun dapat diakses di reader.
- **Pencegahan Kebocoran Eksistensi (Uniform Denial):** Jika member mencoba mengakses URL slug buku yang tidak di-assign kepadanya, buku milik sekolah lain, atau slug tidak dikenal, server merespons secara seragam dengan status 404 (Not Found) tanpa membocorkan apakah buku tersebut ada atau milik siapa.
- **Enforcement Server & Database:** Otorisasi assignment diperiksa di tingkat server-side loader/action dan didukung oleh Row Level Security (RLS) serta tabel junction `member_yearbook_assignments` di Supabase, bukan sekadar penyaringan di lapisan tampilan UI client-side.
- **Revokasi Akses Real-Time:** Jika admin menarik publikasi buku (`is_published = false`), menghapus assignment member, atau menghapus buku dari sistem, akses member langsung terblokir pada request berikutnya tanpa menunggu sesi kedaluwarsa.
- **Manajemen Akun Tertutup:** Tidak ada pendaftaran mandiri (self-signup) oleh siswa umum di website; akun member dipersiapkan oleh admin secara terkelola sesuai data angkatan/sekolah.
- **Penghapusan Akun & Pencabutan Akses:** Ketika admin menghapus akun member, seluruh assignment buku dihapus bersamaan (cascade) dan sesi aktif menjadi tidak valid sehingga akses berhenti segera.
- **Alur Admin PDF-only:** `/admin/yearbooks` hanya meminta sekolah dan satu file PDF. Tidak ada input judul, angkatan, tahun, edisi, slug, deskripsi, warna, cover, atau editor halaman. Pembuatan dan penggantian memakai `POST /api/admin/yearbooks/pdf` dengan multipart `{schoolId, file, yearbookId?}`, khusus admin terdaftar/terotorisasi. Daftar buku menyediakan preview, ganti PDF, toggle terbit/draft, dan hapus.
- **Validasi PDF Server-side:** Maksimal 50 MiB dan 1.000 halaman; server memeriksa signature PDF serta parsing `pdf-lib` untuk menghitung halaman sebenarnya. File non-PDF, terenkripsi, korup/tidak dapat diparse, kosong, melebihi ukuran atau jumlah halaman ditolak; ekstensi/MIME saja bukan bukti validitas.
- **Metadata Otomatis:** Judul berasal dari nama file; tahun diambil dari tahun valid 2000–2100 pada nama file atau tahun berjalan bila tidak ada. Identitas sekolah harus berasal dari data sekolah kanonis, bukan nama bebas dari client. ID/slug dibuat otomatis dan `pageCount` mengikuti hasil parsing. Buku baru langsung `is_published = true`, tetapi tidak memberi hak akses kepada member mana pun sampai assignment eksplisit dilakukan di `/admin/members`.
- **Penggantian PDF:** `yearbookId` menargetkan buku yang sudah ada di sekolah yang sama. ID, slug, assignment, dan status terbit/draft dipertahankan; descriptor PDF dan metadata otomatis diperbarui dari file pengganti. Penggantian tidak memindahkan sekolah atau membuat assignment baru.
- **Penyimpanan Privat:** Descriptor opsional `pdf: {url, filename, originalName, pageCount, size}` tersimpan pada record buku (`pdf` JSONB di Supabase). Mode lokal menyimpan berkas di `<SATUKELAS_LOCAL_DATA_DIR atau .satukelas-data>/private-yearbooks/{bookId}/`, bukan `public/uploads`. Mode cloud memakai bucket private `satukelas-yearbooks-private`, tanpa akses Storage langsung bagi anon/authenticated; tidak ada URL PDF eksternal, publik, atau signed URL.
- **Proxy PDF & Revokasi:** `GET /api/yearbooks/[id]/pdf/[filename]` memeriksa descriptor/nama file yang persis cocok serta otorisasi pada setiap request: admin terotorisasi dapat preview termasuk draft; member wajib aktif, satu sekolah, memiliki assignment eksplisit (`assignedYearbookIds`), dan bukunya terbit. Penolakan termasuk file lama setelah penggantian menggunakan 404 seragam; respons memakai `Cache-Control: private, no-store` dan `Vary: Cookie`. Penarikan publikasi, pencabutan assignment, penonaktifan/penghapusan member, dan penghapusan buku berlaku pada request berikutnya.
- **Reader PDF Cover-to-Cover:** PDF.js merender halaman ke canvas secara lazy melalui `FlipbookAdapter`, dengan worker di-host sendiri. Desktop menampilkan spread dua halaman, mobile satu halaman, halaman awal/akhir tunggal. Tombol previous/next, keyboard (`ArrowLeft`/`ArrowRight`, `Home`, `End`), dropdown nomor halaman, fullscreen dan zoom tetap tersedia; tidak perlu konversi PDF menjadi gambar melalui worker server.
- **Kompatibilitas Data Lama:** `pages[]` dan aset privat lama tetap didukung untuk pembacaan buku legacy tanpa descriptor `pdf`; editor halaman/gambar lama tidak ditawarkan lagi pada UI admin.
- **Assignment Tanpa Asumsi:** Pilihan hanya dari data buku aktual sekolah terpilih; tidak ada fallback demo atau auto-assignment, termasuk setelah upload PDF. Member baru dan pergantian sekolah dimulai tanpa assignment; kegagalan memuat pilihan memblokir penyimpanan agar hak akses lama tidak terhapus diam-diam.
- **Batas Operasional:** PDF di atas 50 MiB/1.000 halaman dan pipeline master ~1 GB berada di luar alur upload ini. Uji lokal tanpa Supabase memakai override environment pada proses, bukan perubahan file `.env`, hosting, atau eksekusi migrasi cloud; perubahan skema/migrasi dikelola terpisah dari dokumentasi.

### 5.2 Spesifikasi CRUD Sekolah Dinamis Admin

- **Lokasi & Otorisasi:** Kelola sekolah mitra pada bagian tersendiri di `/admin/yearbooks`, hanya untuk admin terotorisasi. Daftar, form, dan aksi tambah/edit/hapus menggunakan data server tersimpan; bukan registrasi sekolah publik.
- **Data Form:** Nama sekolah (`name`) dan kota (`city`) wajib setelah trim; kosong/whitespace ditolak oleh client dan server tanpa default kota diam-diam. Tahun berdiri (`established_year`, bilangan bulat valid bila diisi) dan alamat (`address`) opsional, dapat dikosongkan kembali saat edit. ID dan slug unik dikelola sistem; ID sekolah tetap saat edit agar relasi buku/member tidak berubah.
- **Tambah & Edit:** Form terpisah dari upload buku, memuat nilai tersimpan saat edit. Cegah submit ganda; nyatakan berhasil hanya setelah persistensi sukses, lalu muat ulang daftar dan pilihan sekolah. Kegagalan mempertahankan input serta menampilkan pesan yang dapat ditindaklanjuti.
- **Hapus dengan Konfirmasi:** Dialog menyebut nama sekolah dan konsekuensi permanen, dengan aksi Batal dan Hapus sekolah. Server memeriksa ulang keberadaan sekolah serta seluruh buku/member terkait, termasuk buku draft dan member nonaktif. Bila satu saja masih terkait, tolak hapus dengan alasan yang jelas tanpa menghapus buku, member, assignment, atau sekolah; tidak ada cascade dari penghapusan sekolah. Kegagalan memeriksa relasi juga menolak penghapusan.
- **Pilihan Sekolah Kanonis:** Dropdown/filter pada `/admin/yearbooks` dan `/admin/members` berasal dari sumber sekolah yang sama. Penambahan/edit/penghapusan tercermin setelah refresh/reload, tanpa daftar hardcoded atau fallback demo. ID yang sudah dihapus/tidak dikenal ditolak server saat upload PDF atau simpan member; jangan otomatis memilih sekolah pengganti atau mengubah assignment.
- **Loading, Empty & Error:** Tampilkan status saat memuat daftar maupun menyimpan/menghapus. Daftar kosong yang berhasil dimuat bukan error: arahkan admin menambah sekolah di `/admin/yearbooks`, dan nonaktifkan upload PDF/pembuatan member sampai ada sekolah valid. Gagal memuat sekolah menampilkan error dan Coba lagi; blokir operasi yang memerlukan sekolah valid dan jangan menampilkan seed sebagai data sukses atau menghapus pilihan/assignment tersimpan diam-diam.
- **Persistensi & Seed Lokal:** Simpan pada `<SATUKELAS_LOCAL_DATA_DIR atau .satukelas-data>/schools.json`. Default/demo hanya untuk inisialisasi lokal ketika store belum pernah dibuat, bukan setiap daftar kosong. Store tersimpan `[]` adalah kondisi valid; sekolah yang dihapus tidak boleh muncul kembali setelah lookup ID, refresh, atau restart. Store rusak/gagal dibaca tidak diperlakukan sebagai inisialisasi baru.
- **Cloud Fail-Closed:** Mode cloud membaca/menulis hanya tabel Supabase `schools`. Hasil cloud `[]` tetap kosong tanpa seed; konfigurasi cloud parsial, kredensial/client tidak tersedia, atau kegagalan baca/mutasi/pemeriksaan relasi harus menghasilkan error, bukan fallback ke JSON lokal/default, sukses semu, atau penggabungan dua sumber. Mode lokal hanya dipakai bila cloud memang tidak dikonfigurasi.
- **Upload Tetap PDF-only:** CRUD sekolah tidak menambah input metadata buku. Setelah ada sekolah, alur tetap pilih sekolah lalu satu PDF sesuai 5.1; tahun berdiri sekolah bukan tahun/angkatan buku, dan membuat sekolah/upload PDF tidak membuat assignment otomatis.

---

### 5.6 Kategori Katalog Konsep Dinamis

- Admin mengelola kategori di `/admin/concepts` melalui **Kelola kategori**: tambah, lihat daftar beserta jumlah konsep, edit nama/deskripsi, dan hapus dengan konfirmasi.
- ID kategori unik dan tetap setelah dibuat; 1–80 karakter huruf kecil, angka, `_`, atau `-`, tidak boleh `all`. Nama wajib maksimal 80 karakter; deskripsi opsional maksimal 500 karakter.
- Kategori bawaan `editorial`, `outdoor`, `retro`, `creative` dapat diedit tetapi tidak dihapus. Kategori kustom yang masih digunakan konsep tidak dapat dihapus; pindahkan konsep dahulu. Server memeriksa ulang relasi dan otorisasi setiap mutasi.
- Dropdown tambah/edit konsep, filter admin, label kartu, dan filter beranda memakai kategori tersimpan. Pengubahan nama memperbarui label konsep terkait dalam satu penulisan dokumen; kategori konsep yang tidak terdaftar ditolak saat simpan.
- Penyimpanan lokal hanya untuk localhost; mode cloud memakai Supabase tanpa fallback tulis lokal saat gagal. Konfigurasi hosting tidak diubah oleh fitur ini. Error mempertahankan input dan tidak menampilkan sukses semu.

### 5.7 Spesifikasi WebAR Interactive Demo (FR-31)

- **Akses Publik & Routing:** Dapat diakses publik di rute `/ar-demo` dan terhubung langsung dari tombol CTA Section Augmented Reality pada Beranda (`/`).
- **Arsitektur Dual-Mode (Kamera Asli vs Simulator 3D):**
  - **Live Camera Scanner Mode:** Memanfaatkan WebRTC `getUserMedia`, MindAR Three.js (`mindar-image-three`), dan WASM feature detector untuk mendeteksi marker fisik `/ar/card.mind` dan merender overlay video `/ar/sample-video.mp4` di atas foto cetak.
  - **3D Interactive Simulator Mode:** Simulasi 3D buku tahunan interaktif Three.js di peramban tanpa memerlukan izin kamera perangkat fisik (cocok untuk desktop, perangkat tanpa kamera, atau testing cepat). Dilengkapi interaksi mouse/touch orbit dan tombol uji pemicu scan.
- **Pemenuhan Kebijakan iOS Safari Audio Autoplay:** Video target dimuat dengan atribut `playsinline`, `loop`, dan diawali kondisi `muted`. Sediakan tombol interaktif "Tap to Unmute" saat target marker terdeteksi untuk membuka kunci Web Audio context secara legal tanpa terblokir sistem operasi.
- **Pembersihan Lifecycle & Memory Safety:** Saat komponen unmount atau saat berganti mode, hentikan seluruh track media stream kamera (`track.stop()`), batalkan `requestAnimationFrame`, lepaskan Three.js geometry/material/texture (`dispose()`), dan bersihkan canvas WebGL untuk mencegah memory leak dan freeze GPU.
- **Isolasi Bundle & SSR Safety:** Modul AR dimuat secara dinamis via `next/dynamic` dengan `{ ssr: false }`. Vendor bundle MindAR diisolasi di `src/lib/mindar/` dan terbebas dari dependensi statis Node.js (`fs`, `node-fetch`) agar kompatibel dengan Turbopack compiler.
- **Isolasi Viewport & Scoped UI Scanner:** Mematikan elemen overlay bawaan MindAR (`uiLoading: 'no'`, `uiScanning: 'no'`, `uiError: 'no'`) yang menempel di `document.body`, dan memusatkan rendering video camera/canvas serta reticle pemindaian ke dalam container responsif berbasis CSS Module (`ArScannerView.module.css`) dengan container queries agar tidak terpotong atau overlap pada orientasi portrait maupun landscape.
- **Desain & Kontras:** Mengikuti bahasa visual Contra Satukelas dengan border tebal 2px solid hitam, aksen pink `#FD5392`, biru indigo `#4150B1`, dan bayangan brutalist tegas `shadow-[4px_4px_0px_0px_#000000]`. Panduan marker disediakan dalam modal dialog (`TargetPreviewModal`) yang memungkinkan pengguna melihat, mengunduh file PNG marker, atau membukanya di tab baru.

## 6. Kebutuhan Non-Fungsional (Non-Functional Requirements)

- **Performance:** Skor Google Lighthouse > 90 untuk performa dan SEO.
- **Responsiveness:** Tampilan responsif sempurna pada Smartphone (360px+), Tablet (768px+), dan Desktop (1024px-1920px).
- **Security:** RLS (Row Level Security) aktif di Supabase sehingga data leads hanya dapat diakses oleh admin terotorisasi, sementara publik hanya memiliki izin baca pada portofolio dan layanan.
- **Accessibility:** Kontras warna teks memenuhi standar WCAG AA pada tema terang Contra/Neo-Brutalist (surface putih `#FFFFFF`, teks hitam `#000000`) dan pada blok warna/section gelap yang disetujui di [UI_UX_REQUIREMENTS.md](UI_UX_REQUIREMENTS.md).
- **Deployment:** Container Docker `standalone` di Dokploy (Docker Swarm + Traefik) dari branch `main`, dengan Node.js 24 dan Next.js `16.4.6`. Lihat [DOKPLOY_DEPLOYMENT.md](DOKPLOY_DEPLOYMENT.md).
- **Keandalan data:** Mode cloud bersifat fail-closed: kegagalan Supabase menghasilkan error, bukan fallback diam-diam ke data lokal atau sukses semu. Temuan yang belum memenuhi prinsip ini dicatat di [AUDIT_2026-11-16.md](AUDIT_2026-11-16.md).

## 7. Status Implementasi (per 2026-11-18, Sprint 1 di-merge ke `dev`)

- Seluruh rute dan modul FR-01 s/d FR-32 tersedia di kode. Typecheck, lint (0 error), unit test, dan build produksi lulus; CI GitHub Actions menjalankan keempatnya di setiap push/PR ke `dev`, `dev-staging`, `main`.
- Celah yang masih terbuka (detail dan prioritas di [AUDIT_2026-11-16.md](AUDIT_2026-11-16.md)):
  - **Konten CMS produksi (audit S1):** placeholder WhatsApp/alamat dan proyek uji "Tes" harus diperbaiki admin di CMS.
- Perbaikan Sprint 2 SEO (branch `claude/focused-margulis-26558d`, belum di-merge):
  - **FR-12:** beranda, `/services`, `/services/[slug]`, `/portfolio`, `/portfolio/[slug]`, dan `/about` mengambil data di server component (`src/lib/server-content.ts`, klien Supabase anon tanpa cookie) lalu mengirimnya sebagai props ke client component kecil (filter, tab, explorer). State loading client dihapus; slug tidak dikenal → `notFound()`.
  - **Caching:** `force-dynamic` dihapus dari root layout; root layout `revalidate = 300`. Detail layanan/portofolio/artikel di-prerender lewat `generateStaticParams` (ISR). Admin, yearbooks, dan API privat tetap `force-dynamic`. Simpan dari CMS memicu `revalidatePath('/', 'layout')`: lewat route `/api/admin/content`, `/api/admin/catalog`, `/api/admin/testimonials`, dan `POST /api/admin/revalidate` (khusus admin) untuk penyimpanan Supabase langsung dari browser.
  - **FR-16:** batas title/description, OG default 1200×630, JSON-LD `Service`/`CreativeWork`/`Article`/`BreadcrumbList`; `LocalBusiness` tanpa alamat, koordinat, dan `priceRange` hardcoded.
  - **FR-21/FR-30:** harga tidak pernah dikirim ke publik: JSON-LD `Service` tanpa `offers`, dan `starting_price` dibuang dari data layanan sebelum dikirim ke client component.
  - **Keandalan data (mode cloud):** `src/lib/server-content.ts` fail-closed. Error/klien null → throw (revalidasi ISR gagal mempertahankan halaman valid terakhir; build gagal terlihat), tabel kosong → `[]`, slug tidak ada → 404; hanya baris settings/homepage yang belum ada memakai default bawaan. Mode lokal tetap fallback ke data bawaan.
  - **FR-25:** sitemap tanpa `new Date()`; fallback domain `robots.ts`/`sitemap.ts` = `https://yearbooksurabaya.com`.
  - Halaman kontak tetap client component (form leads Sprint 1, honeypot `website`, `POST /api/leads`), hanya metadata-nya yang diperbarui.
- Perbaikan Sprint 1 (Backend Leads):
  - **FR-05/FR-07:** form konsultasi dikirim ke `POST /api/leads` (validasi server, honeypot `website`, rate limit 5 kiriman/10 menit per IP, ID UUID dan `created_at` dibuat server). Mode cloud menyimpan lewat service client Supabase dan memeriksa `error`; gagal → HTTP 500 dan form menampilkan pesan "Formulir belum terkirim". Mode lokal menyimpan ke `.satukelas-data/leads.json`, tidak lagi ke `localStorage` pengunjung. Inbox admin memakai `GET/PATCH/DELETE /api/admin/leads[/id]`: tabel kosong → `[]` (bukan data contoh), kegagalan cloud → state error dengan tombol coba lagi. Migrasi `20261116_leads_server_insert_only.sql` (menghapus policy insert anonim) dijalankan **setelah** kode ini live di produksi.
- Perbaikan Sprint 1 (Security Auth):
  - **FR-14:** route upload gambar admin kini memakai `getAdminIdentity()`, sehingga admin Supabase dan admin lokal sama-sama dapat mengunggah; tanpa sesi tetap 401 (audit #3).
  - **FR-10 / login member:** login admin dan member dibatasi 5 percobaan gagal per 15 menit per kombinasi IP + email (in-memory, per proses; IP dari `X-Forwarded-For` paling kanan di belakang Traefik) (audit #2, bagian login).
  - **Login member:** pesan untuk email tak terdaftar dan kata sandi salah disatukan; status akun nonaktif hanya muncul setelah kata sandi benar (audit #8).
  - **Akun demo:** data akun demo berpassword dipindah ke modul server-only dan dikirim ke form hanya di development atau bila `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true`, sehingga tidak ada di bundle JavaScript client produksi (audit #5).
