# Graph Report - satukelasprojects  (2026-10-24)

## Corpus Check
- 261 files · ~286,471 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 3, .css 3, .ico 2)

## Summary
- 1533 nodes · 4118 edges · 94 communities (77 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6702942c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- 5. Kebutuhan per screen
- (protected)/portfolio/page.tsx
- schools.ts
- data-service.ts
- compilerOptions
- catalog/[resource]/route.ts
- YearbookPagesEditor.tsx
- pdf/route.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- ref_react
- yearbook-management.ts
- eslint.config.mjs
- PRD — Satukelas Marketing CRM
- crm-app.tsx
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- member-management.ts
- yearbook-assets.ts
- isServerSupabaseConfigured
- content/[resource]/route.ts
- writeLocalContent
- yearbook-reader-model.ts
- YearbookReader.tsx
- ERD — Satukelas Marketing CRM
- parsePartners
- marketing/package.json
- 2. Kamus Data (Data Dictionary)
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- yearbook-data.ts
- PartnersManager.tsx
- app/yearbooks/page.tsx
- devDependencies
- dependencies
- 4. Kamus data
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- 6. Model domain dan aturan bisnis
- scripts
- 4. Batas produk dan arsitektur
- 2. Dasar kebutuhan dan batas bukti
- compilerOptions
- ref_next
- ref_vitest
- components.json
- Satukelas Projects — Official Web & Admin CMS
- 11. Route-specific public requirements
- [...asset]/route.ts
- AdminHeader.tsx
- devDependencies
- Satukelas Projects — Marketing Landing & CRM Admin Preview
- dependencies
- scripts
- AdminFeedback.tsx
- cn
- AdminImageInput.tsx
- Rilis Git → Supabase → Vercel
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- ref_playwright_test
- 2. Design philosophy
- helpers/auth.ts
- 6. Layout and composition
- marketing/postcss.config.mjs
- PROVENANCE.md
- 3. Color system
- marketing/AGENTS.md
- ConceptsManager.tsx
- PdfPageView.test.tsx
- admin/login/page.tsx
- PortfolioVideoPlayer.tsx
- ReaderErrorBoundary.tsx
- start.mjs
- catalog/[resource]/route.test.ts
- PartnersManager.test.tsx
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- AdminMembersPage
- 3. Profil Pengguna & Persona (Target Audience)
- 4. Ruang Lingkup Produk (Product Scope)
- SchoolDialog
- 5. Typography

## God Nodes (most connected - your core abstractions)
1. `getAdminIdentity()` - 65 edges
2. `isServerSupabaseConfigured()` - 50 edges
3. `lucide-react` - 43 edges
4. `CharacterPerson()` - 38 edges
5. `writeLocalContent()` - 32 edges
6. `createAdminServiceClient()` - 32 edges
7. `getSiteSettings()` - 31 edges
8. `Button` - 30 edges
9. `readLocalContent()` - 29 edges
10. `isSupabaseConfigured()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Status implementasi lokal v0.5 — historis frontend publik` --references--> `Button()`  [INFERRED]
  docs/marketing/ERD.md → apps/marketing/src/components/ui/button.tsx
- `Status implementasi lokal v0.5 — historis frontend publik` --references--> `Button()`  [INFERRED]
  docs/marketing/PRD.md → apps/marketing/src/components/ui/button.tsx
- `Status implementasi lokal v0.5 — historis frontend publik` --references--> `Button()`  [INFERRED]
  docs/marketing/UI_UX_REQUIREMENTS.md → apps/marketing/src/components/ui/button.tsx
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (94 total, 17 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.09
Nodes (21): clsx, eslint, eslint-config-next, next, @playwright/test, react, react-dom, tailwind-merge (+13 more)

### Community 1 - "5. Kebutuhan per screen"
Cohesion: 0.04
Nodes (48): 10.1 Fixture uji desain — sintetis, bukan data bisnis, 10.2 Acceptance desain, 10.3 Urutan deliverable desain berikutnya, 10. QA desain, review, dan handoff, 1.1 Otoritas visual, 1.2 Prinsip yang dapat diuji, 1.3 Anti-goals, 1. Brief dan prinsip pengalaman (+40 more)

### Community 2 - "(protected)/portfolio/page.tsx"
Cohesion: 0.25
Nodes (19): AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminBrandingPage(), AdminHomepagePage(), AdminPortfolioPage(), AdminServicesPage() (+11 more)

### Community 3 - "schools.ts"
Cohesion: 0.14
Nodes (28): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+20 more)

### Community 4 - "data-service.ts"
Cohesion: 0.05
Nodes (119): AboutPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, DELETE(), dynamic, GET(), PUT() (+111 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "catalog/[resource]/route.ts"
Cohesion: 0.21
Nodes (16): Context, DELETE(), dynamic, GET(), isResource(), mutate(), POST(), PUT() (+8 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.21
Nodes (22): kinds, layouts, UploadProps, uploadYearbookAsset(), YearbookAssetUpload(), YearbookPagesEditor(), addPage(), addPagePhoto() (+14 more)

### Community 8 - "pdf/route.ts"
Cohesion: 0.09
Nodes (40): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+32 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 16 - "ref_react"
Cohesion: 0.14
Nodes (20): lucide-react, emptyForm, LogoForm, AdminLeadsPage(), MemberData, YearbookSummary, AdminSettingsPage(), SetupSupabasePage() (+12 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.12
Nodes (40): main(), SAMPLE_YEARBOOKS, SampleBookDefinition, DELETE(), dynamic, GET(), parseYear(), PUT() (+32 more)

### Community 19 - "PRD — Satukelas Marketing CRM"
Cohesion: 0.11
Nodes (19): 10. Non-functional requirements dan release gates, 11. Rencana pengembangan berbasis gate, 12. Traceability dan QA minimum, 13. Decision register — belum disetujui, 14. Definition of Done dokumen dan produk, 1. Ringkasan produk, 3.1 Masalah yang diselesaikan, 3.2 Sasaran rilis awal (+11 more)

### Community 20 - "crm-app.tsx"
Cohesion: 0.08
Nodes (46): dynamic, metadata, PreviewLayout(), Badge(), CrmApp(), activityList(), opportunityTable(), submit() (+38 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.16
Nodes (19): AdminYearbooksPage(), { feedback }, school, buildPdfUploadFormData(), deleteYearbookCover(), deleteYearbookRecord(), FileValidationResult, filterYearbooksBySchool() (+11 more)

### Community 25 - "member-management.ts"
Cohesion: 0.06
Nodes (63): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+55 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.05
Nodes (55): dynamic, POST(), dynamic, failure(), HEADERS, POST(), runtime, DELETE() (+47 more)

### Community 27 - "isServerSupabaseConfigured"
Cohesion: 0.15
Nodes (24): @supabase/supabase-js, logoutAction(), dynamic, GET(), mocks, AdminIdentity, getSessionSecret(), getSupabaseAdminIdentity() (+16 more)

### Community 28 - "content/[resource]/route.ts"
Cohesion: 0.33
Nodes (11): authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName(), PUT(), ResourceName (+3 more)

### Community 29 - "writeLocalContent"
Cohesion: 0.16
Nodes (13): context, PNG, atomicRename(), getContentPath(), getDataDirectory(), hasLocalContent(), LocalContentName, writeLocalContent() (+5 more)

### Community 30 - "yearbook-reader-model.ts"
Cohesion: 0.30
Nodes (10): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), getYearbookBySlug(), getYearbookPageCount(), getYearbookPageOptions(), ReaderSource (+2 more)

### Community 31 - "YearbookReader.tsx"
Cohesion: 0.19
Nodes (13): @gullabs/react-flipbook, pdfjs-dist, EditorProps, FlipbookAdapter, FlipbookAdapterHandle, FlipbookAdapterProps, openYearbookPdf(), mocks (+5 more)

### Community 32 - "ERD — Satukelas Marketing CRM"
Cohesion: 0.12
Nodes (16): 10. Security, retensi, dan backup, 11. Checklist verifikasi implementasi nanti, 1.1 Batas data landing rekrutmen publik: MKT-FR-019 / MKT-S13, 1. Prinsip dan konvensi, 2. Diagram relasi inti — P0, 3. Referensi, seed, dan kardinalitas, 5. Entitas P1 — belum masuk migration MVP, 6.1 Matriks tahap (+8 more)

### Community 33 - "parsePartners"
Cohesion: 0.40
Nodes (6): PartnerLogo(), PartnersSection(), PartnersSectionProps, PublicPartnersSection(), parsePartners(), PartnerItem

### Community 34 - "marketing/package.json"
Cohesion: 0.09
Nodes (22): engines, node, clsx, eslint, eslint-config-next, next, @playwright/test, react (+14 more)

### Community 35 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.25
Nodes (8): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), Daftar mitra publik terkurasi (JSON konten Homepage)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.40
Nodes (9): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+1 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.20
Nodes (10): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5. Kebutuhan Fungsional (Functional Requirements), 6. Kebutuhan Non-Fungsional (Non-Functional Requirements) (+2 more)

### Community 39 - "yearbook-data.ts"
Cohesion: 0.12
Nodes (15): book, page, photo, DEMO_YEARBOOKS, getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook (+7 more)

### Community 40 - "PartnersManager.tsx"
Cohesion: 0.46
Nodes (6): AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), validatePartnerDraft()

### Community 41 - "app/yearbooks/page.tsx"
Cohesion: 0.09
Nodes (30): dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), generateMetadata(), ServiceDetailPage(), dynamic (+22 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+4 more)

### Community 46 - "4. Kamus data"
Cohesion: 0.20
Nodes (10): 4.1 Auth dan membership, 4.2 schools, 4.3 school_contacts, 4.4 opportunities, 4.5 activities, 4.6 follow_up_tasks, 4.7 opportunity_stage_history, 4.8 audit_events (+2 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "6. Model domain dan aturan bisnis"
Cohesion: 0.33
Nodes (6): 6.1 Sekolah dan kontak, 6.2 Peluang dan nilai, 6.3 Tahap dan transisi, 6.4 Aktivitas dan tugas follow-up, 6.5 Pengarsipan dan concurrency, 6. Model domain dan aturan bisnis

### Community 49 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, marketing:build, marketing:dev, marketing:start, marketing:test (+2 more)

### Community 50 - "4. Batas produk dan arsitektur"
Cohesion: 0.40
Nodes (5): 4.1 In scope P0 — rilis MVP, 4.2 P1 — setelah fondasi stabil, 4.3 Out of scope, 4.4 Batas aplikasi dan deployment, 4. Batas produk dan arsitektur

### Community 52 - "2. Dasar kebutuhan dan batas bukti"
Cohesion: 0.50
Nodes (4): 2.1 Sumber terverifikasi, 2.2 Temuan kualitas data, 2.3 Kebutuhan yang sudah disampaikan pengguna, 2. Dasar kebutuhan dan batas bukti

### Community 55 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 56 - "ref_next"
Cohesion: 0.07
Nodes (28): nextConfig, ErrorPage(), geist, metadata, dynamic, metadata, TeamAccessPage(), NotFound() (+20 more)

### Community 57 - "ref_vitest"
Cohesion: 0.16
Nodes (13): @testing-library/react, dynamic, GET(), mocks, CONCEPT_CATEGORIES, CONCEPT_ITEMS, IMPACT_METRICS, MetricInfo (+5 more)

### Community 58 - "components.json"
Cohesion: 0.12
Nodes (15): aliases, components, hooks, lib, ui, utils, rsc, $schema (+7 more)

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.22
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 60 - "11. Route-specific public requirements"
Cohesion: 0.10
Nodes (21): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+13 more)

### Community 61 - "[...asset]/route.ts"
Cohesion: 0.22
Nodes (9): nextConfig, allowedExtensions, AssetContext, contentTypes, GET(), notFound(), runtime, load() (+1 more)

### Community 62 - "AdminHeader.tsx"
Cohesion: 0.39
Nodes (4): ProtectedAdminLayout(), adminHeaderLayout, AdminHeader(), AdminSidebar()

### Community 63 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, @axe-core/playwright, eslint, eslint-config-next, @playwright/test, tailwindcss, @tailwindcss/postcss, @types/node (+4 more)

### Community 64 - "Satukelas Projects — Marketing Landing & CRM Admin Preview"
Cohesion: 0.25
Nodes (7): 1. Website Publik (Landing Kemitraan Marketing), 2. Admin CRM Preview (v0.6), Batas dan Karakteristik Preview, Halaman dan Akses, Menjalankan secara lokal, Satukelas Projects — Marketing Landing & CRM Admin Preview, Verifikasi dan Pengujian Kualitas

### Community 65 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, class-variance-authority, clsx, next, @radix-ui/react-slot, react, react-dom, tailwind-merge

### Community 66 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, start, test, test:e2e, typecheck

### Community 67 - "AdminFeedback.tsx"
Cohesion: 0.19
Nodes (15): AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer(), success (+7 more)

### Community 68 - "cn"
Cohesion: 0.27
Nodes (9): Badge(), BadgeProps, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+1 more)

