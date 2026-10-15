# ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
## Database Schema: Satukelas Projects

---

## 1. Diagram Relasi Entitas (Mermaid ERD)

```mermaid
erDiagram
    SERVICES ||--o{ PORTFOLIO : "categorizes"
    SERVICES ||--o{ LEADS : "service_interest"

    ARTICLES {
        string id PK
        string slug UK
        string title
        text excerpt
        text content
        string cover_image
        string status
        timestamp published_at
        string seo_title
        string seo_description
        string seo_canonical_url
        string seo_image
        boolean seo_no_index
        timestamp created_at
        timestamp updated_at
    }
    
    SERVICES {
        string id PK
        string slug UK
        string title
        string tagline
        text description
        string icon_name
        string badge
        string image_url
        bigint starting_price
        boolean featured
        text[] features
        string seo_title
        string seo_description
        string seo_keywords
        string seo_canonical_url
        string seo_image
        boolean seo_no_index
        timestamp created_at
    }

    PORTFOLIO {
        string id PK
        string slug UK
        string title
        string school_name
        string category
        integer year
        text description
        string cover_image
        text[] gallery_images
        string video_url
        boolean has_ar
        boolean featured
        text client_feedback
        string seo_title
        string seo_description
        string seo_keywords
        string seo_canonical_url
        string seo_image
        boolean seo_no_index
        timestamp created_at
    }

    LEADS {
        uuid id PK
        string name
        string school_name
        string role
        string whatsapp
        string email
        string service_interest
        integer estimated_graduates
        string budget_range
        text notes
        string status
        timestamp created_at
    }

    TESTIMONIALS {
        string id PK
        string author
        string role
        string school
        string avatar
        integer rating
        text quote
        integer year
        timestamp created_at
    }

    SETTINGS {
        string id PK
        string site_name
        string tagline
        text description
        string whatsapp_number
        string whatsapp_display
        string instagram_handle
        string instagram_url
        string tiktok_handle
        string tiktok_url
        string threads_handle
        string threads_url
        string email
        string address
        string city
        string hero_headline
        text hero_subheadline
        boolean ar_feature_active
        string seo_title
        string seo_description
        string seo_keywords
        string seo_canonical_url
        string seo_image
        boolean seo_no_index
        timestamp updated_at
    }

    HOMEPAGE_CONTENT {
        string id PK
        jsonb content
        timestamp updated_at
    }

    SCHOOLS ||--o{ MEMBERS : "enrolls"
    SCHOOLS ||--o{ YEARBOOKS : "publishes"
    MEMBERS ||--o{ MEMBER_YEARBOOK_ASSIGNMENTS : "has_access"
    YEARBOOKS ||--o{ MEMBER_YEARBOOK_ASSIGNMENTS : "assigned_to"

    SCHOOLS {
        string id PK
        string slug UK
        string name
        string city
        timestamp created_at
    }

    MEMBERS {
        uuid id PK
        string school_id FK
        string email UK
        string full_name
        string password_hash
        string role
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    YEARBOOKS {
        string id PK
        string school_id FK
        string slug UK
        string title
        string cohort
        integer year
        string edition
        text description
        string accent
        string secondary
        string paper
        string ink
        boolean featured
        text_arr tags
        jsonb pages
        boolean is_published
        timestamp created_at
    }

    MEMBER_YEARBOOK_ASSIGNMENTS {
        uuid member_id PK_FK
        string yearbook_id PK_FK
        timestamp assigned_at
    }
```

---

## 2. Kamus Data (Data Dictionary)

