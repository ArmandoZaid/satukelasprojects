# Satukelas Projects — Marketing Landing & CRM Admin Preview

Aplikasi Next.js terisolasi (`apps/marketing`) untuk landing kemitraan marketing publik dan frontend preview internal Marketing CRM Satukelas Projects, tanpa mengganggu aplikasi company profile atau CMS existing.

Acuan: `../../docs/marketing/PRD.md`, `ERD.md`, dan `UI_UX_REQUIREMENTS.md`.

## Menjalankan secara lokal

Gunakan Node.js 24 LTS (atau versi yang memenuhi `engines`). Dari folder ini:

```bash
# 1. Install dependencies
npm ci

# 2. Build aplikasi (Next.js standalone Turbopack)
npm run build

# 3. Jalankan server (Mode preview admin aktif)
MARKETING_ENABLE_ADMIN_PREVIEW=true npm run start
```

Atau dalam mode development:
```bash
MARKETING_ENABLE_ADMIN_PREVIEW=true npm run dev
```

Server akan aktif pada **http://127.0.0.1:3100/** (atau **http://localhost:3100/**).

Dari root repositori tersedia perintah pembantu:
- `npm run marketing:dev`
- `npm run marketing:build`
- `npm run marketing:start`
- `npm run marketing:test`

## Halaman dan Akses

### 1. Website Publik (Landing Kemitraan Marketing)
- **URL:** `http://127.0.0.1:3100/`
- **Akses Tim (Informasional):** `http://127.0.0.1:3100/login`
- Menampilkan profil kemitraan, karya buku tahunan, alur kolaborasi, dan FAQ interaktif.
- CTA primer (**"Gas Mulai Bareng Kami"** dan **"Gas Bikin Cerita Bareng"**) mengarahkan langsung ke WhatsApp kemitraan tanpa form registrasi atau penulisan database.

### 2. Admin CRM Preview (v0.6)
- **URL Review:** `http://127.0.0.1:3100/preview/dashboard`
- **Flag Environtment:** Wajib mengatur `MARKETING_ENABLE_ADMIN_PREVIEW=true`. Tanpa flag ini, seluruh namespace `/preview/*` mengembalikan **HTTP 404**. Flag ini adalah sakelar preview lokal, **bukan otorisasi keamanan**.
- **Layar yang tersedia:**
  1. `/preview/dashboard` — Dashboard action-first: 3 KPI terpadu (Aktif, Pipeline, Won valid), antrean follow-up dominan, snapshot pipeline per tahap, aktivitas terbaru.
  2. `/preview/opportunities` — Daftar sekolah & peluang: filter dinamis (PIC, wilayah, layanan, periode, pencarian teks di URL), sorting, pagination, dialog tambah prospek contoh, dialog detail & riwayat aktivitas.
  3. `/preview/pipeline` — Papan pipeline visual 8 tahap (Cold Lead s/d Won/Lost) dengan kartu peluang dan metrik estimasi per kolom.
  4. `/preview/follow-ups` — Antrean tindak lanjut terbagi 4 kategori: Terlambat, Hari ini, Tanpa jadwal, Mendatang; tombol Catat hasil cepat.
  5. `/preview/activities` — Riwayat aktivitas simulasi pekerjaan tim.
  6. `/preview/reports` — Laporan kinerja per PIC, total Won valid vs legacy, dan cakupan kelengkapan estimasi.
  7. `/preview/settings` — Penjelasan batas arsitektur preview dan aksi **Reset data contoh** untuk mengembalikan snapshot awal 29 sekolah.

## Verifikasi dan Pengujian Kualitas

```bash
# Linting kode
npm run lint

# Pengecekan tipe TypeScript
npm run typecheck

# Unit testing (Vitest)
npm run test

# End-to-End browser testing (Playwright + Microsoft Edge)
npm run test:e2e

# Audit keamanan ketergantungan
npm audit --audit-level=moderate
```

Hasil verifikasi:
- **Lint & Typecheck:** 0 diagnostics error.
- **Unit Tests:** 18 tests lulus (100%) mencakup mutasi model lokal, validasi boundaries, normalisasi whitespace/case duplikasi, dan derivasi metrik.
- **E2E Tests:** 23 tests lulus (11 admin preview + 12 public landing) pada engine Microsoft Edge (`channel: msedge`).
- **Aksesibilitas (Axe):** 0 violations di 6 breakpoint viewport (320px, 390px, 768px, 1024px, 1440px, 1600px).
- **Keamanan Dependencies:** 0 vulnerabilities.

## Batas dan Karakteristik Preview

- **Data Sintetis:** Seluruh nama sekolah, PIC, nilai, dan riwayat adalah data simulasi berlabel (`(Contoh)`). Tidak ada data pelanggan nyata atau PII.
- **Waktu Acuan Tetap:** Tanggal acuan simulasi dikunci pada **16 Oktober 2026 WIB (Asia/Jakarta)** agar status jadwal (overdue, today, upcoming) konsisten dan deterministik.
- **State Memori Tab:** Seluruh mutasi (tambah prospek, catat hasil, ubah tahap) hanya disimpan dalam memori React tab browser aktif. Refresh halaman atau aksi Reset akan memulihkan data awal. Tidak ada penyimpanan ke localStorage atau database.
- **Backend Belum Terhubung:** Rencana produksi PostgreSQL, Drizzle ORM/Kit, driver `pg`, dan Better Auth belum dihubungkan pada tahap ini. Route operasional `/dashboard` dan API privat `/api/*` sengaja mengembalikan HTTP 404.

Laporan pengujian lengkap:
- Frontend Publik (v0.5): `../../docs/marketing/QA_PUBLIC_FRONTEND.md`
- Admin Preview (v0.6): `../../docs/marketing/QA_ADMIN_FRONTEND.md`
