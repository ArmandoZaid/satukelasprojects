# Graph Report - satukelasprojects  (2026-10-15)

## Corpus Check
- 122 files · ~133,833 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 697 nodes · 2030 edges · 29 communities (25 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0415612c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- AdminFeedback.tsx
- (protected)/articles/page.tsx
- index.ts
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- compilerOptions
- 11. Route-specific public requirements
- yearbook-data.ts
- yearbook-management.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- 2. Design philosophy
- 3. Color system
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- 6. Layout and composition
- schema.sql
- data-service.ts
- server-content.ts
- member-auth.ts
- media-upload.ts
- 2.6. Entitas Buku Tahunan Privat Berbasis Sekolah
- next

## God Nodes (most connected - your core abstractions)
1. `next` - 48 edges
2. `CharacterPerson()` - 35 edges
3. `react` - 34 edges
4. `lucide-react` - 33 edges
5. `getSiteSettings()` - 31 edges
6. `isServerSupabaseConfigured()` - 28 edges
7. `vitest` - 26 edges
8. `Footer()` - 26 edges
9. `Button` - 26 edges
10. `Navbar()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `PortfolioDetailPage()` --calls--> `PortfolioDetailClient()`  [EXTRACTED]
  src/app/portfolio/[slug]/page.tsx → src/app/portfolio/[slug]/PortfolioDetailClient.tsx
- `ServiceDetailPage()` --calls--> `ServiceDetailClient()`  [EXTRACTED]
  src/app/services/[slug]/page.tsx → src/app/services/[slug]/ServiceDetailClient.tsx
- `mockDatabase()` --indirect_call--> `createAdminServiceClient()`  [INFERRED]
  src/lib/yearbook-management-cloud.test.ts → src/lib/supabase/server.ts
- `AdminArticlesPage()` --calls--> `addArticle()`  [EXTRACTED]
  src/app/admin/(protected)/articles/page.tsx → src/lib/data-service.ts
- `AdminArticlesPage()` --calls--> `deleteArticle()`  [EXTRACTED]
  src/app/admin/(protected)/articles/page.tsx → src/lib/data-service.ts

## Import Cycles
- None detected.

## Communities (29 total, 4 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.05
Nodes (40): eslintConfig, dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, react, react-dom (+32 more)

### Community 1 - "AdminFeedback.tsx"
Cohesion: 0.14
Nodes (19): ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer() (+11 more)

### Community 2 - "(protected)/articles/page.tsx"
Cohesion: 0.10
Nodes (42): clsx, tailwind-merge, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage() (+34 more)

### Community 3 - "index.ts"
Cohesion: 0.10
Nodes (51): lucide-react, react, AboutPage(), AdminDashboardPage(), SetupSupabasePage(), ArticlesPage(), metadata, ArticleDetailPage() (+43 more)

### Community 4 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.12
Nodes (16): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope) (+8 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "11. Route-specific public requirements"
Cohesion: 0.12
Nodes (16): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.1 Home (`/`), 11.2 Services index (`/services`), 11.3 Service detail (`/services/[slug]`), 11.4 Portfolio index (`/portfolio`) (+8 more)

### Community 7 - "yearbook-data.ts"
Cohesion: 0.08
Nodes (37): @gullabs/react-flipbook, FlipbookAdapter, FlipbookAdapterHandle, FlipbookAdapterProps, clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes() (+29 more)

### Community 8 - "yearbook-management.ts"
Cohesion: 0.08
Nodes (57): vitest, authenticateAdmin(), DELETE(), dynamic, GET(), PUT(), sanitizeMember(), authenticateAdmin() (+49 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "UI/UX Requirements and Design System"
Cohesion: 0.18
Nodes (11): 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 8. Interaction and motion (+3 more)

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

### Community 19 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.15
Nodes (9): 1. Diagram Relasi Entitas (Mermaid ERD), 3. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap) (+1 more)

### Community 20 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 21 - "schema.sql"
Cohesion: 0.22
Nodes (7): public.articles, public.homepage_content, public.leads, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "data-service.ts"
Cohesion: 0.16
Nodes (41): AdminBrandingPage(), emptyForm, LogoForm, AdminLeadsPage(), addArticle(), addPortfolioItem(), createLogo(), deleteArticle() (+33 more)

### Community 24 - "server-content.ts"
Cohesion: 0.08
Nodes (35): authorize(), fallbacks, GET(), isResourceName(), PUT(), ResourceName, dynamic, geistSans (+27 more)

### Community 25 - "member-auth.ts"
Cohesion: 0.09
Nodes (33): loginMemberAction(), logoutMemberAction(), MemberLoginState, initialState, MemberLoginForm(), MemberLoginPage(), metadata, dynamic (+25 more)

### Community 26 - "media-upload.ts"
Cohesion: 0.23
Nodes (12): formatFileSize(), getUploadValidationState(), UploadValidationState, ALLOWED_IMAGE_MIME_TYPES, detectImageBufferType(), getSafeFileExtension(), ImageValidationResult, MAX_UPLOAD_IMAGE_BYTES (+4 more)

### Community 27 - "2.6. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.15
Nodes (13): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Entitas Buku Tahunan Privat Berbasis Sekolah, 2. Kamus Data (Data Dictionary), Prosedur Transaksi Atomik (`public.admin_save_member`) (+5 more)

### Community 28 - "next"
Cohesion: 0.08
Nodes (42): nextConfig, next, @supabase/supabase-js, logoutAction(), metadata, loginAction(), LoginState, initialState (+34 more)

## Knowledge Gaps
- **239 isolated node(s):** `eslintConfig`, `name`, `version`, `private`, `dev` (+234 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 260 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `AdminFeedback.tsx`, `(protected)/articles/page.tsx`, `index.ts`, `yearbook-management.ts`, `data-service.ts`, `server-content.ts`, `member-auth.ts`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Why does `vitest` connect `yearbook-management.ts` to `package.json`, `AdminFeedback.tsx`, `yearbook-data.ts`, `data-service.ts`, `server-content.ts`, `member-auth.ts`, `media-upload.ts`, `next`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Why does `react` connect `index.ts` to `package.json`, `AdminFeedback.tsx`, `(protected)/articles/page.tsx`, `yearbook-data.ts`, `data-service.ts`, `member-auth.ts`, `next`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `name`, `version` to the rest of the system?**
  _239 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Should `AdminFeedback.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13538461538461538 - nodes in this community are weakly interconnected._
- **Should `(protected)/articles/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._