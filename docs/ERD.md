# ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
## Database Schema: Satukelas Projects

---

## Optional R2 storage contract (no database migration)

- Storage selection is independent from PostgreSQL/Supabase DB selection. Two distinct operator-provisioned buckets: public media/AR and private yearbooks.
- Public keys: `media/<uuid>.<raster>` and `ar/<uuid>.<validated-format>`; stored URLs use an optional public domain or controlled `/uploads/r2/...` proxy.
- Private keys: `<book-id>/r2-<uuid>.<jpg|png|webp|pdf>`. URLs stay `/api/yearbooks/<book-id>/assets/<filename>` or `/pdf/<filename>`. PDF JSONB descriptor remains exactly `url,filename,originalName,pageCount,size`; no new column or metadata migration. The filename marker directs R2 reads/deletes; old unmarked records retain old routing.
- Bucket capacity is not a native R2 database constraint: paginated usage guard with process-local serialization and documented multi-writer races. Existing cleanup policy is unchanged; orphaned objects are included in usage. Full specification: [R2_INTEGRATION.md](../R2_INTEGRATION.md).

## Kontrak CMS Mitra dan Konsep
- Storage: `homepage_content.content.partners`, `homepage_content.content.concepts`, dan `homepage_content.content.concept_categories`, row `default`. Localhost memakai `.satukelas-data/homepage.json`; tidak memerlukan tabel fisik baru. Seluruh 22 tema konsep pemotretan dari Canva Slide 3 telah tersinkronkan penuh ke database Supabase dan local storage.
- `partners`: array terurut `id`, `name` (wajib, maks. 160), `description` (maks. 240), `logo_url`, `website_url`. ID unik; maksimal 100 item.
- `concepts`: array terurut 22 item mencakup `id`, `title` (160), `category` (`editorial|outdoor|retro|creative`), `categoryLabel`, `tagline` (240), `description` (4000), `photos` (1–20 `{url,caption}`), `colorPalette` (1–8 `{hex,name}`), `videoUrl?`, `videoLabel?`, `wardrobeGuide` / `wardrobe` (1000), `location` / `props` (300), `badgeText` (80). Judul, tagline, deskripsi, foto, warna, wardrobe, dan lokasi wajib. ID unik; maksimal 100 item.
- `concept_categories`: array terurut 4 kategori kanonis (`editorial`, `outdoor`, `retro`, `creative`) dengan atribut `{ id, label, description?, is_default }`.
- `/api/admin/catalog/[resource]`: GET daftar; POST buat, PUT perbarui ID existing, DELETE `{id}`. Semua memerlukan `getAdminIdentity`; malformed JSON/validasi 400, missing 404, duplikat/konflik 409. Unknown fields tidak disimpan. URL hanya HTTP(S) atau aset `/images/`, `/uploads/`; warna wajib HEX.
- Public `/api/partners` dan `/api/concepts` hanya mengirim proyeksi field konten aman, `no-store`. Cloud gagal tidak boleh diam-diam menulis JSON lokal. Mutasi array mempertahankan field homepage dan katalog lain.

## Kontrak Baca API Publik Layanan dan Testimoni

- `GET /api/services` membaca tabel `services` atau `.satukelas-data/services.json`; `GET /api/testimonials` membaca tabel `testimonials` atau `.satukelas-data/testimonials.json`. Tidak membuat tabel/duplikasi sumber baru.
- Respons endpoint ini mengecualikan harga, email, catatan internal, dan timestamp database. Sukses mengembalikan array `200` dengan `no-store`. Kegagalan cloud mengembalikan `503` generik tanpa beralih ke penyimpanan lokal. Hak `SELECT` langsung pada tabel `services` mengikuti §2.1 dan §4.
- `/api/concepts` mempertahankan array existing; `?include=categories` menghasilkan `{ concepts, categories }`. Key konsep belum ada memakai seed existing; key eksplisit `[]` tetap kosong.
- Lihat [PUBLIC_CONTENT_API.md](PUBLIC_CONTENT_API.md) untuk field, urutan, contoh, inisialisasi, dan batasan testimoni demo.

## 1. Diagram Relasi Entitas (Mermaid ERD)

