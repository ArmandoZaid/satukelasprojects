# API Publik Konten Satukelas Projects

API baca tanpa login untuk layanan, konsep kreatif, dan testimoni CMS company profile. Tidak melibatkan Marketing CRM, data member, assignment, atau aset buku tahunan privat. Endpoint konsep existing dipertahankan; tidak dibuat sumber katalog baru.

## 1. Ringkasan kontrak

Base URL lokal: `http://localhost:3000`. Pakai origin deployment setelah rilis; keberadaan endpoint di localhost/branch `dev` bukan bukti sudah live di produksi.

| Metode dan path | Respons sukses | Sumber CMS |
| --- | --- | --- |
| `GET /api/services` | `Service[]` | Tabel `services` atau `.satukelas-data/services.json` |
| `GET /api/concepts` | `Concept[]` (kontrak existing) | `homepage_content`, row `default`, `content.concepts`; lokal `.satukelas-data/homepage.json` |
| `GET /api/concepts?include=categories` | `{ "concepts": Concept[], "categories": Category[] }` | Konsep dan `content.concept_categories` pada row/store yang sama |
| `GET /api/testimonials` | `Testimonial[]` | Tabel `testimonials` atau `.satukelas-data/testimonials.json` |
| `GET /api/partners` | `Partner[]` (`id`, `name`, `description`, `logo_url`, `website_url`) | `homepage_content.content.partners`; lokal `.satukelas-data/homepage.json`. Gagal: `503` `{ "error": "Daftar mitra belum dapat dimuat." }` |
| `GET /api/ar-targets` | `{ "trackers": Tracker[], "targets": Tracker[], "meta": { "count", "generated_at" } }` | Tabel `ar_trackers` + `ar_objects` aktif; lokal `.satukelas-data/ar_*.json`. Kontrak lengkap di [AR_DEMO_SPECIFICATION.md](AR_DEMO_SPECIFICATION.md) §7 |

Endpoint publik lain yang bukan API konten: `GET /api/pdfjs/[...asset]` (aset worker/font PDF.js yang di-host sendiri), `GET /uploads/r2/[...key]` (proxy aset publik R2, aktif hanya bila `STORAGE_PROVIDER=r2`), serta `GET /api/yearbooks/[id]/pdf|assets/[filename]` yang **wajib** sesi admin atau member yang berhak (404 seragam bila tidak).

Satu-satunya endpoint **tulis** publik adalah `POST /api/leads` (formulir konsultasi); kontraknya di §7.

