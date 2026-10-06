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

---

## 3. Matriks Keamanan Baris (Row Level Security - RLS)

Supabase PostgreSQL melindungi data dengan aturan kebijakan berikut:

| Tabel | Hak Akses Publik (Anonim) | Hak Akses Admin (Authenticated) | Alasan Bisnis |
|---|---|---|---|
| `services` | `SELECT` (Read Only) | `ALL` (CRUD) | Publik bebas melihat layanan; hanya admin yang bisa merubah harga. |
| `portfolio` | `SELECT` (Read Only) | `ALL` (CRUD) | Publik bebas melihat portofolio; admin mengelola publikasi. |
| `articles` | `SELECT` hanya status `published` | `ALL` (CRUD) | Draft tetap privat dan artikel terbit dapat dibaca publik. |
| `leads` | `INSERT` (Create Only) | `ALL` (CRUD) | Publik bisa mengirim form penawaran; nomor WA klien tidak boleh dibaca publik. |
| `testimonials` | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan ulasan positif kepada pengunjung. |
| `settings` | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan kontak WA ke pengunjung; admin mengubah tujuan nomor. |