```mermaid
erDiagram
    SERVICES ||--o{ PORTFOLIO : "categorizes"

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
        string logo_url
        string logo_alt
        integer logo_height
        string logo_variant
        string favicon_url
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

    LOGOS {
        string id PK
        string name
        string image_url
        string type
        boolean is_active
        string alt_text
        text notes
        integer width
        integer height
        timestamp created_at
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
        integer established_year
        text address
        timestamp created_at
        timestamp updated_at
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
        jsonb pdf
        jsonb pages
        boolean is_published
        timestamp created_at
    }

    MEMBER_YEARBOOK_ASSIGNMENTS {
        uuid member_id PK_FK
        string yearbook_id PK_FK
        timestamp assigned_at
    }

    AR_TRACKERS ||--o{ AR_OBJECTS : "projects"

    AR_TRACKERS {
        string id PK
        string name
        string school_name
        string description
        int target_index
        string image_url
        string mind_file_url
        numeric aspect_ratio
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    AR_OBJECTS {
        string id PK
        string tracker_id FK
        string name
        string type
        string asset_url
        string thumbnail_url
        numeric_array scale
        numeric_array position
        numeric_array rotation
        boolean auto_rotate
        numeric rotation_speed
        boolean has_audio
        string audio_url
        boolean loop
        boolean is_active
        string description
        timestamp created_at
        timestamp updated_at
    }
```

---

## 2. Kamus Data (Data Dictionary)

### 2.1. Tabel `services` (Katalog Layanan Kreatif)
Menyimpan seluruh jenis penawaran jasa dari Satukelas Projects.

