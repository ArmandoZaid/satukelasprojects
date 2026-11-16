# Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects

Dokumen ini mendefinisikan arsitektur teknis, alur pengguna (*user flow*), kebutuhan visual/interaksi (*UI/UX requirements*), serta integrasi *image tracking* Augmented Reality (AR) berbasis web (*WebAR*) untuk Satukelas Projects menggunakan **MindAR** dan **Three.js**.

---

## 1. Latar Belakang & Tujuan Produk

Satukelas Projects memiliki nilai pembeda (*Unique Selling Proposition*) utama berupa **Buku Tahunan Sekolah (BTS) berteknologi Augmented Reality**. Foto kenangan di dalam buku cetak dapat dipindai langsung oleh siswa atau orang tua menggunakan kamera smartphone tanpa perlu mengunduh aplikasi terpisah (*zero-install WebAR*), menampilkan cuplikan video pesan kenangan angkatan, after movie, maupun animasi 3D interaktif.

Halaman **Demo AR (`/ar-demo`)** bertujuan untuk:
1. Memberikan bukti nyata cara kerja pemindaian foto buku tahunan langsung dari peramban (browser) calon klien (panitia BTS, kepala sekolah, guru, dan siswa).
2. Menyediakan **Dual Mode**:
   - **Live Camera Scanner Mode:** Memanfaatkan WebRTC (`getUserMedia`), WebAssembly (WASM), MindAR, dan Three.js untuk memindai target fisik (kartu contoh/cetakan) secara *real-time*.
   - **Interactive 3D Simulator Mode:** Menjadi cadangan (*fallback*) bagi pengguna desktop, laptop, atau perangkat tanpa izin kamera untuk memutar buku tahunan 3D dan mensimulasikan proses pemindaian foto hingga video berputar.
3. Menjaga privasi data pengguna 100%: seluruh pemrosesan citra komputer (*computer vision*) dilakukan di sisi klien (*client-side edge*), tanpa streaming video ke server.

---

## 2. Arsitektur Teknis Sistem

```
+-------------------------------------------------------------+
|                      Browser Klien                          |
|                                                             |
|  +-----------------------+     +-------------------------+  |
|  |     Camera Feed       |     |  3D Three.js Simulator  |  |
|  |   (WebRTC / Canvas)   |     |    (Orbit & Lighting)   |  |
|  +-----------+-----------+     +------------+------------+  |
|              |                              |               |
|              v                              |               |
|  +-----------------------+                  |               |
|  |    MindAR Engine      |                  |               |
|  | (WASM + TensorFlow.js)|                  |               |
|  +-----------+-----------+                  |               |
|              |                              |               |
|     Target Detected?                        |               |
|       (Index / Pose)                        |               |
|              v                              v               |
|  +-------------------------------------------------------+  |
|  |             Three.js Rendering Engine                 |  |
|  |  - Scene, Camera Matrix, Perspective                  |  |
|  |  - VideoTexture (MP4 Loop / Playsinline)              |  |
|  |  - Neo-Brutalist Frame & Holographic Badge Mesh       |  |
|  +-------------------------------------------------------+  |
+-------------------------------------------------------------+
```

### 2.1 Komponen & Dependensi
1. **Next.js 16 (App Router) & React 19:**
   - Komponen AR dimuat secara dinamis (*lazy dynamic import*) dengan opsi `ssr: false` agar tidak mengganggu *First Contentful Paint* (FCP) maupun *Largest Contentful Paint* (LCP) halaman utama.
2. **Three.js (`three@0.160.1`):**
   - Mengelola WebGL Renderer, Scene, Perspective Camera, Video Texture, dan pembersihan memori (*lifecycle disposal*).
   - Versi `0.160.1` dipilih secara presisi karena mempertahankan kompatibilitas `sRGBEncoding` yang dibutuhkan oleh modul WASM MindAR tanpa menimbulkan galat *native compilation* C++.
3. **MindAR Three Runtime (`mindar-image-three.prod.js`):**
   - Dipaketkan secara lokal di dalam repositori (`src/lib/mindar/`) tanpa menyertakan dependensi server `canvas/node-gyp`, menjamin proses instalasi paket di CI/CD, Docker, dan hosting tetap 100% andal.
4. **Target Marker Data:**
   - File biner fitur target: `/ar/card.mind` (kompilasi fitur *multiscale extrema* dan *FREAK descriptors*).
   - Gambar cetak referensi: `/ar/card.png` (bisa diunduh atau ditampilkan di layar lain).
   - Video kenangan: `/ar/sample-video.mp4` (H.264 MP4 teroptimasi, 640x360, playsinline, audio AAC).

---

## 3. Spesifikasi Kebutuhan UI/UX

