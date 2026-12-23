# Satukelas Projects — Official Web & Admin CMS

Website Company Profile resmi dan Content Management System (CMS) mandiri untuk **Satukelas Projects** (`@satukelasprojects`), vendor kreatif spesialis Buku Tahunan Sekolah (AR), Video Profile Sinematik, Dokumentasi Wisuda, dan After Movie berbasis di Surabaya, Indonesia.

- Production: [https://yearbooksurabaya.com](https://yearbooksurabaya.com)
- Branch kerja: `dev` → `dev-staging` → `main` (fast-forward, tanpa force push)

---

## 🚀 Tech Stack
- **Framework:** [Next.js](https://nextjs.org/) `16.4.6` (App Router, React `19.2`, output `standalone`). Versi ini punya breaking changes; baca `node_modules/next/dist/docs/` sebelum menulis kode (lihat [AGENTS.md](./AGENTS.md)).
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/), pola komponen shadcn/ui, [Lucide Icons](https://lucide.dev/). Bahasa visual: Contra Wireframe / Neo-Brutalist terang (bukan dark mode).
- **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL + RLS + Storage) dengan fallback penyimpanan JSON lokal di `.satukelas-data/`.
- **Object storage opsional:** Cloudflare R2 (`STORAGE_PROVIDER=r2`), lihat [R2_INTEGRATION.md](./R2_INTEGRATION.md).
- **WebAR:** Three.js `0.160` + MindAR (vendor bundle di `src/lib/mindar/`).
- **Buku tahunan digital:** `pdf-lib` (validasi server) + `pdfjs-dist` (reader, worker di-host sendiri lewat `/api/pdfjs`).
- **Testing:** Vitest + Testing Library + happy-dom (unit), Playwright (e2e di `e2e/`).
- **Deploy:** Docker multi-stage di Dokploy (Docker Swarm + Traefik).

---

## 📚 Dokumentasi Proyek
Dokumen acuan ada di folder [`/docs`](./docs/):

| Dokumen | Isi |
|---|---|
| [PRD](./docs/PRD.md) | Brand, persona, ruang lingkup, FR-01 s/d FR-32, kebutuhan non-fungsional |
| [ERD & Data Dictionary](./docs/ERD.md) | Diagram relasi, kamus data seluruh tabel, kontrak JSON homepage, matriks RLS |
| [UI/UX Requirements](./docs/UI_UX_REQUIREMENTS.md) | Design system Contra/Neo-Brutalist, motion, aksesibilitas, spesifikasi per halaman |
| [Character Guidelines](./docs/CHARACTER_GUIDELINES.md) | Sistem ilustrasi karakter |
| [Public Content API](./docs/PUBLIC_CONTENT_API.md) | Kontrak endpoint publik tanpa login |
| [AR Demo Specification](./docs/AR_DEMO_SPECIFICATION.md) | WebAR `/ar-demo` dan CMS `/admin/ar` |
| [Dokploy Deployment](./docs/DOKPLOY_DEPLOYMENT.md) | Setup server, environment, domain, dan maintenance |
| [Release & Deployment](./docs/RELEASE_DEPLOYMENT.md) | Urutan rilis, gate verifikasi, catatan rilis |
| [Audit Proyek 2026-11-16](./docs/AUDIT_2026-11-16.md) | Hasil audit terbaru, temuan terbuka, dan roadmap perbaikan |
| [R2 Integration](./R2_INTEGRATION.md) | Penyimpanan objek Cloudflare R2 opsional |

---

## 🛠️ Cara Menjalankan Proyek Lokal

1. **Install dependensi dan siapkan environment:**
   ```bash
   npm install
   cp .env.example .env.local
   ```
   Isi `ADMIN_EMAIL`, `ADMIN_PASSWORD`, dan `ADMIN_SESSION_SECRET` (minimal 32 karakter acak) untuk login admin lokal tanpa Supabase.

2. **Jalankan development server:**
   ```bash
   npm run dev
   ```

3. **Buka di browser:**
   - Website Publik: [http://localhost:3000](http://localhost:3000)
   - Panel Admin CMS: [http://localhost:3000/admin](http://localhost:3000/admin)
   - Login member buku tahunan: [http://localhost:3000/yearbooks/login](http://localhost:3000/yearbooks/login)
   - Demo WebAR: [http://localhost:3000/ar-demo](http://localhost:3000/ar-demo)
   - Panduan Setup Supabase: [http://localhost:3000/admin/setup-supabase](http://localhost:3000/admin/setup-supabase)

### Perintah kualitas
| Perintah | Fungsi |
|---|---|
| `npm test` | Unit test Vitest (92 file, 1.207 test per 2026-11-16) |
| `npx tsc --noEmit` | Typecheck |
| `npm run lint` | ESLint |
| `npm run build` | Build produksi |
| `npx playwright test` | E2E (butuh dev server berjalan) |

> [![CI](https://github.com/ArmandoZaid/satukelasprojects/actions/workflows/ci.yml/badge.svg)](https://github.com/ArmandoZaid/satukelasprojects/actions/workflows/ci.yml)
>
> **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) menjalankan `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test`, dan `npm run build` (Node 24, mode lokal tanpa secret) pada setiap push dan pull request ke `dev`, `dev-staging`, dan `main`. E2E Playwright belum masuk CI.

---

## 🔐 Environment Variables

| Variabel | Wajib | Fungsi |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Produksi | URL publik untuk canonical, Open Graph, sitemap. Juga build arg Docker. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Mode cloud | Koneksi Supabase. Juga build arg Docker. |
| `SUPABASE_SERVICE_ROLE_KEY` | Mode cloud | Operasi admin server-side (member, buku tahunan, storage privat). Jangan pernah diekspos ke client. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` | Mode lokal | Login admin lokal. `ADMIN_EMAIL` juga dipakai sebagai admin Supabase yang diizinkan. |
| `ADMIN_ALLOWLIST` | Opsional | Daftar email admin Supabase tambahan, dipisah koma. User dengan `app_metadata.role = 'admin'` selalu diizinkan. |
| `MEMBER_SESSION_SECRET` | Disarankan | Secret tanda tangan sesi member. Bila kosong, memakai `ADMIN_SESSION_SECRET`. |
| `SATUKELAS_LOCAL_DATA_DIR` | Opsional | Lokasi penyimpanan JSON lokal (default `.satukelas-data`). |
| `SATUKELAS_LOCAL_STORAGE` / `USE_LOCAL_STORAGE` | Opsional | `true` memaksa mode lokal walaupun variabel Supabase terisi. |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | Opsional | `true` menampilkan akun demo di `/yearbooks/login` pada build produksi (nilai dibekukan saat `next build`). Data akun demo hanya dikirim dari server ke halaman login, tidak pernah dibundel ke JavaScript client. Biarkan kosong di produksi. |
| `STORAGE_PROVIDER`, `R2_*` | Opsional | Aktivasi dan kredensial Cloudflare R2; lihat [.env.r2.example](./.env.r2.example). |
| `INDEXNOW_KEY` | Opsional | Kunci server-only IndexNow (8–128 karakter `[A-Za-z0-9-]`) untuk file verifikasi di root `/<INDEXNOW_KEY>.txt` (dilayani `src/proxy.ts`; hanya path yang persis sama dengan key aktif dijawab `text/plain`, `no-store`, `nosniff`, path lain termasuk `/indexnow-key.txt` 404, dan `robots.txt`/file statis lain tidak tersentuh) dan notifikasi URL publik kanonis ke `https://api.indexnow.org/indexnow` (host terkunci ke `yearbooksurabaya.com` dan `keyLocation` `https://yearbooksurabaya.com/<INDEXNOW_KEY>.txt`; fetch memakai `redirect: 'error'`; nilai `NEXT_PUBLIC_SITE_URL` non-production dilewati aman). Kosong = nonaktif aman (404). Independen dari Google Search Console (Google tetap mengandalkan `/sitemap.xml`, `/robots.txt`, dan canonical). |
| `SATUKELAS_BACKUP_DIR` | Script manual | Direktori backup absolut di luar repo untuk `scripts/sync-release-branding.ts --apply`. |

Mode cloud aktif bila **salah satu** variabel Supabase terisi. Konfigurasi Supabase yang tidak lengkap sengaja menghasilkan error (fail-closed), bukan fallback ke data lokal.

---

## 🗄️ Setup Database Supabase
1. Buat project Supabase (Region Singapore).
2. Di **SQL Editor**, jalankan [`src/lib/supabase/schema.sql`](./src/lib/supabase/schema.sql), lalu migrasi di [`src/lib/supabase/migrations/`](./src/lib/supabase/migrations/) secara berurutan (atau gunakan tombol **Salin Script SQL** di `/admin/setup-supabase`).
3. Masukkan kredensial Supabase ke `.env.local` (lihat tabel di atas).
4. Website otomatis beralih dari mode lokal ke Supabase.

---

## 🚀 Deployment
- Production URL: [https://yearbooksurabaya.com](https://yearbooksurabaya.com)
- Deploy dengan Dokploy (Docker Swarm) & Traefik dari branch `main`. Panduan lengkap: [DOKPLOY_DEPLOYMENT.md](./docs/DOKPLOY_DEPLOYMENT.md); urutan rilis: [RELEASE_DEPLOYMENT.md](./docs/RELEASE_DEPLOYMENT.md).