### Community 71 - "AdminImageInput.tsx"
Cohesion: 0.27
Nodes (9): formatFileSize(), getUploadValidationState(), UploadValidationState, AdminGalleryUploader(), AdminGalleryUploaderProps, AdminImageInputProps, addGalleryImage(), moveGalleryImage() (+1 more)

### Community 72 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.33
Nodes (5): Audit 22 Oktober 2026, Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.25
Nodes (8): 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 8. Interaction and motion, 9. Accessibility requirements, CMS Mitra & Katalog Konsep, Satukelas Projects: Contra Wireframe Kit Inspired Public Website, UI/UX Requirements and Design System

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 80 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 81 - "helpers/auth.ts"
Cohesion: 0.38
Nodes (3): env, getAdminCookieValue(), loginAsAdmin()

### Community 83 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 87 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 89 - "ConceptsManager.tsx"
Cohesion: 0.27
Nodes (10): AdminConceptsPage(), CATEGORY_LABEL_MAP, ConceptFormModal(), ConceptFormModalProps, ConceptsManager(), load(), emptyForm, FormValues (+2 more)

### Community 90 - "PdfPageView.test.tsx"
Cohesion: 0.24
Nodes (6): PdfPageView(), MockDocument, MockElement, MockNode, setupDOM(), getPdfCanvasScale()

