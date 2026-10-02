# UI/UX REQUIREMENTS & DESIGN SYSTEM SPECIFICATIONS
## Satukelas Projects — Style: Retro Neo-Brutalism

---

## 1. Filosofi & Konsep Visual: Retro Neo-Brutalism

Arah visual baru Satukelas Projects mengadopsi gaya **Retro Neo-Brutalism**:
- **Nostalgia Masa Sekolah (Retro Aesthetic):** Mengambil inspirasi dari majalah zine tahun 90-an/2000-an, album foto fisik, stiker angkatan, dan poster pensi indie.
- **Neo-Brutalism DNA:** 
  - Garis tepi tegas hitam solid (`border-2` atau `border-3 border-black`).
  - Bayangan jatuh geometris tanpa blur (*hard offset drop shadows*, misalnya `box-shadow: 4px 4px 0px #000` hingga `8px 8px 0px #000`).
  - Efek tombol taktil fisik (*tactile press*): saat diklik atau di-hover, elemen berpindah posisi diagonal ke arah bayangan (`translate-x-1 translate-y-1 shadow-none`).
  - Lencana bergaya stiker tempel (*sticker badges*), pita pengumuman (*marquee tape*), dan stempel stempel retro miring (*rotated stamps*).
- **Kombinasi Gen Z & Kredibilitas Sekolah:** Visualnya sangat keren, otentik, dan *stand out* bagi panitia siswa, namun tetap terstruktur rapi, bersih, dan mudah dibaca oleh para guru serta kepala sekolah.

---

## 2. Palet Warna Retro (Retro Color Palette)

| Token Warna | Nilai HEX / Tailwind | Fungsi & Penggunaan |
|---|---|---|
| **Canvas / Background** | `#FDFBF7` (`bg-[#FDFBF7]`) | Latar belakang dasar kertas krem hangat (*warm cream paper*) |
| **Canvas Dark / Contrast** | `#121212` (`neutral-950`) | Tinta hitam solid untuk teks utama, border tebal, & hard shadow |
| **Retro Mustard Yellow** | `#FACC15` (`bg-amber-400 / yellow-400`) | Warna utama tombol CTA, stiker sorotan, badge Yearbook AR |
| **Retro Burnt Tangerine** | `#FB923C` (`bg-orange-400`) | Aksen pendukung, kartu After Movie, elemen marquee |
| **Retro Mint Sage** | `#86EFAC` (`bg-emerald-300`) | Kartu Video Profile Sekolah, indikator status online/berhasil |
| **Retro Electric Lilac** | `#C084FC` (`bg-purple-300`) | Kartu Wisuda & Live Streaming, tag kategori pensi |
| **Retro Bubblegum Pink** | `#F472B6` (`bg-pink-300`) | Kartu Merchandise & School Branding, badge promo |
| **Card / Surface Cream** | `#FFFFFF` | Latar kartu putih bersih dengan border hitam pekat dan shadow keras |
| **Muted Surface** | `#F5F2EA` | Background sub-section, bilah filter, & footer |

---

## 3. Tipografi & Gaya Huruf

- **Headline Display (Hero & Judul Section):**
  - Sans-Serif tebal ekstra berani (`font-black`), *all-caps* atau *title-case* berbobot tinggi.
  - Sering kali dipadukan dengan *highlight marker box* (kotak warna retro di belakang kata kunci) atau teks miring (*italicized punchline*).
- **Body Text:**
  - `font-medium`, ukuran `15px–16px`, warna `#18181b` (hitam arang dengan kontras tinggi terhadap latar krem).
- **Sticker & Badges:**
  - `font-bold` / `font-black`, `uppercase`, `tracking-wider`, sering diposisikan dengan rotasi sedikit miring (`-rotate-1` atau `rotate-2`) menyerupai stiker vinyl tempel.

---

## 4. Spesifikasi Komponen Neo-Brutalism (Design Tokens)

### 4.1. Tombol (Buttons)
- **Border:** `border-2 border-black` solid.
- **Corner Radius:** `rounded-xl` atau `rounded-2xl` (Neo-brutalism modern/friendly).
- **Shadow:** `shadow-[4px_4px_0px_0px_#000]`.
- **Interaksi Hover / Active:**
  - `hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]`
  - `active:translate-x-[4px] active:translate-y-[4px] active:shadow-none`
