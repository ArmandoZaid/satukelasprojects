# UI/UX REQUIREMENTS & DESIGN SYSTEM SPECIFICATIONS
## Satukelas Projects — Company Profile & Admin CMS

---

## 1. Filosofi & Karakter Visual Desain

Website Satukelas Projects mengusung persona **"The Creative Cinematic Studio"**:
- **Modern & Sinematik:** Nuansa *dark mode* premium (`#0a0a0a` / `#171717`) yang memberikan kontras maksimal pada foto portofolio buku tahunan dan video dokumentasi.
- **Energetik & Berjiwa Muda (Gen Z Appeal):** Aksen warna *warm amber* dan *electric orange* mencerminkan semangat sekolah, kreativitas tanpa batas, dan teknologi masa kini.
- **Dapat Dipercaya & Berwibawa (Institutional Trust):** Tata letak grid yang rapi, tipografi presisi, dan ketiadaan elemen norak memberi keyakinan kepada kepala sekolah, yayasan, dan guru pendamping.

---

## 2. Palet Warna (Color System)

| Token Warna | Nilai HEX / CSS | Penggunaan Utama |
|---|---|---|
| **Background Primary** | `#0a0a0a` (`neutral-950`) | Latar belakang utama seluruh halaman |
| **Surface / Card** | `#171717` (`neutral-900`) | Kartu layanan, baris tabel, kartu portofolio |
| **Surface Elevated** | `#262626` (`neutral-800`) | Border kartu, input focus, hover background |
| **Border Subtle** | `rgba(38, 38, 38, 0.8)` | Garis pemisah section dan kartu |
| **Primary Accent** | `#f59e0b` (`amber-500`) | Tombol aksi utama, bintang rating, status aktif |
| **Primary Highlight** | `#fbbf24` (`amber-400`) | Teks sorotan, ikon bersinar, hover tombol |
| **Secondary Accent** | `#ea580c` (`orange-600`) | Gradasi warna hero, aksen AR spotlight |
| **Text Primary** | `#ffffff` / `#fafafa` | Judul, headline, teks tombol |
| **Text Secondary** | `#a3a3a3` (`neutral-400`) | Paragraf penjelasan, label info |
| **Status Emerald** | `#10b981` (`emerald-500`) | Badge Supabase terhubung, pesan sukses |
| **Status Rose** | `#e11d48` (`rose-600`) | Tombol hapus, notifikasi error |

---

## 3. Tipografi & Hierarki Font

Menggunakan font modern sans-serif bawaan Next.js (`Geist Sans` dengan fallback `Inter / system-ui`):
- **Hero Title (Display):** `font-black`, ukuran `40px` (mobile) hingga `72px` (desktop), *letter-spacing tight* (-0.03em).
- **Section Heading (H2):** `font-black`, ukuran `28px` hingga `48px`, warna putih bersih dengan aksen teks bergradasi.
- **Card Title (H3):** `font-bold`, ukuran `18px` hingga `24px`.
- **Body Text:** `font-normal` / `font-light`, ukuran `14px` hingga `16px`, *line-height* relaks (`1.6`).
- **Technical / Labels:** `font-mono`, ukuran `10px` hingga `12px`, uppercase untuk tahun dan kategori.

---

## 4. Spesifikasi Komponen UI (shadcn/ui Pattern)

### 4.1. Tombol (Buttons)
- **`default` (Amber CTA):** Latar belakang kuning amber menyala (`#f59e0b`), teks gelap pekat (`#0a0a0a`), `font-bold`, `rounded-xl`, bayangan halus kuning. Digunakan untuk tindakan konversi tinggi (*Chat WhatsApp, Simpan, Tambah*).
- **`outline`:** Latar belakang transparan dengan border `#3f3f46`, teks putih. Digunakan untuk aksi sekunder (*Lihat Portofolio, Batal*).
- **`ghost`:** Tanpa border, muncul latar belakang saat di-hover. Digunakan untuk navigasi dan CMS toggle.

### 4.2. Kartu (Cards)
- `rounded-2xl` atau `rounded-3xl` dengan efek *backdrop-blur* 8px.
- Border lembut `border-neutral-800/80` yang bertransisi menjadi `border-amber-500/40` saat kursor berada di atas kartu (*hover effect*).