### 2.1. Tabel `services` (Katalog Layanan Kreatif)
Menyimpan seluruh jenis penawaran jasa dari Satukelas Projects.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary Key unik (contoh: `srv-1`) |
| `slug` | `TEXT` | No | - | URL-friendly identifier unik (contoh: `buku-tahunan-sekolah-ar`) |
| `title` | `TEXT` | No | - | Nama resmi layanan |
| `tagline` | `TEXT` | Yes | NULL | Slogan singkat pemikat |
| `description` | `TEXT` | Yes | NULL | Penjelasan detail cakupan layanan |
| `icon_name` | `TEXT` | Yes | `'Sparkles'` | Nama ikon Lucide React |
| `badge` | `TEXT` | Yes | NULL | Label penanda (contoh: *Paling Populer*, *Rekomendasi*) |
| `image_url` | `TEXT` | Yes | NULL | URL cover visual representatif |
| `starting_price` | `BIGINT` | Yes | `0` | Estimasi harga mulai (Rupiah) |
| `featured` | `BOOLEAN` | Yes | `false` | Status tampil di beranda utama |
| `features` | `TEXT[]` | Yes | `'{}'` | Daftar bullet point fasilitas yang didapatkan |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu data dibuat |

---

### 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah)
Menyimpan hasil karya buku tahunan, video profil, after movie, dan wisuda.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary Key unik (contoh: `port-1`) |
| `slug` | `TEXT` | No | - | Slug unik untuk halaman detail `/portfolio/[slug]` |
| `title` | `TEXT` | No | - | Judul proyek (contoh: *Yearbook "Nostalgia Rekah"*) |
| `school_name` | `TEXT` | No | - | Nama institusi/sekolah mitra |
| `category` | `TEXT` | No | - | `'yearbook'`, `'video-profile'`, `'after-movie'`, `'wisuda'`, `'branding'` |
| `year` | `INTEGER` | No | - | Tahun produksi (contoh: 2025) |
| `description` | `TEXT` | Yes | NULL | Narasi konsep kreatif dan teknis |
| `cover_image` | `TEXT` | No | - | URL foto utama beresolusi tinggi |
| `gallery_images`| `TEXT[]` | Yes | `'{}'` | Array URL galeri foto tambahan |
| `video_url` | `TEXT` | Yes | NULL | Tautan video eksternal (YouTube / Vimeo / Cloud) |
| `has_ar` | `BOOLEAN` | Yes | `false` | Indikator apakah proyek memiliki fitur AR |
| `featured` | `BOOLEAN` | Yes | `false` | Ditampilkan pada grid unggulan beranda |
| `client_feedback`| `TEXT` | Yes | NULL | Kutipan ulasan khusus dari panitia proyek terkait |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu rilis / input portofolio |

---

### 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien)
Menyimpan formulir penawaran yang diisi oleh calon klien dari halaman publik `/contact`.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key otomatis |
| `name` | `TEXT` | No | - | Nama lengkap narahubung / siswa panitia / guru |
| `school_name` | `TEXT` | No | - | Asal instansi sekolah |
| `role` | `TEXT` | Yes | NULL | Jabatan (*Ketua Panitia BTS, OSIS, Guru, Komite*) |
| `whatsapp` | `TEXT` | No | - | Nomor WhatsApp aktif untuk dihubungi |
| `email` | `TEXT` | Yes | NULL | Email opsional |
| `service_interest`| `TEXT` | Yes | NULL | Layanan yang dipilih oleh calon klien |
| `estimated_graduates`| `INTEGER` | Yes | NULL | Perkiraan jumlah siswa / cetakan buku |
| `budget_range` | `TEXT` | Yes | NULL | Estimasi anggaran angkatan |
| `notes` | `TEXT` | Yes | NULL | Catatan, ide tema, atau pertanyaan khusus |
| `status` | `TEXT` | Yes | `'new'` | Tahapan prospek: `'new'`, `'contacted'`, `'negotiation'`, `'closed'` |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu formulir diserahkan |

---

