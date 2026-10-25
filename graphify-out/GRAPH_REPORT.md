# Graph Report - satukelasprojects  (2026-10-25)

## Corpus Check
- 228 files · ~215,715 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 1240 nodes · 3777 edges · 70 communities (56 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 57 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d1dac994`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- (protected)/portfolio/page.tsx
- schools.ts
- next
- compilerOptions
- catalog/[resource]/route.ts
- YearbookPagesEditor.tsx
- pdf/route.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- eslint.config.mjs
- YearbookRecord
- getPortfolio
- yearbook-management.ts
- schema.sql
- AdminFeedback.tsx
- public.admin_save_member
- yearbook-assets.ts
- FlipbookAdapter.tsx
- 2. Kamus Data (Data Dictionary)
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- yearbook-data.ts
- isServerSupabaseConfigured
- devDependencies
- dependencies
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- app/yearbooks/page.tsx
- scripts
- testimonial-stats.ts
- branding/page.tsx
- member-management.ts
- Satukelas Projects — Official Web & Admin CMS
- 11. Route-specific public requirements
- vitest
- getAdminIdentity
- index.ts
- cn
- Rilis Git → Supabase → Vercel
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- 2. Design philosophy
- 6. Layout and composition
- helpers/auth.ts
- 3. Color system
- impact-concept-data.ts
- testimonials/page.tsx
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- 3. Profil Pengguna & Persona (Target Audience)
- 4. Ruang Lingkup Produk (Product Scope)
- SchoolDialog
- 5. Typography
- 5. Kebutuhan Fungsional (Functional Requirements)
- yearbook-validation.ts
- YearbookReader.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 77 edges
2. `vitest` - 76 edges
3. `getAdminIdentity()` - 65 edges
4. `isServerSupabaseConfigured()` - 53 edges
5. `react` - 52 edges
6. `lucide-react` - 43 edges
7. `CharacterPerson()` - 38 edges
8. `createAdminServiceClient()` - 35 edges
9. `writeLocalContent()` - 32 edges
10. `getSiteSettings()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts
- `Tabel `yearbooks` (Metadata Otomatis dan PDF Buku Digital)` --references--> `YearbookRecord`  [INFERRED]
  docs/ERD.md → src/lib/yearbook-management.ts
- `Urutan rilis` --references--> `main()`  [INFERRED]
  docs/RELEASE_DEPLOYMENT.md → scripts/seed-3-yearbooks.ts
- `11.9b Admin digital yearbook management (`/admin/yearbooks`)` --references--> `SchoolDialog()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/admin/SchoolDialog.tsx

## Import Cycles
- None detected.

## Communities (70 total, 14 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.13
Nodes (14): name, private, version, clsx, happy-dom, @supabase/ssr, tailwind-merge, tailwindcss (+6 more)

### Community 1 - "data-service.ts"
Cohesion: 0.18
Nodes (35): AdminLeadsPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, addArticle(), addServiceItem(), deleteArticle(), deleteLead() (+27 more)

### Community 2 - "(protected)/portfolio/page.tsx"
Cohesion: 0.16
Nodes (26): AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage(), MemberData, YearbookSummary (+18 more)

### Community 3 - "schools.ts"
Cohesion: 0.13
Nodes (28): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+20 more)

### Community 4 - "next"
Cohesion: 0.13
Nodes (32): lucide-react, next, react, AboutPage(), SetupSupabasePage(), ArticlesPage(), metadata, ArticleDetailPage() (+24 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "catalog/[resource]/route.ts"
Cohesion: 0.05
Nodes (58): AdminPartnersPage(), Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate() (+50 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.16
Nodes (27): kinds, layouts, book, page, photo, UploadProps, uploadYearbookAsset(), YearbookAssetUpload() (+19 more)

### Community 8 - "pdf/route.ts"
Cohesion: 0.08
Nodes (39): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+31 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 15 - "YearbookRecord"
Cohesion: 0.42
Nodes (8): EditorProps, FlipbookAdapterProps, DemoYearbook, YearbookPage, YearbookCoverProps, YearbookPageViewProps, YearbookReaderProps, YearbookRecord

### Community 16 - "getPortfolio"
Cohesion: 0.21
Nodes (15): DataState(), defaultCategories, PortfolioPage(), INITIAL_PORTFOLIO_CATEGORIES, addPortfolioCategory(), addPortfolioItem(), deletePortfolioCategory(), getPortfolio() (+7 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.13
Nodes (29): main(), SAMPLE_YEARBOOKS, SampleBookDefinition, atomicRename(), getContentPath(), getDataDirectory(), hasLocalContent(), LocalContentName (+21 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "AdminFeedback.tsx"
Cohesion: 0.07
Nodes (39): logoutAction(), ProtectedAdminLayout(), AdminYearbooksPage(), { feedback }, school, AdminFeedbackAction, AdminFeedbackState, AdminNotification (+31 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.06
Nodes (58): dynamic, failure(), HEADERS, POST(), runtime, DELETE(), dynamic, GET() (+50 more)

### Community 30 - "FlipbookAdapter.tsx"
Cohesion: 0.16
Nodes (10): pdfjs-dist, FlipbookAdapter, openYearbookPdf(), mocks, PdfPageView(), MockDocument, MockElement, MockNode (+2 more)

### Community 35 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.20
Nodes (10): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), 2. Kategori Katalog Konsep (JSON konten Homepage) (+2 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.40
Nodes (9): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+1 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.29
Nodes (7): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 6. Kebutuhan Non-Fungsional (Non-Functional Requirements), PRODUCT REQUIREMENTS DOCUMENT (PRD), Website Company Profile & Admin CMS: Satukelas Projects

### Community 39 - "yearbook-data.ts"
Cohesion: 0.16
Nodes (11): react-dom, DEMO_YEARBOOKS, getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook, YearbookPagePhoto, YearbookPhoto (+3 more)

### Community 41 - "isServerSupabaseConfigured"
Cohesion: 0.10
Nodes (35): @supabase/supabase-js, dynamic, POST(), dynamic, GET(), dynamic, GET(), mocks (+27 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+4 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "app/yearbooks/page.tsx"
Cohesion: 0.06
Nodes (43): metadata, loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), generateMetadata(), dynamic (+35 more)

### Community 49 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 50 - "testimonial-stats.ts"
Cohesion: 0.50
Nodes (3): calculateTestimonialStats(), TestimonialStatItem, TestimonialStats

### Community 52 - "branding/page.tsx"
Cohesion: 0.51
Nodes (9): AdminBrandingPage(), emptyForm, LogoForm, createLogo(), deleteLogo(), getLogos(), saveSiteSettings(), setActiveLogo() (+1 more)

### Community 54 - "member-management.ts"
Cohesion: 0.07
Nodes (56): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+48 more)

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.22
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 60 - "11. Route-specific public requirements"
Cohesion: 0.09
Nodes (22): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+14 more)

### Community 61 - "vitest"
Cohesion: 0.11
Nodes (17): nextConfig, vitest, context, PNG, allowedExtensions, AssetContext, contentTypes, GET() (+9 more)

### Community 62 - "getAdminIdentity"
Cohesion: 0.28
Nodes (13): DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic, GET(), parseYear() (+5 more)

### Community 67 - "index.ts"
Cohesion: 0.09
Nodes (27): mocks, categories, categoryLabels, DataState(), serviceColors, mocks, PublicImpactConceptShowcase(), INITIAL_ARTICLES (+19 more)

### Community 68 - "cn"
Cohesion: 0.31
Nodes (9): Badge(), BadgeProps, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+1 more)

### Community 72 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.29
Nodes (6): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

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

### Community 83 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 86 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 87 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 89 - "impact-concept-data.ts"
Cohesion: 0.08
Nodes (32): @testing-library/react, AdminConceptsPage(), mocks, blank, conceptCategoryEndpoint, ConceptCategoryManager(), Props, ConceptFormModal() (+24 more)

### Community 91 - "testimonials/page.tsx"
Cohesion: 0.20
Nodes (17): AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData, DELETE(), dynamic, GET(), PUT(), dynamic (+9 more)

### Community 97 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.40
Nodes (5): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak CMS Mitra dan Konsep

### Community 99 - "3. Profil Pengguna & Persona (Target Audience)"
Cohesion: 0.50
Nodes (4): 3. Profil Pengguna & Persona (Target Audience), Persona A: Panitia Siswa / OSIS (Gen Z, 16-18 Tahun), Persona B: Guru Pendamping / Wakil Kepala Sekolah Kesiswaan (35-55 Tahun), Persona C: Administrator Internal Satukelas Projects

### Community 100 - "4. Ruang Lingkup Produk (Product Scope)"
Cohesion: 0.40
Nodes (5): 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), CMS Mitra dan Katalog Konsep

### Community 101 - "SchoolDialog"
Cohesion: 0.50
Nodes (3): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), SchoolDialog()

### Community 102 - "5. Typography"
Cohesion: 0.50
Nodes (4): 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography

### Community 103 - "5. Kebutuhan Fungsional (Functional Requirements)"
Cohesion: 0.50
Nodes (4): 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis, 5. Kebutuhan Fungsional (Functional Requirements)

### Community 106 - "yearbook-validation.ts"
Cohesion: 0.43
Nodes (7): kinds, layouts, privateAssetPath(), text(), validateYearbookImages(), validateYearbookPages(), YearbookValidationError

### Community 108 - "YearbookReader.tsx"
Cohesion: 0.16
Nodes (14): @gullabs/react-flipbook, FlipbookAdapterHandle, clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), ReaderErrorBoundary, ReaderErrorBoundaryProps (+6 more)

## Knowledge Gaps
- **394 isolated node(s):** `env`, `eslintConfig`, `name`, `version`, `private` (+389 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 473 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `(protected)/portfolio/page.tsx`, `schools.ts`, `next`, `catalog/[resource]/route.ts`, `YearbookPagesEditor.tsx`, `pdf/route.ts`, `getPortfolio`, `yearbook-management.ts`, `AdminFeedback.tsx`, `yearbook-assets.ts`, `FlipbookAdapter.tsx`, `yearbook-data.ts`, `isServerSupabaseConfigured`, `app/yearbooks/page.tsx`, `testimonial-stats.ts`, `member-management.ts`, `getAdminIdentity`, `index.ts`, `impact-concept-data.ts`, `testimonials/page.tsx`, `YearbookReader.tsx`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `package.json`, `data-service.ts`, `(protected)/portfolio/page.tsx`, `schools.ts`, `index.ts`, `catalog/[resource]/route.ts`, `pdf/route.ts`, `isServerSupabaseConfigured`, `app/yearbooks/page.tsx`, `getPortfolio`, `branding/page.tsx`, `AdminFeedback.tsx`, `member-management.ts`, `impact-concept-data.ts`, `yearbook-assets.ts`, `testimonials/page.tsx`, `vitest`, `getAdminIdentity`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Why does `11. Route-specific public requirements` connect `11. Route-specific public requirements` to `UI/UX Requirements and Design System`, `SchoolDialog`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `getAdminIdentity()` (e.g. with `Kontrak CMS Mitra dan Konsep` and `members/route.test.ts`) actually correct?**
  _`getAdminIdentity()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `isServerSupabaseConfigured()` (e.g. with `auth-session.test.ts` and `mockSupabaseUser()`) actually correct?**
  _`isServerSupabaseConfigured()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `env`, `eslintConfig`, `name` to the rest of the system?**
  _394 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._