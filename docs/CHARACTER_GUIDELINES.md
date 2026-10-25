# Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
## Satukelas Projects: Standardisasi Ilustrasi Editorial Bergaya Contra

Dokumen ini menetapkan standar baku perancangan, pemilihan aset, struktur teknis vektor, dan penempatan ilustrasi karakter manusia untuk seluruh media digital Satukelas Projects, khususnya website profil publik.

---

## 1. Filosofi dan Arah Visual

### 1.1. Konsep Utama
Ilustrasi karakter pada Satukelas Projects berfungsi sebagai jangkar visual yang manusiawi (*human anchor*), merepresentasikan energi kolaboratif antara tim produksi kreatif, pihak sekolah, guru pendamping, dan siswa. Karakter menghadirkan nuansa yang hangat, ramah, profesional, serta dinamis tanpa terkesan kekanak-kanakan atau kaku.

### 1.2. Bahasa Desain 1:1 Contra Wireframe Kit
Bahasa visual karakter mengacu secara persis (1:1) pada sistem ilustrasi Contra Wireframe Kit karya Vijay Verma. Sistem ini dibangun di atas pondasi pustaka vektor modular resmi **Open Peeps** karya Pablo Stanley yang berlisensi terbuka Creative Commons Zero (CC0).

Prinsip visual utama:
1. **Garis Tinta Berkarakter (Ink Contours):** Kontur hitam tebal (`#000000`) dengan lekukan organik alami bergaya hand-drawn, bukan kurva bezier kaku matematika.
2. **Massa Hitam Solid (Solid Black Masses):** Penggunaan warna hitam pekat yang dominan pada rambut, pakaian, atau kacamata untuk menghasilkan kontras kuat dan siluet yang tegas.
3. **Bidang Warna Datar (Flat Color Fields):** Pewarnaan menggunakan blok warna solid tanpa gradien, tanpa shading volumetrik, dan tanpa pencahayaan 3D.
4. **Anatomi Kartun Editorial Dewasa:** Proporsi tubuh remaja akhir hingga dewasa muda yang proporsional, prop tangan yang luwes, serta ekspresi wajah minimalis (garis mata kurva, hidung sederhana, senyum lugas).
5. **Anti-Slop Visual:** Menolak secara mutlak karakter vektor geometris naif, karakter 3D clay/glossy, maskot korporat generik SaaS (seperti gaya Undraw atau Storyset), serta hasil generative AI raster yang rentan mengalami distorsi jari dan proporsi.

---

## 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas)

Sistem ilustrasi Satukelas Projects memiliki dua kelompok pose utama yang telah diaudit dan disetujui:

### 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam)
Set ini terdiri dari enam gestur terstandarisasi yang menampilkan keragaman peran, ekspresi, gaya rambut, pakaian, dan aksesori:

| No | Nama Pose | Atom Tubuh Resmi | Aksesori & Rambut | Representasi Peran / Makna |
|---|---|---|---|---|
| 01 | **Raise Hand** | `Pointing Up` | Rambut `Short 5`, Kacamata `Glasses 3`, Sweater corak gelombang | Antusiasme, interaksi aktif, bertanya, dan kepemimpinan kelas. |
| 02 | **Thoughtful** | `Killer` (Subpath pisau dibuang) | Rambut `Medium 3`, Wajah `Calm`, Kaos hitam polos, 3 titik ide | Perencanaan konsep kreatif, refleksi ide buku tahunan, evaluasi layout. |
| 03 | **Arms Crossed** | `Tee Arms Crossed` | Rambut `Shaved 2`, Janggut `Full 2`, Kacamata `Glasses 4` | Profesionalisme, kesiapan kerja tim, ketegasan produksi. |
| 04 | **Presenting** | `Explaining` | Rambut `Long Curly`, Kacamata `Sunglasses 2`, Kaos garis horizontal | Memperkenalkan inovasi AR, memamerkan portofolio, memandu alur kerja. |
| 05 | **Wrist Device** | `Sweater` | Rambut `Hijab`, Kacamata `Glasses 2`, Jam tangan oranye terpasang rapi | Ketepatan jadwal produksi, manajemen waktu, aspek teknologi dan digital. |
| 06 | **Open Gesture** | `Whatever` | Rambut `Gray Short`, Kumis `Moustache 4`, Kaos V-neck polos | Keramahan, keterbukaan diskusi, kemitraan sekolah yang suportif. |

