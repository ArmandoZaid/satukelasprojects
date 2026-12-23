# Panduan Deployment Dokploy & Maintenance Hermes di VPS

Dokumen ini berisi panduan teknis dan operasional untuk melakukan deployment aplikasi **Satukelas Projects** ke server VPS menggunakan **Dokploy** (PaaS Control Plane berbasis Docker & Traefik) dan **Hermes Agent** (Maintenance & SRE otomatis).

---

## 1. Arsitektur Sistem

```text
┌─────────────────────────────────────────────────────────────┐
│                      GitHub Repository                      │
│            https://github.com/ArmandoZaid/satukelasprojects  │
│                     (Branch: 'main')                        │
└──────────────────────────────┬──────────────────────────────┘
                               │
               Webhook Otomatis saat Push/Merge
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                          VPS LINUX                          │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    DOKPLOY CORE                       │  │
│  │  - Web GUI Dashboard Management                       │  │
│  │  - Traefik v3 Reverse Proxy & Let's Encrypt Auto-SSL  │  │
│  │  - GitHub Webhook Receiver                            │  │
│  └───────────────────────────┬───────────────────────────┘  │
│                              │                              │
│          Routing Domain Dinamis via Docker Network          │
│                              │                              │
│        ┌─────────────────────┴────────────────────┐         │
│        ▼                                          ▼         │
│ ┌───────────────────────────┐      ┌──────────────────────┐ │
│ │  Container: satukelas-web │      │ Container: web-lain  │ │
│ │  - Next.js 16 Standalone  │      │ (Multi-Website lain) │ │
│ │  - Port internal: 3000    │      │                      │ │
│ │  - Domain: satukelas.com  │      │                      │ │
│ └───────────────────────────┘      └──────────────────────┘ │
│                              ▲                              │
│                              │ Inspeksi, Log & Auto-Prune   │
│ ┌────────────────────────────┴───────────────────────────┐  │
│ │                   HERMES AGENT (VPS)                   │  │
│ │  - Monitoring container crash / memory leak            │  │
│ │  - Pembersihan cache build Docker berkala              │  │
│ │  - Health check endpoint otomatis                      │  │
│ └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Persiapan Repositori (Sudah Terpasang)

1. **`next.config.ts`**:
   - `output: 'standalone'` aktif, menghasilkan bundle runtime minimal di `.next/standalone`.
2. **`Dockerfile` (Multi-stage Node 24-alpine)**:
   - Stage 1: `deps` (`npm ci`).
   - Stage 2: `builder` (`npm run build`).
   - Stage 3: `runner` (non-root user `nextjs`, ukuran image ~150MB, hemat RAM VPS).
3. **`.dockerignore`**:
   - Mengabaikan `node_modules`, `.next`, `.git`, `.satukelas-data`, dan file pengujian agar proses transfer build instan.
4. **`docker-compose.yml`**:
   - Definisi service container standar lengkap dengan health check `wget http://127.0.0.1:3000/ar-demo`.

---

## 3. Langkah Setup di Dashboard Dokploy

### Langkah 1: Hubungkan Repositori GitHub
1. Masuk ke dashboard Dokploy Anda (`http://IP-VPS:3000` atau domain Dokploy).
2. Buka menu **Settings &rarr; Git Providers**.
3. Pilih **GitHub** dan selesaikan integrasi (bisa melalui GitHub App Dokploy atau Deploy Key + Webhook).

### Langkah 2: Buat Project & Application Baru
1. Buka menu **Projects** &rarr; Klik **Create Project** &rarr; Beri nama `Satukelas`.
2. Di dalam project, klik **Create Application**:
   - **Name:** `satukelasprojects`
   - **Source:** `GitHub`
   - **Repository:** `ArmandoZaid/satukelasprojects`
   - **Branch:** `main`
   - **Build Type:** Pilih **Dockerfile**
   - **Dockerfile Path:** `/Dockerfile`
3. Aktifkan opsi **Auto Deploy** (setiap ada commit baru di `main`, Dokploy otomatis build & deploy).

### Langkah 3: Masukkan Environment Variables
Masuk ke tab **Environment** pada aplikasi di Dokploy, lalu masukkan nilai environment produksi:

```dotenv
NODE_ENV=production
PORT=3000
HOSTNAME=0.0.0.0

# URL publik (juga dikirim sebagai build arg Docker)
NEXT_PUBLIC_SITE_URL=https://yearbooksurabaya.com

# Kredensial Supabase Cloud Produksi (jika sudah aktif)
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR_PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR_SUPABASE_ANON_KEY]
SUPABASE_SERVICE_ROLE_KEY=[YOUR_SUPABASE_SERVICE_ROLE_KEY]

# Admin & sesi
ADMIN_EMAIL=[EMAIL_ADMIN_UTAMA]
# ADMIN_ALLOWLIST=[email-admin-lain@domain.com,...]
ADMIN_SESSION_SECRET=[MIN_32_KARAKTER_ACAK]
MEMBER_SESSION_SECRET=[MIN_32_KARAKTER_ACAK_BERBEDA]

# IndexNow opsional (server-only, 8-128 karakter [A-Za-z0-9-]; kosong = nonaktif aman)
# INDEXNOW_KEY=[KUNCI_INDEXNOW_ACAK]

# Cloudflare R2 opsional. Lihat bagian Penyimpanan Cloudflare R2.
```

Untuk **Build Type Dockerfile**, isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `NEXT_PUBLIC_SITE_URL` di **Environment** dan **Build-time Arguments**. Ketiganya tetap diperlukan saat build. Dengan `docker-compose.yml` dari repo, Compose meneruskannya ke build dan runtime dari konfigurasi Environment. [Dockerfile](../Dockerfile#L24), [Compose](../docker-compose.yml#L6), [daftar variabel](../README.md#-environment-variables).

Simpan `SUPABASE_SERVICE_ROLE_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `ADMIN_SESSION_SECRET`, `MEMBER_SESSION_SECRET`, dan `INDEXNOW_KEY` di **Environment** untuk runtime saja. Jangan masukkan nilai tersebut ke **Build-time Arguments** atau commit file `.env` asli. IndexNow bersifat independen dari Google Search Console: menonaktifkan `INDEXNOW_KEY` tidak memengaruhi `/sitemap.xml`, `/robots.txt`, canonical, maupun pengindeksan Google. [Environment runtime Compose](../docker-compose.yml#L23).

> **Catatan:** perilaku fail-closed saat cloud gagal sudah menjadi default dan tidak memerlukan flag tambahan.
>
> **Penyimpanan berkas:** volume `satukelas_data` hanya menyimpan `.satukelas-data`. Gambar yang diunggah dalam mode lokal masuk ke `public/uploads` di dalam container dan **hilang saat redeploy**. Di produksi gunakan Supabase Storage atau R2 untuk upload.

#### Penyimpanan Cloudflare R2

- Aktifkan dengan `STORAGE_PROVIDER=r2` dan isi variabel runtime sesuai [contoh konfigurasi R2](../.env.r2.example). Isi `R2_PUBLIC_BUCKET` dan `R2_PRIVATE_BUCKET` dengan dua nama bucket yang berbeda. Untuk bucket privat, nonaktifkan akses `r2.dev` dan jangan pasang custom domain. [Konfigurasi adapter](../src/lib/r2-storage.ts#L129), [batas akses bucket](../R2_INTEGRATION.md#publicprivate-mapping).
- `R2_PUBLIC_BASE_URL` bersifat opsional. Bila kosong atau tidak disetel, URL gambar R2 publik yang baru menggunakan proxy aplikasi `/uploads/r2/...`. Dalam mode proxy, Build-time Argument `R2_PUBLIC_BASE_URL` boleh dikosongkan atau dilewati. [Pembentukan URL aset](../src/lib/r2-storage.ts#L35).
- Jika memakai domain publik R2, arahkan domain hanya ke bucket publik. Gunakan format `https://domain` tanpa path, query, fragment, kredensial, atau titik di akhir hostname. Endpoint API `*.r2.cloudflarestorage.com` digunakan untuk `R2_ENDPOINT`. [Validasi URL publik](../src/lib/r2-storage.ts#L35), [konfigurasi hostname gambar](../src/lib/next-image-config.ts#L63).
- Untuk **Build Type Dockerfile**, isi `R2_PUBLIC_BASE_URL` dengan nilai yang sama di **Environment** dan **Build-time Arguments**, lalu build ulang agar Next.js memasukkan domain ke `images.remotePatterns`. Nilai runtime dipakai untuk membentuk URL upload. Dengan **docker-compose.yml** dari repo, cukup isi nilainya di **Environment** lalu build ulang. Compose meneruskannya sebagai argumen build dan variabel runtime. [Dockerfile](../Dockerfile#L24), [argumen build Compose](../docker-compose.yml#L6), [runtime Compose](../docker-compose.yml#L29), [konfigurasi Next.js](../next.config.ts).

### Langkah 4: Atur Domain & HTTPS (Auto-SSL)
1. Masuk ke tab **Domains** pada aplikasi Dokploy.
2. Klik **Add Domain**:
   - **Host:** Masukkan domain Anda (contoh: `satukelas.com` atau `web.satukelas.com`).
   - **Path:** `/`
   - **Container Port:** `3000`
   - **HTTPS:** Aktifkan toggle (Let's Encrypt).
   - **Certificate Type:** `Let's Encrypt`.
3. Pastikan DNS Record (A Record) di penyedia domain Anda sudah diarahkan ke IP Public VPS Anda.
4. Klik **Save**. Traefik Dokploy akan otomatis menerbitkan sertifikat SSL.

### Langkah 5: Deploy Pertama Kali
1. Masuk ke tab **Deployments** &rarr; Klik **Deploy** untuk deployment awal dari `main`.
2. Pantau log build, startup, dan health check secara langsung di Dokploy.
3. Setelah status berubah menjadi **Running / Active**, cocokkan commit atau SHA deployment dengan `main`, lalu pastikan versi tersebut benar-benar live di domain produksi.

Deployment berikutnya dipicu otomatis hanya oleh push atau merge ke `main`. Branch `dev-staging` dipakai untuk promosi commit dan CI, bukan sebagai environment: branch tersebut tidak memiliki URL, deployment, webhook, runtime, atau database sendiri. Sebelum promosi ke `main`, tunggu CI `dev-staging` lulus. Setelah Dokploy menyelesaikan deployment dari `main`, lakukan smoke test produksi sesuai [urutan rilis](RELEASE_DEPLOYMENT.md#urutan-rilis); keberhasilan CI tidak membuktikan bahwa build sudah live atau bahwa akses database produksi sudah benar.

### Rilis pembatasan akses harga layanan

Dokploy hanya men-deploy produksi dari `main`. Gunakan urutan ini bersama [urutan rilis umum](RELEASE_DEPLOYMENT.md#urutan-rilis), [bukti uji migrasi](RELEASE_DEPLOYMENT.md#bukti-uji-sebelum-produksi), dan [urutan produksi terperinci](RELEASE_DEPLOYMENT.md#urutan-produksi).

Uji Nemo item 55 atas migrasi `20261126_services_hide_starting_price.sql` sudah lulus pada Supabase lokal terpisah dengan skema `main`. Uji itu mencakup grant, kueri aplikasi, `service_role`, idempotensi, kegagalan transaksi, rollback, dan migrasi ulang, tetapi belum mencakup UI Next.js penuh atau grant, view, RPC, dan objek tambahan yang mungkin hanya ada di produksi. CI `dev-staging` memakai fallback lokal tanpa secret Supabase, sehingga tidak menggantikan uji database. Produksi adalah target migrasi yang dikendalikan operator, bukan tempat mencoba rancangan migrasi.

1. **Verifikasi prasyarat dan backup.** Pastikan `SUPABASE_SERVICE_ROLE_KEY` hanya tersedia di environment runtime Dokploy dan API admin layanan memakai `service_role`. Dapatkan izin operator, inventaris privilege produksi, buat backup privat di luar repository, dan pastikan jalur pemulihan dapat digunakan. Sebelum backup selesai, batasi smoke check produksi pada operasi baca. Backup wajib selesai sebelum smoke check yang menulis, seperti menyimpan harga atau membuat data uji, serta sebelum migrasi atau cleanup yang mengubah data. Jangan lanjut jika service role, izin, backup, atau pemulihan belum terverifikasi.
2. **Promosikan dan deploy kode.** Promosikan commit yang sama setelah CI `dev-staging` lulus, lalu push atau merge ke `main`. Tunggu auto-deploy Dokploy, cocokkan SHA live, dan periksa log build, startup, serta health check. Jangan menjalankan migrasi hanya karena CI atau build selesai.
3. **Pastikan versi baru live.** Lakukan pemeriksaan read-only pada `/contact`, `/services`, `GET /api/services`, dan pembacaan layanan dari admin. Respons publik tidak boleh memuat `starting_price`; tunda migrasi bila versi baru belum live atau jalur admin tidak memakai service role.
4. **Migrasikan dengan izin operator.** Jalankan [migrasi pembatasan harga](../src/lib/supabase/migrations/20261126_services_hide_starting_price.sql#L17) satu kali pada Supabase produksi hanya setelah izin dikonfirmasi. Ikuti kueri verifikasi dalam migrasi dan catat hasil tanpa menyimpan secret atau data privat dalam laporan.
5. **Verifikasi hak akses dan alur aplikasi.** Pastikan `anon` dan `authenticated` hanya dapat memilih kolom publik, tidak dapat membaca `starting_price`, dan tidak memiliki hak tulis langsung. Periksa view, materialized view, RPC, schema terekspos, dan grant tambahan. Ulangi smoke test `/contact`, `/services`, API publik, serta permintaan langsung harga. Uji baca dan simpan harga melalui alur admin dengan perubahan terkontrol, konfirmasi readback melalui service role, lalu pulihkan nilai semula.

Versi lama masih meminta seluruh kolom `services` dan akan gagal setelah grant dibatasi. Jika rollback diperlukan, ikuti [prosedur rollback pembatasan harga](RELEASE_DEPLOYMENT.md#rollback-pembatasan-harga) dan gunakan hanya skrip manual yang sudah direview: [`20261126_services_hide_starting_price.rollback.sql`](../src/lib/supabase/rollbacks/20261126_services_hide_starting_price.rollback.sql). Pulihkan dan verifikasi ACL sebelum versi lama menerima trafik. Jika build atau startup versi lama mengakses database produksi, jangan jalankan proses tersebut sebelum ACL pulih dan terverifikasi. Segera setelah transaksi rollback berhasil melakukan `COMMIT`, akses baca `starting_price` untuk `anon` dan `authenticated` kembali terbuka melalui Data API, termasuk sebelum trafik berpindah; perlakukan jeda ini sebagai paparan yang disengaja dan batasi durasinya.

---

## 4. Cara Menambah Website Lain di VPS (Multi-Website)

Jika Anda ingin men-deploy website lain (misal: CMS marketing, website klien, atau API):
1. Buka Dokploy &rarr; Buat Project / Application baru.
2. Pilih repositori website kedua tersebut.
3. Atur domain untuk website kedua (misal: `client.com`).
4. Traefik Dokploy secara otomatis memisahkan jalur trafik:
   - Permintaan ke `satukelas.com` &rarr; Container `satukelas-web`.
   - Permintaan ke `client.com` &rarr; Container website kedua.
5. Port tidak akan bentrok karena semua container berjalan di jaringan internal Docker yang dikelola Dokploy.

---

## 5. Panduan Maintenance untuk Hermes Agent di VPS

Hermes yang terpasang di VPS bertindak sebagai *Autonomous SRE* untuk menjaga stabilitas server.

### A. Memberikan Akses Docker ke User Hermes
Jalankan perintah ini sekali di terminal VPS:
```bash
sudo usermod -aG docker $(whoami)
# atau jika hermes berjalan di bawah user khusus:
sudo usermod -aG docker hermes
```

### B. Rutinitas Pembersihan Cache Docker (Disk Housekeeping)
Karena Dokploy sering melakukan build image otomatis, cache build dapat menumpuk di disk VPS. Buat jadwal cron bulanan atau mingguan untuk Hermes menjalankan:
```bash
# Menghapus image dangling tanpa tag
docker image prune -f

# Menghapus build cache Dokploy yang usianya lebih dari 7 hari
docker builder prune -f --filter "until=168h"
```

### C. Watchdog & Auto-Healing Container
Jika terjadi lonjakan memori atau crash pada salah satu container, skrip pengecekan cepat berikut dapat dijalankan oleh Hermes:
```bash
#!/bin/bash
# Periksa apakah ada container yang statusnya 'exited'
EXITED_CONTAINERS=$(docker ps -a -q -f status=exited)

if [ -n "$EXITED_CONTAINERS" ]; then
    echo "[ALERT] Ditemukan container yang mati:"
    docker ps -a -f status=exited
    
    # Restart container yang mati jika restart policy belum memicu
    for ID in $EXITED_CONTAINERS; do
        NAME=$(docker inspect --format '{{.Name}}' $ID)
        echo "Merestart container $NAME ($ID)..."
        docker restart $ID
    done
fi
```

### D. Perintah Inspeksi Berguna untuk Hermes:
- Cek pemakaian RAM/CPU per container: `docker stats --no-stream`
- Cek log 100 baris terakhir aplikasi Satukelas: `docker logs --tail 100 -f $(docker ps -q -f name=satukelas)`
- Cek sisa ruang penyimpanan VPS: `df -h /`