- API baca mengembalikan JSON dengan HTTP `200` saat sukses. Layanan, konsep, testimoni, dan mitra memasang `Cache-Control: no-store` pada respons sukses maupun kegagalan baca `503`.
- Untuk `GET /api/ar-targets`, [handler](../src/app/api/ar-targets/route.ts#L19) memasang `Cache-Control: no-store, max-age=0` saat sukses. Pada respons error, [helper AR](../src/lib/ar-api-response.ts#L12) memakai status dari `ArError` atau `503` untuk error lain dan tidak menetapkan `Cache-Control` secara eksplisit.
- Tidak ada pagination/search/filter server. `include=categories` hanya menambah kategori; filter dilakukan konsumen.
- Tambah/edit/hapus konten CMS tetap melalui API admin terautentikasi existing. Endpoint baca konten memakai sumber yang sama dan tidak memerlukan migrasi atau API key baru di browser.
- CORS lintas-origin tidak ditambahkan. Contoh frontend memakai same-origin.

## 2. Field publik

### Layanan

`id`, `slug`, `title`, `tagline`, `description`, `icon_name`, `features` (array string), `badge`, `image_url`, `featured` (boolean); metadata opsional `seo_title`, `seo_description`, `seo_keywords`, `seo_canonical_url`, `seo_image`, `seo_no_index`.

Field opsional dapat tidak hadir pada JSON lokal atau bernilai `null` dari database. `starting_price`, timestamp database, dan field internal tidak diekspos. CTA tetap konsultasi spesifikasi sekolah. Cloud diurutkan `created_at` naik; lokal mengikuti array tersimpan.

### Konsep dan kategori

`id`, `title`, `category`, `categoryLabel`, `tagline`, `description`, `colorPalette` (array `{hex,name}`), `photos` (array `{url,caption}`), `wardrobeGuide`, `location`, `badgeText`; `videoUrl` dan `videoLabel` opsional. Kategori: `{id,label,description?,is_default}`.

Urutan mengikuti array CMS. Label kategori tersimpan menggantikan label lama pada konsep dengan ID kategori cocok. Empat kategori awal: `editorial`, `outdoor`, `retro`, `creative`; CMS juga mendukung kategori kustom. Parser konsep existing membuang field tidak dikenal dan item tidak valid.

### Testimoni

`id`, `author`, `role`, `school`, `avatar`, `rating` (angka), `quote`, `year` (angka). Email/catatan internal tidak dikirim. Cloud diurutkan `year` turun lalu `id` naik; lokal mengikuti array tersimpan. Rating agregat bukan field endpoint; gunakan utilitas agregasi existing atau hitung di konsumen.

## 3. Contoh respons localhost

Contoh diambil dari HTTP build lokal mode JSON, **satu item per daftar**. Contoh layanan/konsep hanya memuat sebagian field agar ringkas; jumlah item bukan kontrak tetap.

**Penting:** store pengembangan berisi seed/dummy dan tautan placeholder. Nama sekolah, identitas, rating, maupun kutipan di contoh testimoni bukan pernyataan ulasan pelanggan terverifikasi/izin publikasi. API tidak menambahkan workflow verifikasi ulasan. Sebelum produksi, ganti dengan konten sah yang disetujui.

### `GET /api/services`

```json
[
  {
    "id": "srv-1",
    "slug": "yearbook-berteknologi-ar",
    "title": "Yearbook Berteknologi AR",
    "tagline": "Bukan Sekadar Foto, Ini Kenangan yang Hidup",
    "features": [
      "Fitur Augmented Reality (AR Scan Foto & Video Kenangan)",
      "Konsep & Moodboard Kustom Sesuai Karakter Angkatan (Retro, Editorial, Streetwear, dll.)",
      "Sesi Photoshoot Studio & Outdoor Terarah",
      "Hardcover Mewah, Jahit Benang Kuat, & Laminasi Doff/Glossy",
      "Desain Editorial Majalah Kreatif (Bukan Template Pasaran)",
      "Free Merchandise Box, Packaging Eksklusif & Link Flipbook Digital"
    ],
    "featured": true
  }
]
```

### `GET /api/concepts`

```json
[
  {
    "id": "concept-editorial-monochrome",
    "title": "The High-School Editorial",
    "category": "editorial",
    "categoryLabel": "Editorial Studio",
    "tagline": "Gaya sampul majalah fesyen dengan tata cahaya studio directional berkarakter kuat.",
    "colorPalette": [
      {
        "hex": "#1A1A1A",
        "name": "Obsidian Black"
      },
      {
        "hex": "#F8F6EF",
        "name": "Paper Cream"
      },
      {
        "hex": "#FD5392",
        "name": "Vibrant Magenta"
      },
      {
        "hex": "#8766AC",
        "name": "Deep Lavender"
      }
    ],
    "photos": [
      {
        "url": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop",
        "caption": "Sesi Potret Bersama Angkatan Studio Editorial"
      },
      {
        "url": "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop",
        "caption": "Detail Close-up Editorial Monokrom Siswa"
      },
      {
        "url": "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop",
        "caption": "Komposisi Simetris Ruang Studio Minimalis"
      }
    ],
    "wardrobeGuide": "Blazer berstruktur rapi, setelan kemeja monokrom, sepatu oxford/boots kulit, dan aksen dasi formal.",
    "location": "Studio Tertutup Satukelas (Lighting Rig 3-Point Studio)",
    "badgeText": "Paling Diminati"
  }
]
```

### `GET /api/concepts?include=categories`

Fixture kontrak berikut menunjukkan katalog sengaja kosong dengan satu kategori, **bukan jumlah aktual localhost**:

```json
{
  "concepts": [],
  "categories": [
    {
      "id": "editorial",
      "label": "Editorial Studio",
      "description": "Konsep foto studio formal, clean, dan terstruktur.",
      "is_default": true
    }
  ]
}
```

Pada smoke test aktual terdapat 22 konsep dan 4 kategori; bentuk item `concepts` seperti di atas.

### `GET /api/testimonials`

Satu testimoni **seed/dummy pengembangan**, bukan klaim ulasan nyata:

```json
[
  {
    "id": "test-1",
    "author": "Nabila Azzahra",
    "role": "Ketua Panitia Buku Tahunan",
    "school": "SMAN 5 Surabaya",
    "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
    "rating": 5,
    "quote": "Awalnya panitia bingung mau tema apa, tapi tim Satukelas bantu dari nol sampai konsep matang. Dan pas fitur AR-nya dicoba saat buku dibagikan, seisi aula langsung heboh! Keren parah.",
    "year": 2025
  }
]
```

## 4. Data kosong dan kegagalan

- Daftar layanan/testimoni lokal yang eksplisit `[]` dan `content.concepts: []` tetap kosong, tidak diisi ulang demo. Hasil cloud layanan/testimoni tanpa baris juga `[]`.
- Helper `readLocalContent` existing mengembalikan seed layanan/testimoni bila file lokal tidak ada, tidak bisa dibaca, atau JSON tidak valid. Pembacaan ini tidak menulis file seed ke disk. Ini perilaku lokal existing, bukan fallback dari kegagalan cloud.
- Kompatibilitas konsep: bila key `content.concepts` belum ada, pakai `CONCEPT_ITEMS`, termasuk cloud sukses dengan row belum ada. Ini bukan kegagalan query, dan berbeda dari key eksplisit `[]`.
- Kategori belum tersedia/tidak valid mengikuti parser existing dengan fallback kategori kanonis. Jangan mengasumsikan kategori kosong selalu dipertahankan.
- Konfigurasi cloud parsial, client tidak tersedia, query error, atau exception menghasilkan `503` generik tanpa fallback JSON lokal atau detail database/kredensial. Tidak menulis seed ke cloud.
- Exception lokal yang diteruskan ke handler atau bentuk data tidak sesuai (misalnya bukan array layanan/testimoni) menghasilkan `503`. Namun error file/parse yang ditangkap `readLocalContent` sendiri memakai fallback lokal di atas, bukan `503`.

| Endpoint | Body HTTP 503 |
| --- | --- |
| `/api/services` | `{ "error": "Daftar layanan belum dapat dimuat." }` |
| `/api/concepts` (kedua bentuk) | `{ "error": "Daftar konsep interaktif belum dapat dimuat." }` |
| `/api/testimonials` | `{ "error": "Daftar testimoni belum dapat dimuat." }` |

Frontend membedakan sukses kosong dari error dan menyediakan retry. Jangan mengganti error cloud dengan katalog/ulasan dummy.

## 5. Pemakaian

```bash
curl -i http://localhost:3000/api/services
curl -i http://localhost:3000/api/concepts
curl -i 'http://localhost:3000/api/concepts?include=categories'
curl -i http://localhost:3000/api/testimonials
```

```ts
async function loadPublicContent(path: string) {
  const response = await fetch(path, { cache: 'no-store' });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Konten belum dapat dimuat.');
  return body;
}

const services = await loadPublicContent('/api/services');
const { concepts, categories } = await loadPublicContent('/api/concepts?include=categories');
const testimonials = await loadPublicContent('/api/testimonials');
```

## 6. Verifikasi

Tes kontrak `src/app/api/{services,concepts,testimonials}/route.test.ts` mencakup proyeksi field publik, lokal/cloud, daftar kosong, kategori, cache, dan error tanpa fallback lokal. Skenario cloud memakai mock, **bukan uji integrasi Supabase produksi**.

```bash
npx vitest run src/app/api/services/route.test.ts src/app/api/concepts/route.test.ts src/app/api/testimonials/route.test.ts
npx tsc --noEmit
npm test
npm run lint
```

Build/HTTP lokal: kosongkan variabel Supabase hanya pada proses; jangan edit `.env.local`/hosting. Hentikan hanya server milik repository ini sebelum build yang menulis ulang `.next`.

```bash
NEXT_PUBLIC_SUPABASE_URL='' NEXT_PUBLIC_SUPABASE_ANON_KEY='' SUPABASE_SERVICE_ROLE_KEY='' npm run build
NEXT_PUBLIC_SUPABASE_URL='' NEXT_PUBLIC_SUPABASE_ANON_KEY='' SUPABASE_SERVICE_ROLE_KEY='' npm start -- --hostname 127.0.0.1 --port 3000
```

Smoke test build lokal: 7 layanan, 22 konsep, 4 kategori, 3 testimoni; seluruh request `200`/`no-store`. Homepage `200`; `/admin` beralih ke `/admin/login` (`200`). Ini snapshot pengembangan, bukan jumlah target production atau bukti konten pelanggan terverifikasi.

## 7. Formulir konsultasi (`POST /api/leads`)

Endpoint tulis publik untuk form `/contact`. Dipakai same-origin oleh `submitLead` di `src/lib/data-service.ts`; tidak ada CORS.

Body JSON (field lain diabaikan; `id`, `status`, `created_at` dari klien tidak dipakai):

| Field | Wajib | Aturan |
| --- | --- | --- |
| `name` | ya | teks, maks 100 karakter |
| `school_name` | ya | teks, maks 150 |
| `role` | ya | teks, maks 100 |
| `whatsapp` | ya | digit/spasi/`+().-`, 8–15 digit |
| `email` | tidak | format email, maks 254 |
| `service_interest` | tidak | maks 100 |
| `estimated_graduates` | tidak | bilangan bulat 1–100000 |
| `budget_range` | tidak | maks 100 |
| `notes` | tidak | maks 2000 |
| `website` | — | honeypot, harus kosong |

| Kondisi | Status | Body |
| --- | --- | --- |
| Tersimpan | `201` | `{ "success": true, "id": "<uuid>", "created_at": "<ISO 8601>" }` |
| Honeypot terisi | `201` | `{ "success": true }` (tidak disimpan) |
| Body gagal dibaca atau JSON rusak | `400` | `{ "error": "Payload JSON tidak valid." }` |
| Validasi payload gagal | `400` | `{ "error": "<pesan validasi>" }` |
| Teks body melebihi 16.384 unit kode UTF-16 | `413` | `{ "error": "Isi formulir terlalu besar." }` |
| Sudah tercatat 5 request untuk IP tersebut dalam 10 menit terakhir | `429` + `Retry-After` (detik) | `{ "error": "Terlalu banyak pengiriman formulir. Coba lagi beberapa menit lagi." }` |
| Penyimpanan gagal (cloud error / service key tidak ada) | `500` | `{ "error": "Formulir belum terkirim. Coba kembali atau lanjutkan melalui WhatsApp." }` |

Di mode cloud, server menyimpan ke tabel `leads` melalui klien service role (`SUPABASE_SERVICE_ROLE_KEY` wajib) dan memeriksa ID hasil insert. Kegagalan cloud tidak beralih ke penyimpanan lokal. Mode lokal menulis `.satukelas-data/leads.json`.

Limiter berjalan sebelum handler membaca atau mem-parsing body. Request yang lolos limiter tetap tercatat jika JSON rusak, payload gagal validasi, body terlalu panjang, atau honeypot terisi. Hitungan tersimpan di memori masing-masing proses dan ter-reset saat restart. [Helper IP](../src/lib/rate-limit.ts#L123) mengambil entri nonkosong paling kanan dari `X-Forwarded-For`, lalu memakai `X-Real-IP` jika entri tersebut tidak tersedia. Bila kedua header tidak menyediakan nilai, request berbagi kunci `unknown`. Identifikasi IP mengandalkan header yang ditetapkan proxy tepercaya. [Implementasi limiter](../src/lib/lead-rate-limit.ts#L19).

[Handler saat ini](../src/app/api/leads/route.ts#L21) membaca body dengan `req.text()`, memeriksa `raw.length`, lalu memanggil `JSON.parse()`. Pemeriksaan aplikasi itu mengukur panjang string JavaScript setelah decode. Jumlah byte request yang diterima tidak diperiksa oleh handler.

```bash
curl -i -X POST http://localhost:3000/api/leads   -H 'Content-Type: application/json'   -d '{"name":"Nabila","school_name":"SMAN 5 Surabaya","role":"Ketua Panitia BTS","whatsapp":"081234567890"}'
```

Tes: `src/app/api/leads/route.test.ts`, `src/lib/leads.test.ts`, `src/lib/lead-rate-limit.test.ts`.
