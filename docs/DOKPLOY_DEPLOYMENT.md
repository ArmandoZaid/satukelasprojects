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

# Cloudflare R2 opsional: STORAGE_PROVIDER=r2 dan R2_* (lihat .env.r2.example)
```

`NEXT_PUBLIC_*` dibaca saat build, jadi isi juga sebagai **Build Args** di Dokploy (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`). Daftar lengkap variabel ada di [README](../README.md#-environment-variables).

> **Catatan:** perilaku fail-closed (error 503 saat cloud gagal) sudah menjadi default; tidak ada variabel tambahan untuk mengaktifkannya. `docker-compose.yml` meneruskan semua variabel di atas (default kosong) beserta build arg `NEXT_PUBLIC_*`, jadi `docker compose up` lokal memakai nilai dari `.env` yang sama.
>
> **Penyimpanan berkas:** volume `satukelas_data` hanya menyimpan `.satukelas-data`. Gambar yang diunggah dalam mode lokal masuk ke `public/uploads` di dalam container dan **hilang saat redeploy**. Di produksi gunakan Supabase Storage atau R2 untuk upload.

> **Catatan Keamanan:** Jangan pernah melakukan commit file `.env` asli ke repositori git. Input kredensial hanya melalui tab Environment di dashboard Dokploy.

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
1. Masuk ke tab **Deployments** &rarr; Klik **Deploy**.
2. Pantau log proses build secara live di Dokploy.
3. Setelah status berubah menjadi **Running / Active**, buka domain Anda melalui browser.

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