### 2.4. Tabel `settings` (Konfigurasi Global Website)
Menyimpan data narahubung resmi dan teks presentasi dinamis. Menggunakan satu baris data (`id = 'default'`).

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
|---|---|---|---|---|
| `id` | `TEXT` | No | `'default'` | Identifier baris tunggal |
| `site_name` | `TEXT` | Yes | `'Satukelas Projects'` | Nama merek website |
| `tagline` | `TEXT` | Yes | NULL | Tagline brand |
| `whatsapp_number`| `TEXT` | Yes | `'6281234567890'` | Nomor tujuan API WhatsApp (hanya angka) |
| `whatsapp_display`| `TEXT` | Yes | `'+62 812-3456-7890'` | Nomor rapi yang ditampilkan di layar |
| `instagram_url` | `TEXT` | Yes | `'...'` | Tautan akun resmi Instagram |
| `tiktok_url` | `TEXT` | Yes | `'...'` | Tautan akun resmi TikTok |
| `threads_url` | `TEXT` | Yes | `'...'` | Tautan akun resmi Threads |
| `email` | `TEXT` | Yes | `'...'` | Alamat email resmi |
| `address` | `TEXT` | Yes | NULL | Alamat studio / workshop di Surabaya |
| `city` | `TEXT` | Yes | `'Surabaya'` | Kota domisili |
| `hero_headline` | `TEXT` | Yes | NULL | Teks judul utama pada halaman beranda |
| `hero_subheadline`| `TEXT` | Yes | NULL | Teks pengantar pada halaman beranda |
| `ar_feature_active`| `BOOLEAN`| Yes | `true` | Status penonjolan promo Yearbook AR |
| `updated_at` | `TIMESTAMPTZ`| No | `now()` | Waktu pembaruan terakhir |

---

### 2.5. Tabel `articles` (Artikel dan Insight)

Menyimpan artikel editorial dengan status publikasi dan metadata SEO individual.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary key artikel |
| `slug` | `TEXT` | No | - | Identifier unik untuk `/articles/[slug]` |
| `title` | `TEXT` | No | - | Judul artikel |
| `excerpt` | `TEXT` | Yes | NULL | Ringkasan pada daftar dan fallback deskripsi SEO |
| `content` | `TEXT` | No | - | Isi artikel berbasis paragraf |
| `cover_image` | `TEXT` | Yes | NULL | URL gambar cover |
| `status` | `TEXT` | No | `'draft'` | Nilai `draft` atau `published` |
| `published_at` | `TIMESTAMPTZ` | Yes | NULL | Waktu artikel diterbitkan |
| `seo_title` | `TEXT` | Yes | NULL | Judul metadata, fallback ke `title` |
| `seo_description` | `TEXT` | Yes | NULL | Deskripsi metadata, fallback ke `excerpt` |
| `seo_keywords` | `TEXT` | Yes | NULL | Kata kunci dipisahkan koma |
| `seo_canonical_url` | `TEXT` | Yes | NULL | Canonical URL opsional |
| `seo_image` | `TEXT` | Yes | NULL | Gambar Open Graph dan Twitter |
| `seo_no_index` | `BOOLEAN` | Yes | `false` | Mencegah pengindeksan mesin pencari |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu dibuat |
| `updated_at` | `TIMESTAMPTZ` | No | `now()` | Waktu diperbarui |

Field `seo_title`, `seo_description`, `seo_keywords`, `seo_canonical_url`, `seo_image`, dan `seo_no_index` juga tersedia pada `settings`, `services`, dan `portfolio`. Metadata global memakai `settings`, sedangkan route detail memakai record terkait.

### 2.6. Entitas Buku Tahunan Privat Berbasis Sekolah

#### Tabel `schools` (Daftar Sekolah Mitra)
Menyimpan identitas resmi sekolah yang bekerja sama dengan Satukelas Projects.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary Key (contoh: `sch-cakrawala`) |
| `slug` | `TEXT` | No | - | Slug unik sekolah (contoh: `sekolah-demo-cakrawala`) |
| `name` | `TEXT` | No | - | Nama resmi sekolah (contoh: *SMA Cakrawala Surabaya*) |
| `city` | `TEXT` | Yes | `'Surabaya'` | Kota/lokasi sekolah |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu data dibuat |

#### Tabel `members` (Akun Siswa/Anggota Terdaftar)
Menyimpan data anggota terdaftar yang memiliki izin mengakses buku tahunan digital. **Tidak ada registrasi mandiri publik**; akun dibuat dan di-assign secara eksplisit oleh admin studio.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key (berkorelasi dengan `auth.users.id` di Supabase) |
| `school_id` | `TEXT` | No | - | Foreign Key mengarah ke `schools(id)` |
| `email` | `TEXT` | No | - | Email unik anggota untuk login |
| `full_name` | `TEXT` | No | - | Nama lengkap anggota/siswa |
| `password_hash` | `TEXT` | No | - | Hash password (scrypt/PBKDF2 + salt). Tidak pernah dikirim ke client |
| `role` | `TEXT` | No | `'student'` | Peran anggota: `'student'`, `'committee'`, atau `'school_admin'` |
| `is_active` | `BOOLEAN` | No | `true` | Status aktif akun anggota |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu anggota didaftarkan |
| `updated_at` | `TIMESTAMPTZ` | No | `now()` | Waktu terakhir data diperbarui |