### 2.2. Spesialisasi Tim Lapangan (Field Production Set)
Set kedua merepresentasikan peran spesifik kru Satukelas Projects dalam produksi dokumentasi sekolah:
1. **Fotografer Buku Tahunan:** Menggunakan basis atom `Gaming` yang dipadukan dengan modul kamera studio/DSLR di depan dada, menunjukkan fokus teknis pada pengambilan foto berstandar tinggi.
2. **Editor Layout Yearbook:** Menggunakan basis atom `Paper` yang memegang lembar cetak proofing buku tahunan dengan modul tata letak, merepresentasikan ketelitian kurasi desain cetak.
3. **Lighting & Field Director:** Menggunakan basis atom `Pointing Up` dengan gestur memberi aba-aba arahan tata cahaya dan pengarahan subjek foto di lapangan.

---

## 3. Spesifikasi Teknis Pembuatan Vektor

Untuk menjaga konsistensi 1:1 di seluruh implementasi kode dan desain grafis, wajib mengikuti ketentuan teknis berikut:

### 3.1. Struktur Modul SVG Open Peeps
Karakter dibangun secara modular dari berkas vektor resmi Open Peeps dengan hirarki grup grup berikut:
```xml
<svg width="300px" height="344px" viewBox="-15 -10 300 344" xmlns="http://www.w3.org/2000/svg">
  <g id="a-person/bust">
    <g id="body/[Nama-Body]"><!-- Vektor tubuh dan pakaian --></g>
    <g id="head/[Nama-Head]"><!-- Vektor rambut dan bentuk kepala dasar --></g>
    <g id="face/[Nama-Face]"><!-- Vektor mata, hidung, dan mulut --></g>
    <g id="facial-hair/[Nama-FacialHair]"><!-- Opsional: kumis atau janggut --></g>
    <g id="accessories/[Nama-Aksesori]"><!-- Opsional: kacamata atau kacamata hitam --></g>
  </g>
</svg>
```

### 3.2. Rasio Skala Modular (Scaling Ratio)
Atom kepala, wajah, dan tubuh pada berkas sumber mentah memiliki rasio kanvas `473px`. Saat diinjeksikan ke dalam template `Bust`, modul atom harus diskalakan persis menggunakan faktor:
$$\text{SCALE} = \frac{100}{473} \approx 0.21141649$$

Transformasi grup dilakukan dengan atribut `transform="scale(0.21141649)"` untuk memastikan proporsi kepala dan sambungan leher menyatu sempurna tanpa offset yang merusak anatomi.

### 3.3. Penanganan Batas Kanvas (Zero Hand Clipping)
Pose dengan jangkauan tangan melebar ke samping atau ke atas (seperti pada atom `Pointing Up` dan `Whatever`) dilarang dipotong oleh kanvas sempit. Gunakan perluasan `viewBox` negatif horizontal (contoh: `viewBox="-15 -10 300 344"`) sehingga jari dan pergelangan tangan memiliki jarak aman minimum 20px dari tepi frame.

### 3.4. Pembersihan Anomali Subpath Template (Clean Subpath Editing)
Template bawaan Open Peeps tertentu memiliki modul prop naratif ekstrem (misalnya atom tubuh `Killer` yang menyertakan pisau). 
Aturan pembersihan:
- Pisau atau prop anomali wajib dihapus langsung dari subpath string data `d="..."` di layer vektor SVG tinta hitam (ink path).
- Dilarang menutupi prop menggunakan tambalan raster hitam atau poligon buatan yang menabrak kontur jari.
- Bentuk telapak tangan dan sambungan lengan asli harus tetap utuh 100%.

---

## 4. Palet Warna dan Latar Belakang

### 4.1. Warna Inti Karakter
- **Kontur Tinta & Siluet Utama:** `#000000` (Solid Black).
- **Bidang Isi Kulit & Detail Putih:** `#FFFFFF` (Solid White).
- **Aksen Perangkat Jam (Opsional):** `#F95A2B` (Coral) dengan outline hitam `#000000` dan garis indikator kuning `#FFBD12`.