### Community 91 - "admin/login/page.tsx"
Cohesion: 0.38
Nodes (6): loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), getSafeAdminRedirect()

### Community 92 - "PortfolioVideoPlayer.tsx"
Cohesion: 0.33
Nodes (5): ConceptDetails(), PortfolioVideoPlayer(), PortfolioVideoPlayerProps, parseVideoEmbed(), VideoEmbedInfo

### Community 93 - "ReaderErrorBoundary.tsx"
Cohesion: 0.29
Nodes (3): ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState

### Community 94 - "start.mjs"
Cohesion: 0.33
Nodes (3): output, root, server

### Community 95 - "catalog/[resource]/route.test.ts"
Cohesion: 0.33
Nodes (3): concept, mocks, partner

### Community 96 - "PartnersManager.test.tsx"
Cohesion: 0.33
Nodes (3): feedback, fetchMock, partner

### Community 97 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.40
Nodes (5): 1. Diagram Relasi Entitas (Mermaid ERD), 3. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak CMS Mitra dan Konsep

### Community 99 - "3. Profil Pengguna & Persona (Target Audience)"
Cohesion: 0.50
Nodes (4): 3. Profil Pengguna & Persona (Target Audience), Persona A: Panitia Siswa / OSIS (Gen Z, 16-18 Tahun), Persona B: Guru Pendamping / Wakil Kepala Sekolah Kesiswaan (35-55 Tahun), Persona C: Administrator Internal Satukelas Projects