- **Warna Varian:**
  - *Primary:* Kuning Mustard (`#FACC15`)
  - *Secondary:* Putih (`#FFFFFF`) dengan teks hitam
  - *Orange:* Oranye Retro (`#FB923C`)

### 4.2. Kartu (Cards)
- `bg-white border-2 border-black rounded-2xl p-6 shadow-[6px_6px_0px_0px_#000]`.
- Efek Hover: `hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_#000] transition-all`.
- Kartu fitur dapat memiliki pita label di sudut (*corner tag*) seperti stempel inspeksi fisik.

### 4.3. Lencana & Tag (Sticker Badges)
- `border-2 border-black font-black uppercase text-xs px-3 py-1 rounded-full shadow-[2px_2px_0px_0px_#000]`.
- Varian AR: Berlatar `#FACC15` dengan ikon kamera/smartphone dan rotasi playful `rotate-[-2deg]`.

### 4.4. Input & Form (Neo-Inputs)
- `bg-white border-2 border-black rounded-xl px-4 py-3 text-sm text-black placeholder:text-neutral-500 shadow-[3px_3px_0px_0px_#000] focus:outline-none focus:bg-amber-50 focus:shadow-[4px_4px_0px_0px_#000]`.

---

## 5. Rincian Antarmuka Halaman Publik & Admin

### 5.1. Beranda (`/`)
1. **Marquee Running Tape (Atas):** Pita teks bergerak warna kuning mustard dengan teks hitam tebal: `YEARBOOK AR ★ VIDEO PROFILE SINEMATIK ★ AFTER MOVIE PENSI ★ WISUDA STREAMING ★ SURABAYA BASED`.
2. **Navbar:** Kotak melayang dengan latar putih, `border-2 border-black shadow-[4px_4px_0px_0px_#000]`, logo Satukelas Projects dengan stempel retro *"EST. 2024"*.
3. **Hero Section:**
   - Headline bergaya editorial majalah retro dengan balok warna kuning di belakang teks utama.
   - Tombol CTA berbentuk fisik tebal: *"Tanya WhatsApp"* & *"Lihat Portofolio"*.
   - Badge stempel: *"100% GARANSI CETAK"*, *"READY AUGMENTED REALITY"*, *"DRONE 4K KELAS CINEMA"*.
4. **Spotlight Yearbook AR:**
   - Ilustrasi interaktif mockup smartphone scan buku dengan garis tepi tebal dan hard shadow.
   - Poin keunggulan disajikan seperti stiker catatan tempel (*sticky notes*).
5. **Services Grid:** Kartu-kartu beraneka warna pastel retro (Mustard, Mint, Lilac, Pink, Orange) dengan border hitam 2px dan drop shadow 6px.
6. **Portofolio Showcase:** Tab kategori berbentuk tombol stempel yang aktif dengan bayangan kontras.
7. **Testimoni & Logo Sekolah:** Kartu ulasan bergaya kutipan majalah sekolah retro dengan avatar berbingkai tebal.

### 5.2. Admin CMS Dashboard (`/admin/*`)
- Sidebar putih/krem dengan border hitam pemisah yang tegas dan menu tombol neo-brutalism.
- Tabel data portofolio dengan header warna mustard dan baris bergaris batas hitam tipis namun tegas.
- Modal tambah/edit portofolio dengan tombol aksi bergaya taktil.
- Wizard integrasi Supabase dengan balok kode hitam dan tombol salin script yang responsif.

---

## 6. Standar Responsivitas & Performa

- Seluruh efek bayangan neo-brutalism diimplementasikan menggunakan class Tailwind `shadow-[...px]` murni tanpa dependensi library berat, sehingga menjaga kecepatan muat halaman (*load time*) di bawah 1 detik.
- Pada layar mobile, offset bayangan sedikit diperhalus (`shadow-[4px_4px_0px_#000]`) agar tetap proporsional dan tidak memotong lebar layar smartphone (360px+).
