# Graph Report - satukelasprojects  (2026-10-15)

## Corpus Check
- 137 files · ~144,575 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 805 nodes · 2383 edges · 29 communities (24 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `91b3a8aa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- AdminFeedback.tsx
- react
- next
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- compilerOptions
- 11. Route-specific public requirements
- YearbookPagesEditor.tsx
- member-management.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- 2. Design philosophy
- 3. Color system
- Satukelas Projects — Official Web & Admin CMS
- 2. Kamus Data (Data Dictionary)
- schema.sql
- data-service.ts
- yearbooks/login/actions.ts
- yearbook-assets.ts
- 2.6. Entitas Buku Tahunan Privat Berbasis Sekolah
- yearbook-management.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 53 edges
2. `getAdminIdentity()` - 37 edges
3. `react` - 35 edges
4. `CharacterPerson()` - 35 edges
5. `vitest` - 34 edges
6. `lucide-react` - 33 edges
7. `getSiteSettings()` - 31 edges
8. `isServerSupabaseConfigured()` - 31 edges
9. `Footer()` - 26 edges
10. `Button` - 26 edges

## Surprising Connections (you probably didn't know these)
- `11.9 Private school-scoped yearbook catalog, member login, and reader (`/yearbooks`, `/yearbooks/login`, `/yearbooks/[slug]`)` --references--> `notFound()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/app/api/yearbooks/[id]/assets/[filename]/route.ts
- `mockCloud()` --indirect_call--> `createAdminServiceClient()`  [INFERRED]
  src/lib/yearbook-assets.test.ts → src/lib/supabase/server.ts
- `signInMember()` --indirect_call--> `getAdminIdentity()`  [INFERRED]
  src/app/api/yearbooks/[id]/assets/[filename]/route.test.ts → src/lib/auth.ts
- `mockDatabase()` --indirect_call--> `createAdminServiceClient()`  [INFERRED]
  src/lib/yearbook-management-cloud.test.ts → src/lib/supabase/server.ts
- `AboutPage()` --calls--> `CharacterPerson()`  [EXTRACTED]
  src/app/about/page.tsx → src/components/visual/CharacterPerson.tsx

## Import Cycles
- None detected.

## Communities (29 total, 5 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.05
Nodes (39): eslintConfig, dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, react, react-dom (+31 more)

### Community 1 - "AdminFeedback.tsx"
Cohesion: 0.12
Nodes (20): logoutAction(), ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState (+12 more)

### Community 2 - "react"
Cohesion: 0.10
Nodes (48): clsx, react, tailwind-merge, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminBrandingPage() (+40 more)

### Community 3 - "next"
Cohesion: 0.05
Nodes (85): lucide-react, next, AboutPage(), metadata, fallbacks, ResourceName, ArticlesPage(), metadata (+77 more)

### Community 4 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.12
Nodes (16): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope) (+8 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "11. Route-specific public requirements"
Cohesion: 0.13
Nodes (15): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.1 Home (`/`), 11.2 Services index (`/services`), 11.3 Service detail (`/services/[slug]`), 11.4 Portfolio index (`/portfolio`) (+7 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.05
Nodes (72): @gullabs/react-flipbook, react-dom, PRESET_ACCENTS, PRESET_PAPERS, PRESET_SECONDARIES, slugify(), EditorProps, kinds (+64 more)

### Community 8 - "member-management.ts"
Cohesion: 0.07
Nodes (50): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+42 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "UI/UX Requirements and Design System"
Cohesion: 0.13
Nodes (15): 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 6.1 Global structure (+7 more)

### Community 15 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 16 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 17 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 18 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 19 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.25
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 20 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.18
Nodes (10): 1. Diagram Relasi Entitas (Mermaid ERD), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2. Kamus Data (Data Dictionary), 3. Matriks Keamanan Baris (Row Level Security - RLS) (+2 more)

### Community 21 - "schema.sql"
Cohesion: 0.22
Nodes (7): public.articles, public.homepage_content, public.leads, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "data-service.ts"
Cohesion: 0.16
Nodes (39): AdminLeadsPage(), AdminDashboardPage(), addArticle(), addPortfolioItem(), createLogo(), deleteArticle(), deleteLead(), deleteLogo() (+31 more)

### Community 25 - "yearbooks/login/actions.ts"
Cohesion: 0.15
Nodes (18): loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), loginMemberAction(), logoutMemberAction(), MemberLoginState (+10 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.06
Nodes (45): 11.9 Private school-scoped yearbook catalog, member login, and reader (`/yearbooks`, `/yearbooks/login`, `/yearbooks/[slug]`), dynamic, POST(), dynamic, failure(), HEADERS, POST(), runtime (+37 more)

### Community 27 - "2.6. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.25
Nodes (8): 2.6. Entitas Buku Tahunan Privat Berbasis Sekolah, Aset Privat dan Struktur Halaman, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation), Tabel `member_yearbook_assignments` (Relasi Assignment Buku per Member), Tabel `members` (Akun Siswa/Anggota Terdaftar), Tabel `schools` (Daftar Sekolah Mitra), Tabel `yearbooks` (Metadata dan Halaman Buku Digital)

### Community 28 - "yearbook-management.ts"
Cohesion: 0.06
Nodes (75): nextConfig, @supabase/supabase-js, vitest, authorize(), GET(), isResourceName(), PUT(), context (+67 more)

## Knowledge Gaps
- **276 isolated node(s):** `eslintConfig`, `name`, `version`, `private`, `dev` (+271 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 308 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `AdminFeedback.tsx`, `react`, `YearbookPagesEditor.tsx`, `member-management.ts`, `yearbooks/login/actions.ts`, `yearbook-assets.ts`, `yearbook-management.ts`?**
  _High betweenness centrality (0.236) - this node is a cross-community bridge._
- **Why does `11. Route-specific public requirements` connect `11. Route-specific public requirements` to `yearbook-assets.ts`, `UI/UX Requirements and Design System`?**
  _High betweenness centrality (0.203) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `getAdminIdentity()` (e.g. with `members/route.test.ts` and `authorization.test.ts`) actually correct?**
  _`getAdminIdentity()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `eslintConfig`, `name`, `version` to the rest of the system?**
  _276 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Should `AdminFeedback.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1206896551724138 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.09803921568627451 - nodes in this community are weakly interconnected._