Setelah migrasi, `anon` dan `authenticated` mendapat `SELECT` hanya pada kolom berikut: `id`, `slug`, `title`, `tagline`, `description`, `icon_name`, `badge`, `image_url`, `featured`, `features`, `seo_title`, `seo_description`, `seo_keywords`, `seo_canonical_url`, `seo_image`, `seo_no_index`, dan `created_at`. Hak baca `created_at` mendukung urutan layanan dan sitemap. [Grant kolom](../src/lib/supabase/migrations/20261126_services_hide_starting_price.sql#L35).

Admin memakai `GET`, `POST`, dan `PUT` pada `/api/admin/services` serta `PATCH` dan `DELETE` pada `/api/admin/services/[id]` untuk membaca dan mengelola layanan, termasuk `starting_price`. Handler memeriksa identitas admin dengan `getAdminIdentity()` dan memakai klien service role di server untuk akses Supabase. Resource `services` sudah dikeluarkan dari `/api/admin/content/[resource]`. [Rute koleksi](../src/app/api/admin/services/route.ts#L24), [rute per ID](../src/app/api/admin/services/%5Bid%5D/route.ts#L22), [klien server](../src/lib/services-admin.ts#L19), [daftar resource](../src/app/api/admin/content/%5Bresource%5D/route.ts#L18).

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
| `starting_price` | `BIGINT` | Yes | `0` | Estimasi harga mulai (Rupiah), dikelola lewat API admin dan dikecualikan dari grant `SELECT` publik pascamigrasi. |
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
Menyimpan formulir penawaran dari `/contact`. Pengunjung dan member mengirim formulir ke `POST /api/leads`. Handler memvalidasi input, lalu di mode cloud menyimpan lead melalui klien Supabase dengan service role di server ([handler](../src/app/api/leads/route.ts#L40), [persistensi](../src/lib/leads.ts#L127)).

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key otomatis |
| `name` | `TEXT` | No | - | Nama lengkap narahubung / siswa panitia / guru |
| `school_name` | `TEXT` | No | - | Asal instansi sekolah |
| `role` | `TEXT` | Yes | NULL | Jabatan (*Ketua Panitia BTS, OSIS, Guru, Komite*). Kolom SQL menerima `NULL`, sementara [`POST /api/leads`](../src/lib/leads.ts#L63) mewajibkan isian ini. |
| `whatsapp` | `TEXT` | No | - | Nomor WhatsApp aktif untuk dihubungi |
| `email` | `TEXT` | Yes | NULL | Email opsional |
| `service_interest` | `TEXT` | Yes | NULL | Minat layanan yang dimasukkan calon klien, disimpan sebagai teks tanpa foreign key ke `services`. |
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
| `logo_url` | `TEXT` | Yes | NULL | URL file gambar logo aktif |
| `logo_alt` | `TEXT` | Yes | `'Satukelas Projects'` | Teks alternatif aksesibilitas logo |
| `logo_height` | `INTEGER` | Yes | `40` | Tinggi logo dalam pixel |
| `logo_variant` | `TEXT` | Yes | `'logo_only'` | Variasi tampilan logo (`logo_only`, `logo_with_text`) |
| `favicon_url` | `TEXT` | Yes | NULL | URL ikon browser aktif; nilai kanonis rilis homepage terbaru adalah `/brand/satukelas-logo.png` |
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

### 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand)

Menyimpan pustaka logo, simbol, dan aset branding dengan status keaktifan (`is_active`).

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary Key unik (contoh: `logo-primary-dark`) |
| `name` | `TEXT` | No | - | Nama label logo (contoh: *Logo Utama Gelap*) |
| `image_url` | `TEXT` | No | - | URL aset media logo (storage path atau remote) |
| `type` | `TEXT` | No | `'primary'` | Kategori: `'primary'`, `'secondary'`, `'monogram'`, `'favicon'` |
| `is_active` | `BOOLEAN` | No | `false` | Menandakan logo aktif pada header/footer |
| `alt_text` | `TEXT` | No | `'Satukelas Projects'` | Teks alternatif aksesibilitas |
| `notes` | `TEXT` | Yes | NULL | Catatan penggunaan internal |
| `width` | `INTEGER` | Yes | NULL | Dimensi lebar gambar asli |
| `height` | `INTEGER` | Yes | NULL | Dimensi tinggi gambar asli |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu ditambahkan |
| `updated_at` | `TIMESTAMPTZ` | No | `now()` | Waktu terakhir diperbarui |

---

### 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah

#### Tabel `schools` (Daftar Sekolah Mitra)
Sumber kanonis identitas sekolah untuk CRUD admin di `/admin/yearbooks` serta pilihan/filter sekolah pada upload PDF dan `/admin/members`. Tidak ada registrasi sekolah/member mandiri publik.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | Dikelola server | Primary Key unik; tetap saat nama/kota diubah agar relasi tidak berpindah |
| `slug` | `TEXT` | No | Dikelola server | Slug unik sekolah; bukan input wajib admin |
| `name` | `TEXT` | No | - | Nama resmi sekolah, wajib tidak kosong setelah trim |
| `city` | `TEXT` | No | - | Kota/lokasi sekolah, wajib tidak kosong setelah trim; tanpa default Surabaya diam-diam |
| `established_year` | `INTEGER` | Yes | NULL | Tahun berdiri opsional, bilangan bulat valid bila diisi; bukan tahun/angkatan buku |
| `address` | `TEXT` | Yes | NULL | Alamat sekolah opsional |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu data dibuat |
| `updated_at` | `TIMESTAMPTZ` | Yes | NULL | Waktu perubahan terakhir; dapat belum tersedia pada data legacy |

**Validasi mutasi:** Client dan server mewajibkan `name`/`city`; nilai kosong/whitespace ditolak. Tahun berdiri dan alamat dapat dikosongkan kembali saat edit (NULL/tidak ada nilai), bukan mempertahankan nilai lama diam-diam. Semua operasi memerlukan admin terotorisasi; keberhasilan dilaporkan setelah persistensi berhasil.

#### Integritas Relasi & Penghapusan Sekolah
- `members.school_id` dan `yearbooks.school_id` wajib menunjuk sekolah tersimpan yang ada; ID tak dikenal/terhapus ditolak saat simpan member atau upload PDF. Nama sekolah bebas dari client maupun konstanta seed bukan sumber identitas kanonis.
- Setelah konfirmasi admin, server memeriksa ulang seluruh referensi buku dan member, termasuk buku draft dan member nonaktif. Jika ada salah satunya, penghapusan sekolah ditolak dengan alasan yang jelas; semua record dan assignment tetap utuh. Kegagalan memeriksa dependensi juga harus menolak hapus.
- Aturan relasi sekolah adalah **RESTRICT/NO ACTION**, bukan cascade ke buku/member. Constraint/transaksi cloud harus melindungi dari referensi bersamaan; pemeriksaan UI saja tidak cukup. Cascade pada `member_yearbook_assignments` tetap berlaku hanya saat member atau buku memang dihapus melalui alurnya sendiri.
- Sekolah tanpa dependensi dapat dihapus setelah konfirmasi. Lookup berdasarkan ID yang sudah dihapus harus menghasilkan tidak ditemukan, bukan mengambil kembali entri `DEFAULT_SCHOOLS`.

#### Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed
- Mode lokal menyimpan daftar di `<SATUKELAS_LOCAL_DATA_DIR atau .satukelas-data>/schools.json`. Default hanya untuk inisialisasi store lokal yang belum pernah dibuat. File tersimpan `[]` adalah daftar kosong yang sah; jangan seed ulang/merge default pada pembacaan, lookup, refresh, atau restart sehingga sekolah terhapus muncul kembali.
- File lokal rusak atau gagal dibaca/ditulis adalah error, bukan alasan membuat seed baru. Tidak ada sumber sekolah dari browser localStorage.
- Mode cloud hanya memakai tabel Supabase `schools`, termasuk field opsional tahun berdiri/alamat. Hasil `[]` bukan error dan tidak memicu default. Konfigurasi cloud parsial, client/kredensial tidak tersedia, atau kegagalan baca/tulis/hapus/pemeriksaan relasi harus fail-closed tanpa fallback disk/seed, tanpa penggabungan sumber, dan tanpa respons sukses semu. Lokal hanya berlaku bila cloud tidak dikonfigurasi.
- Daftar di kedua layar admin diperbarui dari sumber yang sama setelah mutasi/reload. Loading/error bukan daftar kosong: operasi yang membutuhkan sekolah valid diblokir sampai pemuatan berhasil, bukan memakai pilihan demo atau menghapus assignment lama.
- Ini adalah kontrak skema/perilaku yang wajib dipenuhi; penerapan/perbaikan constraint dan migrasi cloud dilakukan terpisah, bukan klaim bahwa SQL sudah dieksekusi oleh perubahan dokumentasi ini.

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

#### Tabel `yearbooks` (Metadata Otomatis dan PDF Buku Digital)
Menyimpan publikasi buku tahunan digital yang terisolasi per sekolah. Alur admin baru hanya memilih sekolah dan mengunggah PDF; kolom metadata tetap tersedia untuk kompatibilitas data, bukan field input admin. Descriptor `pdf` adalah sumber halaman buku baru; `pages` dipertahankan untuk pembacaan buku legacy.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary Key (contoh: `yb-cakrawala-2026`) |
| `school_id` | `TEXT` | No | - | Foreign Key mengarah ke `schools(id)` |
| `slug` | `TEXT` | No | - | Slug unik dibuat otomatis; tetap sama saat PDF diganti |
| `title` | `TEXT` | No | - | Judul otomatis dari nama file PDF, bukan input admin |
| `cohort` | `TEXT` | No | - | Metadata angkatan otomatis/legacy; bukan input admin |
| `year` | `INTEGER` | No | - | Tahun 2000–2100 dari nama file PDF, atau tahun berjalan bila tidak ditemukan |
| `edition` | `TEXT` | Yes | NULL | Metadata edisi otomatis/legacy; bukan input admin |
| `description` | `TEXT` | Yes | NULL | Metadata deskripsi otomatis/legacy; bukan input admin |
| `accent` | `TEXT` | Yes | `'#FD5392'` | Kode warna aksen primer buku |
| `secondary` | `TEXT` | Yes | `'#4150B1'` | Kode warna sekunder buku |
| `paper` | `TEXT` | Yes | `'#FFF9F1'` | Warna latar lembar baca |
| `ink` | `TEXT` | Yes | `'#111111'` | Warna teks lembar baca |
| `featured` | `BOOLEAN` | Yes | `false` | Penanda sorotan di katalog sekolah |
| `tags` | `TEXT[]` | Yes | `'{}'` | Label karakteristik/fitur buku |
| `pdf` | `JSONB` | Yes | NULL | Descriptor privat `{url, filename, originalName, pageCount, size}`; opsional pada `YearbookRecord`, terisi untuk alur PDF-only |
| `pages` | `JSONB` | No | `'[]'` | Struktur halaman legacy; buku PDF tidak menyimpan hasil konversi halaman di sini |
| `is_published` | `BOOLEAN` | No | `false` | Default kolom tetap draft; handler upload PDF baru menetapkan `true`, tanpa membuat assignment |
| `created_at` | `TIMESTAMPTZ` | No | `now()` | Waktu buku dibuat |

#### Tabel `member_yearbook_assignments` (Relasi Assignment Buku per Member)
Tabel junction many-to-many yang menghubungkan akun member ke buku tahunan yang dapat diakses. Admin mengelola assignment ini melalui panel CRUD member. Menghapus member secara otomatis menghapus seluruh baris assignment terkait (ON DELETE CASCADE).

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `member_id` | `UUID` | No | - | Foreign Key mengarah ke `members(id)` ON DELETE CASCADE. Bagian dari composite PK |
| `yearbook_id` | `TEXT` | No | - | Foreign Key mengarah ke `yearbooks(id)` ON DELETE CASCADE. Bagian dari composite PK |
| `assigned_at` | `TIMESTAMPTZ` | No | `now()` | Waktu assignment dibuat oleh admin |

**Constraint:** PRIMARY KEY (`member_id`, `yearbook_id`). Satu member tidak dapat di-assign ke buku yang sama dua kali.

#### Descriptor PDF dan Kontrak Upload
- `YearbookRecord.pdf` opsional; kolom Supabase `yearbooks.pdf` berupa JSONB nullable. Isinya `url` (path proxy same-origin `/api/yearbooks/{id}/pdf/{filename}`), `filename` (nama file penyimpanan), `originalName` (nama file upload), `pageCount` (jumlah halaman hasil parsing), dan `size` (ukuran byte). `url` bukan URL eksternal, publik, atau signed URL.
- `POST /api/admin/yearbooks/pdf` menerima multipart `{schoolId, file, yearbookId?}` khusus admin terdaftar/terotorisasi. `schoolId` harus ada dalam data sekolah kanonis; identitas sekolah tidak diambil dari nama bebas client. Tidak ada input metadata, cover, atau editor halaman pada UI admin.
- Validasi server: maksimal 50 MiB dan 1.000 halaman, signature PDF, parsing `pdf-lib`, dan jumlah halaman sebenarnya. Non-PDF, PDF terenkripsi, korup/tidak dapat diparse, kosong, atau melewati batas ditolak sebelum record buku diubah.
- Buku baru mendapat ID/slug otomatis, judul dari nama file, tahun valid 2000–2100 pada nama file atau tahun berjalan, dan metadata lain secara otomatis. Handler membuat buku terbit (`is_published = true`) tetapi tidak membuat relasi `member_yearbook_assignments` atau menambah `assignedYearbookIds` member.
- Penggantian dengan `yearbookId` hanya untuk buku dari sekolah yang sama. ID, slug, relasi assignment, dan status publikasi dipertahankan; descriptor PDF serta metadata otomatis diperbarui dari file baru. File lama tidak lagi cocok dengan descriptor aktif dan tidak dapat diakses melalui proxy.

#### Penyimpanan Privat dan Proxy PDF
- Mode lokal menyimpan PDF di `<SATUKELAS_LOCAL_DATA_DIR atau .satukelas-data>/private-yearbooks/{bookId}/`, di luar `public` dan terpisah dari aset gambar legacy.
- Mode cloud memakai bucket private `satukelas-yearbooks-private`; akses Storage hanya melalui service role server. Tidak ada policy anon/authenticated yang mengizinkan akses langsung; bucket publik `satukelas-media` terpisah. Konfigurasi cloud parsial atau Storage error tidak boleh fallback ke disk.
- `GET /api/yearbooks/[id]/pdf/[filename]` memeriksa descriptor aktif dan nama file yang persis cocok pada setiap request. Admin terotorisasi dapat preview termasuk draft; member harus aktif, satu sekolah, memiliki assignment eksplisit, dan bukunya terbit.
- URL salah, descriptor tidak cocok, file lama setelah penggantian, buku tidak dikenal, dan akses tanpa izin menghasilkan 404 seragam. Respons memakai `Cache-Control: private, no-store` dan `Vary: Cookie`; browser tidak menerima URL Storage langsung.
- Penggantian/penghapusan record mencabut akses ke blob yang tidak lagi direferensikan; penghapusan fisik blob dan kebijakan retensi/cleanup adalah urusan terpisah, bukan jaminan dari cascade assignment.

#### Kompatibilitas Halaman dan Aset Legacy
- Buku lama tanpa `pdf` tetap dapat dibaca dari `pages[]`; UI admin tidak lagi menawarkan editor metadata, tema, cover, atau halaman. Kolom warna/edisi/tags lama bukan kebutuhan input pada alur PDF-only.
- `pages` legacy memuat `number` berurutan mulai 0, `kind`, `layout`, `kicker`, `title`, opsional `body`, `quote`, `items`, `accent`, dan `photos: [{src, alt, caption?}]`. Batas legacy 300 halaman/12 foto per halaman tidak berlaku pada PDF yang dibatasi 1.000 halaman. Referensi foto harus ke aset buku yang sama.
- `cover_image` dan foto legacy memakai proxy `/api/yearbooks/{id}/assets/{filename}` serta direktori lokal `private-yearbook-assets/{bookId}/`, bukan URL publik/signed URL. Dukungan baca ini tidak mengaktifkan kembali upload gambar/editor pada UI admin.

#### Semantik Revokasi Akses Instan (Real-time Revocation)
1. **Penghapusan Member:** Menghapus baris pada `members` mengeksekusi `CASCADE` ke `member_yearbook_assignments`. Sesi cookie member segera ditolak pada request berikutnya.
2. **Penarikan Publikasi (`is_published = false`):** Memblokir akses member pada katalog, reader, dan request proxy PDF berikutnya tanpa menunggu sesi berakhir; akses langsung ditolak dengan HTTP 404 seragam.
3. **Pencabutan Assignment:** Menghapus relasi pada `member_yearbook_assignments` langsung mengeluarkan buku dari katalog member dan menolak request reader/PDF berikutnya.
4. **Penghapusan Buku:** Menghapus baris pada `yearbooks` mengeksekusi `CASCADE` ke `member_yearbook_assignments`, menghapus metadata/descriptor/halaman, dan menolak akses ke blob pada request berikutnya. Cascade ini bukan jaminan penghapusan fisik blob Storage/disk.
5. **Penonaktifan Member:** `members.is_active = false` menolak akses katalog, reader, dan proxy PDF pada request berikutnya. Byte yang sudah dimuat ke browser tidak dapat ditarik kembali oleh revokasi server.

#### Prosedur Transaksi Atomik (`public.admin_save_member`)
Untuk mencegah orphaned assignment atau inkonsistensi saat admin membuat atau mengedit member, sistem menggunakan stored procedure PostgreSQL `public.admin_save_member(p_member jsonb, p_yearbook_ids text[], p_create boolean)`:
- Menjalankan validasi input, keberadaan sekolah, keunikan normalized email, serta memvalidasi bahwa seluruh yearbook yang di-assign terdaftar pada sekolah yang sama (`FOR SHARE`).
- Melakukan upsert data member dan me-replace tabel junction `member_yearbook_assignments` dalam satu transaksi tunggal.
- Diberi hak eksekusi eksklusif ke role `service_role`.

---

### Daftar mitra publik terkurasi (JSON konten Homepage)

Tidak menambah tabel atau policy RLS. `homepage_content` baris `id = 'default'` menyimpan properti `content.partners` berupa array berurutan dengan kontrak `{ id: string, name: string, description: string, logo_url: string, website_url: string }`. ID unik dan nama wajib; tiga field lain boleh kosong. Maksimal 100 mitra, nama 160 karakter, keterangan 240 karakter; URL HTTP(S), logo juga menerima path aset lokal `/uploads/` atau `/images/`. Tidak ada foreign key ke `schools` atau `logos`: kemitraan publik harus dikurasi tersendiri. Konten legacy tanpa properti ini dibaca sebagai `[]`.

Lokal menggunakan `.satukelas-data/homepage.json`. `GET /api/partners` hanya memproyeksikan lima field mitra dan memakai `Cache-Control: no-store`. `PUT /api/admin/content/homepage` memvalidasi seluruh daftar sebelum menulis, memerlukan identitas admin, mempertahankan unknown content keys dan `portfolio_categories` existing, dan tidak fallback ke disk jika cloud gagal. Katalog kategori tetap dikelola endpoint terpisah.

### 2. Kategori Katalog Konsep (JSON konten Homepage)

`homepage_content` baris `id = 'default'` menyimpan `content.concept_categories`: array `{ id, label, description?, is_default }`. Lokal memakai properti identik di `.satukelas-data/homepage.json`. Tidak perlu tabel atau migrasi SQL baru. ID unik (1–80, slug lowercase, bukan `all`), label 1–80, deskripsi opsional maksimal 500 karakter. Status bawaan ditentukan oleh empat ID kanonis, bukan flag klien.

`content.concepts[].category` merujuk ID kategori (relasi logis dalam JSON, bukan FK SQL). Label kategori diproyeksikan dari katalog terbaru; rename kategori juga memperbarui `categoryLabel` konsep terkait pada dokumen yang sama. Hapus kategori ditolak jika bawaan atau direferensikan konsep. Key konten lainnya tetap dipertahankan.

CRUD admin memakai `/api/admin/catalog/concept_categories` (GET/POST/PUT/DELETE) dengan identitas admin. Cloud memakai service-role hanya di server dan memeriksa hasil mutasi; gagal baca/tulis menjadi HTTP 503, tanpa fallback disk. Publik `/api/concepts` tetap mengembalikan array untuk kompatibilitas; `?include=categories` memberi `{ concepts, categories }`. Kedua respons `no-store`. Daftar konsep tersimpan `[]` tetap kosong; default hanya untuk properti konsep yang belum tersedia.

### 3. Katalog Konsep Pemotretan Terkurasi (JSON konten Homepage)

Menyimpan 22 tema konsep pemotretan angkatan yang diekstrak dari inspirasi kurasi tema sekolah (Canva Slide 3), tersimpan di `homepage_content.content.concepts` (Supabase Cloud PostgreSQL) dan `.satukelas-data/homepage.json` (Local Storage Runtime).

Struktur Entitas Konsep:
- `id` (string, PK logis): Kebab-case unik, contoh: `concept-enola-vintage`, `concept-the-mob-noir`, `concept-y2k-cyber-millennium`.
- `title` (string, max 160): Judul representatif tema pemotretan.
- `category` (string, FK logis): Merujuk ke salah satu ID di `concept_categories` (`editorial`, `outdoor`, `retro`, `creative`).
- `categoryLabel` (string): Label ramah pengguna (contoh: *Editorial Studio*, *Cinematic Outdoor*, *Retro & Vintage*, *Creative Pop*).
- `tagline` (string, max 240): Tagline puitis atau pengantar tema.
- `description` (text, max 4000): Narasi filosofi visual, mood, dan atmosfer foto.
- `badgeText` (string, max 80): Penanda keunggulan (*Favorit Angkatan, Warisan Budaya, Quiet Luxury, Trendi Kekinian, dsb.*).
- `colorPalette` (array objek `{ hex: string, name: string }`, 1–8 item): Palet warna moodboard dengan kode HEX terstandarisasi.
- `photos` (array objek `{ url: string, caption: string }`, 1–20 item): Koleksi foto referensi beresolusi tinggi beserta takarir deskriptif.
- `videoUrl` (string, opsional): Tautan URL video teaser referensi YouTube/Vimeo.
- `videoLabel` (string, opsional): Label tombol aksi video.
- `wardrobeGuide` / `wardrobe` (text, max 1000): Panduan busana, jenis kain, alas kaki, dan aksesoris siswa maupun pengajar.
- `location` / `props` (text, max 300): Rekomendasi lokasi foto (indoor studio, kebun, skatepark, dsb.) dan properti penunjang.

### 2.8. Tabel `testimonials` (Ulasan Klien)

Sumber: `src/lib/supabase/schema.sql`. Mode lokal: `.satukelas-data/testimonials.json`. Dikelola di `/admin/testimonials`, dibaca publik melalui `GET /api/testimonials` dan agregasi rating beranda (FR-27).

| Kolom | Tipe | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary key |
| `author` | `TEXT` | No | - | Nama pemberi ulasan |
| `role` | `TEXT` | Yes | NULL | Peran (mis. Ketua Panitia, Guru Pendamping) |
| `school` | `TEXT` | No | - | Nama sekolah |
| `avatar` | `TEXT` | Yes | NULL | URL foto/avatar |
| `rating` | `INTEGER` | Yes | `5` | Nilai 1–5 untuk agregasi rating |
| `quote` | `TEXT` | No | - | Isi ulasan |
| `year` | `INTEGER` | No | - | Tahun angkatan/proyek |
| `created_at` | `TIMESTAMPTZ` | No | `now()` UTC | Waktu dibuat |

### 2.9. Tabel `homepage_content` (Dokumen Konten Beranda)

Satu baris `id = 'default'` berisi dokumen `content JSONB` untuk teks dan visibilitas section beranda, serta key katalog `partners`, `concepts`, `concept_categories`, dan `portfolio_categories` (kontraknya di bagian atas dokumen ini dan di [RELEASE_DEPLOYMENT.md](RELEASE_DEPLOYMENT.md)). Mode lokal: `.satukelas-data/homepage.json`. Setiap mutasi wajib merge ke `content` yang ada; menyimpan form beranda tidak boleh menimpa key katalog.

| Kolom | Tipe | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | `'default'` | Primary key, satu baris |
| `content` | `JSONB` | No | - | Dokumen konten beranda dan katalog |
| `updated_at` | `TIMESTAMPTZ` | No | `now()` UTC | Waktu pembaruan terakhir |

### 2.10. Tabel `ar_trackers` (Marker Target WebAR)

Sumber: `src/lib/supabase/migrations/20261026_ar_trackers_objects_crud.sql`. Mode lokal: `.satukelas-data/ar_trackers.json`. Dikelola di `/admin/ar` (tab tracker), dibaca publik lewat `GET /api/ar-targets` (hanya `is_active = true`).

| Kolom | Tipe | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary key |
| `name` | `TEXT` | No | - | Nama marker |
| `school_name` | `TEXT` | Yes | `''` | Sekolah pemilik marker (informasi, bukan FK) |
| `description` | `TEXT` | Yes | `''` | Keterangan |
| `target_index` | `INTEGER` | No | `0` | Indeks target di file `.mind` MindAR |
| `image_url` | `TEXT` | No | - | Gambar marker cetak (preview/unduh) |
| `mind_file_url` | `TEXT` | No | - | File fitur MindAR `.mind` |
| `aspect_ratio` | `NUMERIC` | No | `1.6` | Rasio marker untuk plane overlay |
| `is_active` | `BOOLEAN` | No | `true` | Hanya marker aktif yang dipindai publik |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | No | `now()` UTC | Audit waktu |

### 2.11. Tabel `ar_objects` (Objek Proyeksi AR)

Mode lokal: `.satukelas-data/ar_objects.json`. Menghapus tracker menghapus seluruh objeknya (`ON DELETE CASCADE`).

| Kolom | Tipe | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | No | - | Primary key |
| `tracker_id` | `TEXT` | No | - | FK ke `ar_trackers.id`, cascade delete |
| `name` | `TEXT` | No | - | Nama objek |
| `type` | `TEXT` | No | `'video'` | `video`, `3d_model`, atau `interactive_mesh` (CHECK) |
| `asset_url` | `TEXT` | No | - | URL video/model/mesh preset |
| `thumbnail_url` | `TEXT` | Yes | `''` | Thumbnail admin |
| `scale`, `position`, `rotation` | `NUMERIC[]` | Yes | `{1,1,1}`, `{0,0,0.05}`, `{0,0,0}` | Transformasi XYZ (rotasi dalam derajat) |
| `auto_rotate` | `BOOLEAN` | Yes | `false` | Rotasi otomatis |
| `rotation_speed` | `NUMERIC` | Yes | `1.0` | Kecepatan rotasi |
| `has_audio` | `BOOLEAN` | Yes | `true` | Objek memiliki audio (unmute via tap, kebijakan iOS) |
| `audio_url` | `TEXT` | Yes | `''` | Audio terpisah opsional |
| `loop` | `BOOLEAN` | Yes | `true` | Putar ulang media |
| `is_active` | `BOOLEAN` | No | `true` | Hanya objek aktif yang dikirim ke `/api/ar-targets` |
| `description` | `TEXT` | Yes | `''` | Keterangan |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | No | `now()` UTC | Audit waktu |

## 4. Matriks Keamanan Baris (Row Level Security - RLS)

Matriks ini menjelaskan akses langsung ke tabel Supabase. Untuk `leads`, matriks mengacu pada skema setelah [migrasi `20261116_leads_server_insert_only.sql`](../src/lib/supabase/migrations/20261116_leads_server_insert_only.sql). Urutan penerapan untuk `leads` ada di [panduan rilis](RELEASE_DEPLOYMENT.md#migrasi-akses-leads-setelah-deploy).

Baris `services` menggambarkan skema target setelah [migrasi `20261126_services_hide_starting_price.sql`](../src/lib/supabase/migrations/20261126_services_hide_starting_price.sql#L29). Migrasi menghapus policy `Admin All Services`, mencabut privilege tingkat tabel dari `PUBLIC`, `anon`, dan `authenticated`, lalu memberi grant kolom pada §2.1. `service_role` tetap memiliki akses penuh. Perubahan kode sudah masuk `dev` pada `2704fa7`. Kode ini belum dirilis ke `dev-staging` atau `main`, dan migrasi belum diterapkan di staging maupun produksi. Pada database yang masih memakai grant `SELECT` tingkat tabel sebelumnya, `starting_price` masih dapat terbaca meski aplikasi sudah memproyeksikan kolom publik.

| Tabel | Hak Akses Publik (Anonim) | Hak Akses Member Terdaftar | Hak Akses Admin (Authenticated) | Alasan Bisnis |
|---|---|---|---|---|
| `services` | `SELECT` kolom yang diberi grant (§2.1), tanpa `starting_price` atau hak tulis | `SELECT` kolom yang sama untuk `authenticated`, tanpa hak tulis | `SELECT` kolom publik melalui JWT `authenticated`. CRUD termasuk harga lewat API admin dengan service role di server. | Publik dapat melihat katalog. Harga dikelola oleh admin. |
| `portfolio` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Publik bebas melihat portofolio; admin mengelola publikasi. |
| `articles` | `SELECT` hanya status `published` | `SELECT` hanya status `published` | `ALL` (CRUD) | Draft tetap privat dan artikel terbit dapat dibaca publik. |
| `leads` | `DENY` | `DENY` untuk member tanpa hak admin | `ALL` (CRUD) melalui policy `Admin All Leads` untuk JWT yang memenuhi syarat | Publik mengirim formulir lewat `POST /api/leads`. Server menyimpan ke Supabase memakai service role. |
| `testimonials` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan ulasan positif kepada pengunjung. |
| `settings` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan kontak WA ke pengunjung; admin mengubah tujuan nomor. |
| `homepage_content` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan konfigurasi urutan section dan headline beranda publik. |
| `logos` | `SELECT` (Read Only) | `SELECT` (Read Only) | `ALL` (CRUD) | Menampilkan pustaka logo brand publik; admin mengunggah dan memilih logo aktif. |
| `schools` | `DENY` (Tidak ada akses) | `SELECT` hanya sekolah miliknya (`id = member.school_id`) | `ALL` (CRUD) | Anonim dilarang melihat daftar sekolah; member hanya melihat data sekolahnya sendiri. |
| `members` | `DENY` (Tidak ada akses) | `SELECT` hanya profil miliknya (`id = auth.uid()`) | `ALL` (CRUD) | Informasi anggota tertutup rapat dari anonim dan anggota sekolah lain. |
| `yearbooks` | `DENY` (Tidak ada akses) | `SELECT` jika `member.is_active = true AND is_published = true AND school_id = member.school_id AND id IN (SELECT yearbook_id FROM member_yearbook_assignments WHERE member_id = auth.uid())` | `ALL` (CRUD) | Buku digital terisolasi per sekolah dan per assignment. Izin metadata tidak memberi akses Storage langsung; proxy PDF memeriksa ulang syarat yang sama. |
| `member_yearbook_assignments` | `DENY` (Tidak ada akses) | `SELECT` hanya assignment miliknya (`member_id = auth.uid()`) | `ALL` (CRUD) | Member hanya melihat buku yang di-assign; admin mengelola seluruh assignment. |
| `ar_trackers` | `SELECT` hanya baris `is_active = true` | `SELECT` hanya baris `is_active = true` | `ALL` (CRUD) | Publik bebas memindai target aktif di WebAR (`/ar-demo`); admin mengelola marker MindAR. |
| `ar_objects` | `SELECT` hanya baris `is_active = true` | `SELECT` hanya baris `is_active = true` | `ALL` (CRUD) | Objek 3D/video aktif diproyeksikan ke scene AR publik; admin mengelola seluruh transformasi dan aset. |
