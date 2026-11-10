# Satukelas Projects — Official Web & Admin CMS

Website Company Profile resmi dan Content Management System (CMS) mandiri untuk **Satukelas Projects** (`@satukelasprojects`), vendor kreatif spesialis Buku Tahunan Sekolah (AR), Video Profile Sinematik, Dokumentasi Wisuda, dan After Movie berbasis di Surabaya, Indonesia.

---

## 🚀 Tech Stack
- **Framework:** [Next.js](https://nextjs.org/) (App Router, React 19)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) pattern + [Lucide Icons](https://lucide.dev/)
- **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL + RLS + Storage)
- **Local Fallback:** Seamless Dual-State (Local storage + cloud sync)

---

## 📚 Dokumentasi Proyek
Seluruh blueprint spesifikasi telah didokumentasikan secara lengkap pada folder [`/docs`](./docs/):
1. [**PRD (Product Requirements Document)**](./docs/PRD.md): Latar belakang brand, target persona siswa & guru, fitur fungsional, dan matriks prioritas.
2. [**ERD & Data Dictionary**](./docs/ERD.md): Diagram relasi entitas Mermaid, kamus data tabel (`services`, `portfolio`, `leads`, `settings`), dan aturan RLS Supabase.
3. [**UI/UX Requirements**](./docs/UI_UX_REQUIREMENTS.md): Karakter visual sinematik dark mode, palet warna, tipografi, dan spesifikasi antarmuka per halaman.

---

## 🛠️ Cara Menjalankan Proyek Lokal

1. **Jalankan development server:**
   ```bash
   npm run dev
   ```

2. **Buka di browser:**
   - Website Publik: [http://localhost:3000](http://localhost:3000)
   - Panel Admin CMS: [http://localhost:3000/admin](http://localhost:3000/admin)
   - Panduan Setup Supabase 1-Klik: [http://localhost:3000/admin/setup-supabase](http://localhost:3000/admin/setup-supabase)

---

## 🗄️ Setup Database Supabase (Opsional/Saat Siap)
1. Buat project baru gratis di [supabase.com](https://supabase.com) (Region Singapore).
2. Di menu **SQL Editor**, jalankan skrip dari [`src/lib/supabase/schema.sql`](./src/lib/supabase/schema.sql) (atau klik tombol **Salin Script SQL** di halaman `/admin/setup-supabase`).
3. Masukkan Project URL dan Anon Key ke file `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Website otomatis beralih dari mode demo lokal ke Supabase PostgreSQL cloud secara *real-time*.

---

## 🚀 Deployment
- Production URL: [https://yearbooksurabaya.com](https://yearbooksurabaya.com)
- Deployed with Dokploy (Docker Swarm) & Traefik.

