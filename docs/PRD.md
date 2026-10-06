# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## Website Company Profile & Admin CMS: Satukelas Projects

---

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

### 4.1. Dalam Cakupan (In-Scope)
- **Website Publik Multi-Halaman:**
  - Halaman Beranda (`/`) dengan Hero Section, Spotlight Fitur AR, Grid Layanan, Showcase Portofolio, Alur Kerja, Logo Sekolah, dan Testimoni.
  - Halaman Tentang Kami (`/about`) yang memuat profil Surabaya, visi, misi, dan nilai tim kreatif.
  - Halaman Layanan (`/services`) dan Rincian Layanan Dinamis (`/services/[slug]`).
  - Halaman Portofolio (`/portfolio`) dengan filter kategori, pencarian, dan Rincian Proyek (`/portfolio/[slug]`).
  - Halaman Kontak (`/contact`) berisi formulir konsultasi interaktif dan info resmi studio.
- **Panel Admin CMS (`/admin`):**
  - Login admin melalui Supabase Auth atau kredensial server untuk mode lokal.
  - Proteksi seluruh rute `/admin/*`, kecuali `/admin/login`, disertai logout dan redirect aman.
  - Ringkasan dashboard analitik sederhana.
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

### 4.2. Di Luar Cakupan (Out-of-Scope)
- Sistem e-commerce pembayaran langsung di website (transaksi buku tahunan sekolah dilakukan secara B2B melalui termin kontrak/invoicing).
- Mesin render AR 3D di browser (halaman mendemokan cara kerja dan pemindaian AR melalui integrasi WebAR/filter kamera).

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
| **FR-08** | Admin - Site Settings | Mengatur nomor WhatsApp tujuan, tautan Instagram, TikTok, Threads, alamat workshop, dan teks hero. | P0 (Must Have) |
| **FR-09** | Database Integration | Skrip SQL terotomasi untuk Supabase PostgreSQL dengan proteksi Row Level Security (RLS). | P0 (Must Have) |
| **FR-10** | Admin Authentication | Login email dan password, proteksi route, pemeliharaan sesi, redirect tujuan, dan logout. | P0 (Must Have) |
| **FR-11** | Admin - CRUD Artikel | Membuat, mengedit, menerbitkan, menarik ke draft, dan menghapus artikel. | P0 (Must Have) |
| **FR-12** | Dynamic SEO | Admin dapat mengatur metadata global serta metadata per artikel, portofolio, dan layanan. | P0 (Must Have) |
| **FR-13** | Public - Artikel | Menampilkan daftar artikel terbit dan halaman detail berdasarkan slug. | P0 (Must Have) |
| **FR-14** | Admin - Media Uploader | Mengunggah gambar maksimal 3 MB per file sebagai alternatif berdampingan dengan input URL untuk semua field gambar admin. | P0 (Must Have) |
| **FR-15** | Admin - Homepage CMS | Mengelola teks headline, subheadline, CTA, gambar hero/AR, urutan, dan visibilitas section beranda secara dinamis. | P0 (Must Have) |
| **FR-16** | Metadata Output | Route publik menghasilkan title, description, canonical, robots, Open Graph, dan Twitter Card dari data tersimpan. | P0 (Must Have) |

---

## 6. Kebutuhan Non-Fungsional (Non-Functional Requirements)

- **Performance:** Skor Google Lighthouse > 90 untuk performa dan SEO.
- **Responsiveness:** Tampilan responsif sempurna pada Smartphone (360px+), Tablet (768px+), dan Desktop (1024px-1920px).
- **Security:** RLS (Row Level Security) aktif di Supabase sehingga data leads hanya dapat diakses oleh admin terotorisasi, sementara publik hanya memiliki izin baca pada portofolio dan layanan.
- **Accessibility:** Kontras warna teks memenuhi standar WCAG AA terhadap background dark theme.