#### Tabel `yearbooks` (Metadata dan Halaman Buku Digital)
Menyimpan publikasi buku tahunan digital yang terisolasi per sekolah.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary Key (contoh: `yb-cakrawala-2026`) |
| `school_id` | `TEXT` | No | - | Foreign Key mengarah ke `schools(id)` |
| `slug` | `TEXT` | No | - | Slug unik buku (contoh: `ruang-bertumbuh-2026`) |
| `title` | `TEXT` | No | - | Judul buku tahunan |
| `cohort` | `TEXT` | No | - | Angkatan (contoh: *Angkatan 2026*) |
| `year` | `INTEGER` | No | - | Tahun kelulusan |
| `edition` | `TEXT` | Yes | NULL | Edisi/versi buku |
| `description` | `TEXT` | Yes | NULL | Deskripsi tema editorial buku |
| `accent` | `TEXT` | Yes | `'#FD5392'` | Kode warna aksen primer buku |
| `secondary` | `TEXT` | Yes | `'#4150B1'` | Kode warna sekunder buku |
| `paper` | `TEXT` | Yes | `'#FFF9F1'` | Warna latar lembar baca |
| `ink` | `TEXT` | Yes | `'#111111'` | Warna teks lembar baca |
| `featured` | `BOOLEAN` | Yes | `false` | Penanda sorotan di katalog sekolah |
| `tags` | `TEXT[]` | Yes | `'{}'` | Label karakteristik/fitur buku |
| `pages` | `JSONB` | No | `'[]'` | Struktur halaman (nomor, kind, layout, judul, teks, slot foto) |
| `is_published` | `BOOLEAN` | No | `false` | Status terbit buku |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu buku dibuat |

#### Tabel `member_yearbook_assignments` (Relasi Assignment Buku per Member)
Tabel junction many-to-many yang menghubungkan akun member ke buku tahunan yang dapat diakses. Admin mengelola assignment ini melalui panel CRUD member. Menghapus member secara otomatis menghapus seluruh baris assignment terkait (ON DELETE CASCADE).

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `member_id` | `UUID` | No | - | Foreign Key mengarah ke `members(id)` ON DELETE CASCADE. Bagian dari composite PK |
| `yearbook_id` | `TEXT` | No | - | Foreign Key mengarah ke `yearbooks(id)` ON DELETE CASCADE. Bagian dari composite PK |
| `assigned_at` | `TIMESTAMPTZ` | No | `now()` | Waktu assignment dibuat oleh admin |

**Constraint:** PRIMARY KEY (`member_id`, `yearbook_id`). Satu member tidak dapat di-assign ke buku yang sama dua kali.

#### Aset Privat dan Struktur Halaman
- `yearbooks.cover_image` menyimpan path opsional ke `/api/yearbooks/{id}/assets/{uuid}.{jpg|png|webp}`, bukan URL publik/signed URL.
- `pages` memuat `number` berurutan mulai 0, `kind`, `layout`, `kicker`, `title`, opsional `body`, `quote`, `items`, `accent`, dan `photos: [{src, alt, caption?}]`. Maksimal 300 halaman dan 12 foto per halaman. Semua referensi foto harus ke aset buku yang sama.
- Bucket `satukelas-yearbooks-private` bersifat private; akses Storage hanya melalui service role server. Tidak ada policy anon/authenticated yang mengizinkan bucket ini; bucket publik `satukelas-media` terpisah.
- Mode lokal menyimpan aset di `<SATUKELAS_LOCAL_DATA_DIR atau .satukelas-data>/private-yearbook-assets/{bookId}/`, di luar `public`. Konfigurasi cloud parsial atau Storage error tidak boleh fallback ke disk.
- Upload dan penyimpanan metadata merupakan dua operasi. Menghapus slot/halaman/buku mencabut akses, tetapi tidak menghapus blob lebih dahulu; orphan privat dipertahankan sampai proses retensi/cleanup terpisah disetujui. Tidak ada garbage collection otomatis pada tahap ini.