Desain antarmuka mematuhi prinsip **Contra Wireframe Kit** yang diterapkan pada Satukelas Projects:
- **Fondasi:** Hitam (`#000000`), Putih (`#FFFFFF`), dan Off-white (`#F8F6EF`).
- **Garis & Batas:** Border solid 2px (`border-2 border-black`), bayangan tegas (*hard shadow*) `4px 4px 0px #000000`.
- **Warna Aksen:**
  - `#FD5392` (Pink Primer): Aksen pembidik target, sudut retikel, status target terkunci.
  - `#4150B1` (Indigo): Kode identitas media digital & Augmented Reality.
  - `#F6BF75` (Kuning Hangat): Tombol aksi sekunder, panduan tips memindai.
  - `#F86F64` (Coral): Notifikasi kesalahan izin kamera atau perangkat tidak didukung.

### 3.1 State Machine Antarmuka Pemindai (Scanner HUD)

Antarmuka memiliki 5 kondisi (*states*) visual:

| State | Indikator Visual | Pesan & Aksi |
|---|---|---|
| **1. Idle / Standby** | Tombol mulai kamera, kartu target sampel, petunjuk cara memindai. | Tombol "Mulai Kamera AR" & opsi "Buka Simulator 3D". |
| **2. Requesting Camera** | Spinner neo-brutalist berputar, backdrop gelap transparan. | "Meminta izin akses kamera belakang..." |
| **3. Scanning (Mencari Foto)** | Retikel sudut pink berkedip perlahan, panduan bingkai bidik. | Banner status: *"Arahkan kamera ke foto kartu contoh"*. Tombol switch kamera & modal kartu. |
| **4. Target Found (Terkunci)** | Retikel terkunci hijau/pink solid, video kenangan berputar di atas foto. | Banner status: *"Target Terkunci! Memutar Kenangan"*. Tombol unmute suara & tombol jeda. |
| **5. Permission Denied / Error** | Kotak peringatan coral berbingkai hitam, ikon kamera silang. | Pesan instruksi izin browser + tombol beralih ke **Simulator 3D**. |

### 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android)

Kebijakan peramban modern (khususnya iOS WebKit) memblokir pemutaran otomatis (*autoplay*) video yang bersuara tanpa interaksi pengguna (*gesture*):
1. Video diinisiasi dengan atribut `muted = true` dan `playsinline = true`.
2. Saat target pertama kali terdeteksi, video mulai berputar visualnya secara otomatis.
3. Antarmuka menampilkan tombol mengambang (*floating pill button*): **"Nyalakan Suara"** berlatar belakang `#FD5392` dengan ikon speaker. Sekali disentuh, video beralih ke `muted = false`.

### 3.3 Fitur Bantuan: Modal Kartu Target Contoh

Pengunjung yang membuka website dari smartphone membutuhkan cara untuk mengarahkan kamera ke foto yang valid:
- Tersedia tombol cepat **"Lihat Contoh Foto Target"**.
- Menampilkan modal kartu contoh beresolusi tinggi yang bisa:
  1. Ditampilkan di layar komputer/laptop lain untuk langsung di-scan via smartphone.
  2. Diunduh langsung dalam format PNG/PDF untuk dicoba.

---

## 4. Spesifikasi Interactive 3D Simulator (Fallback Mode)

Untuk pengguna yang menggunakan desktop tanpa webcam, pengguna yang berada di ruangan gelap, atau pengguna yang menolak akses kamera:
1. Mode Simulator merender adegan **Three.js 3D** yang menampilkan replika buku tahunan cetak di atas meja studio.
2. Pengguna dapat:
   - Memutar sudut pandang buku (*orbit drag & touch rotate*).
   - Menekan tombol **"Simulasikan Scan AR"**.
   - Kamera 3D akan mendekat (*zoom in*), memicu efek gelombang pemindaian laser pink (`#FD5392`), dan menempelkan video pesan kenangan langsung di atas foto halaman buku dengan perspektif 3D yang akurat.
3. Menyediakan kontrol Play/Pause dan Restart simulasi.

---

## 5. Pemeliharaan Sumber Daya & Pencegahan Memory Leak

Aplikasi AR pada browser mobile sensitif terhadap kebocoran memori (*WebGL Context Loss*). Prosedur *cleanup* wajib diterapkan saat komponen *unmount*:
1. Hentikan seluruh lintasan video: `videoElement.pause()`, `videoElement.src = ''`, `videoElement.load()`.
2. Hentikan *track* kamera peramban: `stream.getTracks().forEach(track => track.stop())`.
3. Stop controller MindAR: `mindarThree.stop()`.
4. Lakukan disposal Three.js:
   - `videoTexture.dispose()`
   - `geometry.dispose()`
   - `material.dispose()`
   - `renderer.dispose()`
   - `renderer.forceContextLoss()`