### 4.3. Badges & Tags
- Kapsul `rounded-full` dengan padding `py-0.5 px-2.5`, teks ukuran `11px-12px`.
- Varian khusus **`amber`**: Background transparan 10% amber dengan border tipis dan teks kuning menyala untuk menandai fitur Augmented Reality (*Yearbook AR*).

---

## 5. Alur & Kebutuhan Antarmuka Per Halaman

### 5.1. Halaman Beranda (`/`)
1. **Sticky Header:** Transparan saat di puncak halaman, otomatis berubah menjadi kaca gelap (*backdrop-blur 12px*) saat di-scroll ke bawah. Memuat logo resmi Satukelas Projects, menu navigasi, dan tombol direct WA.
2. **Hero Section:** Headline visual kuat dengan ornamen gradasi glow di latar belakang. Dua tombol aksi: *"Konsultasi WhatsApp"* dan *"Lihat Portofolio"*. Disertai bilah kredibilitas: 100% Garansi Cetak, AR Ready, 4K Cinema, Skala Nasional.
3. **AR Feature Showcase:** Tampilan interaktif bingkai buku tahunan dengan mockup pemindaian AR smartphone. Dilengkapi poin keunggulan: video pesan kenangan hidup, tanpa download aplikasi berat, cetakan anti gores.
4. **Services Grid:** Kartu 3 kolom yang merangkum 5 layanan utama lengkap dengan foto cover sinematik dan daftar fasilitas.
5. **Portfolio Tabs:** Filter instan tanpa refresh halaman (*Semua, Buku Tahunan, Video Profile, After Movie, Wisuda*). Menampilkan thumbnail proyek dengan kartu sekolah.
6. **Alur Kerja (How We Work):** 4 langkah berurutan (*01 Temu Konsep $\rightarrow$ 02 Photoshoot $\rightarrow$ 03 Editing & AR $\rightarrow$ 04 Cetak & Distribusi*).
7. **Social Proof:** Deretan logo/nama sekolah mitra dan kartu testimoni dengan bintang ulasan serta foto asli siswa/guru.

### 5.2. Halaman Portofolio (`/portfolio` & `/portfolio/[slug]`)
- **Pencarian Real-Time:** Input pencarian instan untuk menemukan sekolah atau tema buku tahunan tertentu.
- **Halaman Rincian:** Gambar utama beresolusi tinggi, pilihan galeri thumbnail yang dapat diklik untuk berganti foto besar, status kepemilikan AR, tombol pemutar video showreel, serta kutipan umpan balik panitia sekolah.

### 5.3. Halaman Formulir Kontak (`/contact`)
- Formulir 2 kolom: sisi kiri berisi alamat studio Surabaya, nomor WA resmi, jam kerja, dan tautan Instagram/TikTok/Threads. Sisi kanan formulir pemesanan.
- Setelah formulir diserahkan, muncul dialog konfirmasi sukses disertai tombol instan untuk melanjutkan pesan yang sudah terisi otomatis ke WhatsApp tim representatif Satukelas.

### 5.4. Panel Admin CMS (`/admin/*`)
- **Tata Letak Dashboard:** Sidebar navigasi tetap di sebelah kiri dan bilah status di bagian atas yang menampilkan indikator status koneksi Supabase Cloud secara *live*.
- **Manajemen Portofolio:** Tabel data rapi dengan tombol aksi *Preview*, *Edit*, dan *Hapus*. Dilengkapi modal popup yang responsif untuk menambahkan atau memperbarui karya baru.
- **Kotak Masuk Leads:** Menampilkan nama panitia, asal sekolah, jumlah siswa, dan tanggal masuk. Dilengkapi *dropdown* pengubah status dan tombol **"Follow-up WhatsApp"** sekali klik.
- **Pengaturan Website:** Form intuitif untuk mengganti nomor telepon WhatsApp, tautan sosial media `@satukelasprojects`, dan teks beranda.
- **Wizard Supabase:** Dokumentasi langkah-demi-langkah dengan tombol **"Salin Script SQL" (1-klik)** untuk mempermudah administrator pemula.

---

## 6. Standar Responsivitas Mobile

- **Mobile (360px – 640px):** Menu navigasi berubah menjadi drawer hamburger yang mulus, padding section disesuaikan (`px-4 py-12`), grid tabel CMS dapat digeser secara horizontal (*overflow-x-auto*).
- **Tablet (641px – 1024px):** Grid 2 kolom, rasio foto adaptif.
- **Desktop (1024px+):** Grid 3–4 kolom, layout dashboard dengan sidebar lebar 256px.