### Community 100 - "4. Ruang Lingkup Produk (Product Scope)"
Cohesion: 0.50
Nodes (4): 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), CMS Mitra dan Katalog Konsep

### Community 101 - "SchoolDialog"
Cohesion: 0.50
Nodes (3): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), SchoolDialog()

### Community 102 - "5. Typography"
Cohesion: 0.50
Nodes (4): 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography

## Knowledge Gaps
- **588 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+583 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 671 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Button()` connect `ref_next` to `ERD — Satukelas Marketing CRM`, `5. Kebutuhan per screen`, `PRD — Satukelas Marketing CRM`?**
  _High betweenness centrality (0.169) - this node is a cross-community bridge._
- **Why does `11. Route-specific public requirements` connect `11. Route-specific public requirements` to `UI/UX Requirements and Design System`, `SchoolDialog`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Why does `getAdminIdentity()` connect `yearbook-management.ts` to `ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY`, `schools.ts`, `data-service.ts`, `catalog/[resource]/route.ts`, `pdf/route.ts`, `isServerSupabaseConfigured`, `member-management.ts`, `yearbook-assets.ts`, `admin/login/page.tsx`, `content/[resource]/route.ts`, `writeLocalContent`, `AdminHeader.tsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `getAdminIdentity()` (e.g. with `Kontrak CMS Mitra dan Konsep` and `members/route.test.ts`) actually correct?**
  _`getAdminIdentity()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `isServerSupabaseConfigured()` (e.g. with `auth-session.test.ts` and `mockSupabaseUser()`) actually correct?**
  _`isServerSupabaseConfigured()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _588 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._