---

## 6. Checklist Verifikasi & Quality Gates

- [x] Bundle MindAR Three client terisolasi tanpa modul native `canvas/node-gyp`.
- [x] Kompatibilitas Three.js `0.160.1` (`sRGBEncoding`).
- [x] SSR-Safe via dynamic client loading.
- [x] Nonaktifkan overlay UI global MindAR (`uiLoading: 'no'`, `uiScanning: 'no'`, `uiError: 'no'`) agar tidak menginjeksi elemen ke `document.body`.
- [x] Isolasi stacking context & styling video/canvas via `ArScannerView.module.css` (`z-index: 0`, `max-width: none`, container queries untuk retikel responsif).
- [x] Verifikasi E2E Playwright multi-viewport (1440x900, 390x844, 844x390) menggunakan video capture sintetis Y4M.
- [x] Pengujian unit & integrasi untuk seluruh rute dan interaksi antarmuka.
- [x] Pemenuhan pedoman warna Contra Kit & aksesibilitas WCAG 2.2 AA.

---

## 7. Arsitektur Manajemen WebAR Admin (/admin/ar) & API Contract

### 7.1 Panel Admin WebAR (`/admin/ar`)
Menyediakan antarmuka visual terintegrasi dalam layout admin Satukelas Projects dengan sistem dua tab navigasi:
1. **Tab 1: Object Tracker Markers (`ar_trackers`)**
   - CRUD target marker MindAR: nama target, nama sekolah/kategori, target index (0, 1, ...), aspect ratio gambar marker (W/H, e.g. 1.6 untuk kartu 16:10, 1.4 untuk buku tahunan), gambar fisik target, dan file biner `.mind`.
   - Menghitung statistik relasi objek AR per tracker dan menyediakan aksi cepat *Preview*, *Kelola Objek*, *Edit*, dan *Hapus (Cascade)*.
2. **Tab 2: Objek 3D & Proyeksi Media (`ar_objects`)**
   - Mendukung 3 tipe objek proyeksi:
     - `video`: Video kenangan (.mp4/.webm), opsi loop, dan audio terpadu.
     - `3d_model`: Model 3D berekstensi `.glb`/`.gltf` dengan pemutaran animasi *skeletal/skinned mesh* otomatis via `AnimationMixer`.
     - `interactive_mesh`: Objek 3D prosedural bawaan Three.js (`diamond-holo`, `cube`, `sphere`, `torus`) dengan kemampuan interaksi klik (raycasting) dan auto-rotation.
   - Transformasi 3D lengkap yang tersinkronisasi langsung dari CMS: Posisi (X, Y, Z), Skala (X, Y, Z), dan Rotasi derajat (X, Y, Z).

### 7.2 Kontrak API & Dual Storage Architecture
Sistem mengadopsi pola *Dual Storage Mode* konsisten dengan modul Satukelas Projects lainnya:
- **Cloud Mode (Hosting / Production Dokploy):** Memanfaatkan Supabase PostgreSQL dengan skema tabel relasional `ar_trackers` dan `ar_objects` yang dilindungi *Fail-Closed Row Level Security* (RLS) serta bucket storage `ar-assets`.
- **Local Fallback Mode (Localhost / Offline):** Menyimpan mutasi data secara atomik di `.satukelas-data/ar_trackers.json` dan `.satukelas-data/ar_objects.json` tanpa mengubah atau merusak konfigurasi hosting produksi.

#### Endpoint API:
- `GET /api/ar-targets`: Endpoint publik tanpa otentikasi (`force-dynamic`, `Cache-Control: no-store, max-age=0`) yang menyajikan daftar tracker aktif beserta relasi objek 3D aktifnya untuk dikonsumsi langsung oleh WebAR viewer (`/ar-demo`).
- `GET, POST /api/admin/ar/trackers`: Membaca dan membuat target tracker baru (tervalidasi otentikasi admin).
- `GET, PUT, DELETE /api/admin/ar/trackers/[id]`: Mengambil, memperbarui, atau menghapus tracker (cascading delete ke objek terkait).
- `GET, POST /api/admin/ar/objects`: Membaca dan membuat objek proyeksi AR (filter berdasarkan `tracker_id`).
- `GET, PUT, DELETE /api/admin/ar/objects/[id]`: Mengambil detail, memperbarui transformasi/status objek, atau menghapus objek.
- `POST /api/admin/ar/upload`: Endpoint unggah berkas aman khusus aset AR (`mind`, `image`, `model`, `video`, `audio`) dengan batas ukuran file yang ketat, sanitasi nama berkas acak UUID, dan validasi ekstensi biner.