#### Semantik Revokasi Akses Instan (Real-time Revocation)
1. **Penghapusan Member:** Menghapus baris pada `members` mengeksekusi `CASCADE` ke `member_yearbook_assignments`. Sesi cookie member segera ditolak pada request berikutnya.
2. **Penarikan Publikasi (`is_published = false`):** Segera memblokir akses baca di katalog dan reader tanpa menunggu sesi berakhir. Query reader merespons dengan HTTP 404 seragam.
3. **Pencabutan Assignment:** Menghapus relasi pada `member_yearbook_assignments` langsung mengeluarkan buku terkait dari katalog dan reader milik member tersebut.
4. **Penghapusan Buku:** Menghapus baris pada `yearbooks` mengeksekusi `CASCADE` ke `member_yearbook_assignments` dan menghapus data halaman secara permanen.

#### Prosedur Transaksi Atomik (`public.admin_save_member`)
Untuk mencegah orphaned assignment atau inkonsistensi saat admin membuat atau mengedit member, sistem menggunakan stored procedure PostgreSQL `public.admin_save_member(p_member jsonb, p_yearbook_ids text[], p_create boolean)`:
- Menjalankan validasi input, keberadaan sekolah, keunikan normalized email, serta memvalidasi bahwa seluruh yearbook yang di-assign terdaftar pada sekolah yang sama (`FOR SHARE`).
- Melakukan upsert data member dan me-replace tabel junction `member_yearbook_assignments` dalam satu transaksi tunggal.
- Diberi hak eksekusi eksklusif ke role `service_role`.

---

## 3. Matriks Keamanan Baris (Row Level Security - RLS)

Supabase PostgreSQL melindungi data dengan aturan kebijakan berikut:

| Tabel | Hak Akses Publik (Anonim) | Hak Akses Member Terdaftar | Hak Akses Admin (Authenticated) | Alasan Bisnis |
|---|---|---|---|---|
| `services` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Publik bebas melihat layanan; hanya admin yang bisa merubah harga. |
| `portfolio` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Publik bebas melihat portofolio; admin mengelola publikasi. |
| `articles` | `SELECT` hanya status `published` | `SELECT` hanya status `published` | `ALL` (CRUD) | Draft tetap privat dan artikel terbit dapat dibaca publik. |
| `leads` | `INSERT` (Create Only) | `INSERT` (Create Only) | `ALL` (CRUD) | Publik bisa mengirim form penawaran; nomor WA klien tidak boleh dibaca publik. |
| `testimonials` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan ulasan positif kepada pengunjung. |
| `settings` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan kontak WA ke pengunjung; admin mengubah tujuan nomor. |
| `schools` | `DENY` (Tidak ada akses) | `SELECT` hanya sekolah miliknya (`id = member.school_id`) | `ALL` (CRUD) | Anonim dilarang melihat daftar sekolah; member hanya melihat data sekolahnya sendiri. |
| `members` | `DENY` (Tidak ada akses) | `SELECT` hanya profil miliknya (`id = auth.uid()`) | `ALL` (CRUD) | Informasi anggota tertutup rapat dari anonim dan anggota sekolah lain. |
| `yearbooks` | `DENY` (Tidak ada akses) | `SELECT` jika `is_published = true AND school_id = member.school_id AND id IN (SELECT yearbook_id FROM member_yearbook_assignments WHERE member_id = auth.uid())` | `ALL` (CRUD) | Buku digital terisolasi per sekolah dan per assignment. Member hanya dapat membaca buku yang di-assign kepadanya. |
| `member_yearbook_assignments` | `DENY` (Tidak ada akses) | `SELECT` hanya assignment miliknya (`member_id = auth.uid()`) | `ALL` (CRUD) | Member hanya melihat buku yang di-assign; admin mengelola seluruh assignment. |