### 4.2. Varian Latar Belakang (Background Styling)
1. **Latar Polos (Clean Off-White - Rekomendasi Utama Website):**
   - Menggunakan warna latar tunggal `#F8F6EF` (Off-white bersih).
   - Menghilangkan lingkaran warna, kotak panel, maupun garis pemisah buatan agar karakter membaur natural dengan sistem layout website.
2. **Latar Editorial Kontras (Untuk Media Promosi & Hero Banner):**
   - Menempatkan lingkaran tunggal berdiameter proporsional di belakang figur menggunakan warna kuning aksen `#FFBD12` atau koral `#F95A2B`.
   - Warna garis bingkai atau pembatas modul menggunakan `#00C6AE` (Teal) atau `#000000` (Black).

---

## 5. Aturan Penempatan Halaman (Placement Rules)

Penerapan ilustrasi karakter diatur secara tegas berdasarkan fungsi halaman pada website Satukelas Projects:

### 5.1. Halaman yang Diizinkan Memakai Karakter
Karakter dapat digunakan sebagai aksen penjelas identitas manusiawi pada bagian:
- **Homepage (`/`):** Pada panel samping Hero Section atau modul Call-to-Action (CTA) konsultasi.
- **About (`/about`):** Pada section profil tim kreatif, nilai kolaborasi, dan alur kerja di balik layar.
- **Services & Detail Layanan (`/services`, `/services/[slug]`):** Pada kartu pengantar alur kerja yearbook atau penjelasan langkah pemesanan.
- **Contact (`/contact`):** Sebagai ilustrasi pendamping formulir penawaran harga untuk menyambut calon klien.
- **Admin CMS (`/admin/*`):** Sebagai pemandu operasional tim internal (kartu ringkasan status di Dashboard, SOP follow-up di Leads, standar kurasi visual di Portofolio, transparansi spesifikasi di Layanan, panduan hotline di Settings, dan integrasi database di Setup Supabase).

### 5.2. Halaman dan Bagian yang DILARANG Menggunakan Karakter (Strict Photo-Led Area)
- **Portfolio Index (`/portfolio`) dan Portfolio Detail (`/portfolio/[slug]`):**
  - Halaman portofolio wajib **100% dipimpin oleh dokumentasi nyata (foto dan video asli)** karya Satukelas Projects.
  - Dilarang keras menggantikan foto buku tahunan fisik, dokumentasi wisuda, cuplikan video profil, atau demo scan AR nyata dengan ilustrasi karakter kartun.
  - Bukti fisik hasil karya sekolah harus selalu menjadi sorotan utama.
- **Katalog Konsep Pemotretan (`#home-concept-explorer` & Galeri Moodboard):**
  - Seluruh 22 katalog konsep pemotretan wajib **100% menampilkan foto fotografi editorial dan outdoor nyata**.
  - Dilarang keras mengganti foto model angkatan, foto wardrobe, referensi pose, atau thumbnail konsep dengan gambar ilustrasi karakter.
  - Ilustrasi karakter Open Peeps hanya diizinkan di modul pengantar eksternal (misal: persona *Presenting* pada banner pengantar skala sebelum masuk ke penjelajah konsep), bukan di dalam kartu atau galeri konsep itu sendiri.

---

## 6. Daftar Larangan Mutlak (Visual Don'ts)

1. **Dilarang Shading 3D atau Gradasi Halus:** Tidak boleh ada gradien warna, bayangan kabur (soft blur shadows), efek bevel, atau emboss.
2. **Dilarang Gaya Geometris Naif:** Tidak boleh menggambar figur dari bentuk dasar lingkaran dan balok kaku seperti gambaran anak sekolah dasar yang merusak estetika profesional brand.
3. **Dilarang Generative AI Raster Mentah:** Tidak boleh memasukkan gambar hasil text-to-image langsung yang menghasilkan tangan dengan 6 jari, pakaian kusut tak beraturan, atau mata asimetris yang menyeramkan.
4. **Dilarang Pemotongan Ekstrem (Clipping):** Tangan, siku, dan rambut tidak boleh terpotong tiba-tiba oleh batas komponen kecuali pada batas bawah pinggang kartu (bust framing).
5. **Dilarang Menyamarkan Karakter sebagai Foto Tim Asli:** Ilustrasi karakter adalah simbol peran kreatif, bukan pengganti foto profil nyata manajemen resmi perusahaan saat diperlukan rujukan formal.
