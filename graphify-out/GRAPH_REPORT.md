# Graph Report - satukelasprojects  (2026-10-24)

## Corpus Check
- 228 files · ~208,185 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 1237 nodes · 3774 edges · 79 communities (63 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 57 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `10b9e530`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- (protected)/page.tsx
- react
- schools.ts
- next
- compilerOptions
- catalog/[resource]/route.ts
- YearbookPagesEditor.tsx
- yearbook-pdf.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- pdf/route.ts
- app/yearbooks/page.tsx
- data-service.ts
- yearbook-management.ts
- ConceptsManager.test.tsx
- getServerArticles
- schema.sql
- AdminFeedback.tsx
- public.admin_save_member
- services/[slug]/page.tsx
- yearbook-assets.ts
- content/[resource]/route.ts
- FlipbookAdapter.tsx
- parsePartners
- 2. Kamus Data (Data Dictionary)
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- yearbook-data.ts
- index.ts
- isServerSupabaseConfigured
- devDependencies
- dependencies
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- seo.ts
- scripts
- vitest
- branding/page.tsx
- member-management.ts
- Satukelas Projects — Official Web & Admin CMS
- 11. Route-specific public requirements
- [...asset]/route.ts
- getAdminIdentity
- server-content.ts
- cn
- YearbookPage
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- 2. Design philosophy
- 6. Layout and composition
- lib/auth.ts
- 3. Color system
- impact-concept-data.ts
- testimonials/page.tsx
- video-embed.ts
- admin/layout.tsx
- catalog/[resource]/route.test.ts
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
- `11.9b Admin digital yearbook management (`/admin/yearbooks`)` --references--> `SchoolDialog()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/admin/SchoolDialog.tsx
- `11.9c Dynamic school management modal and lifecycle (`SchoolDialog`)` --references--> `slugifySchoolName()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/lib/schools-shared.ts

## Import Cycles
- None detected.

## Communities (79 total, 16 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.12
Nodes (15): eslintConfig, name, private, version, eslint, eslint-config-next, happy-dom, @supabase/ssr (+7 more)

### Community 1 - "(protected)/page.tsx"
Cohesion: 0.23
Nodes (24): AdminLeadsPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, addServiceItem(), deleteArticle(), deleteLead(), deleteServiceItem() (+16 more)

### Community 2 - "react"
Cohesion: 0.13
Nodes (30): react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage(), MemberData (+22 more)

### Community 3 - "schools.ts"
Cohesion: 0.12
Nodes (29): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+21 more)

### Community 4 - "next"
Cohesion: 0.11
Nodes (40): lucide-react, next, AboutPage(), ArticlesPage(), metadata, ArticleDetailPage(), ContactPage(), Field() (+32 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "catalog/[resource]/route.ts"
Cohesion: 0.23
Nodes (20): Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate(), POST() (+12 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.21
Nodes (22): kinds, layouts, UploadProps, uploadYearbookAsset(), YearbookAssetUpload(), YearbookPagesEditor(), addPage(), addPagePhoto() (+14 more)

### Community 8 - "yearbook-pdf.ts"
Cohesion: 0.13
Nodes (28): pdf-lib, dynamic, GET(), HEADERS, notFound(), runtime, cleanOriginalName(), deleteYearbookPdf() (+20 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "pdf/route.ts"
Cohesion: 0.17
Nodes (11): ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime, book (+3 more)

### Community 15 - "app/yearbooks/page.tsx"
Cohesion: 0.21
Nodes (13): dynamic, Feature(), metadata, YearbooksPage(), EditorProps, YearbookPdfUploadProps, FlipbookAdapterProps, DemoYearbook (+5 more)

### Community 16 - "data-service.ts"
Cohesion: 0.22
Nodes (21): AdminPortfolioPage(), DataState(), defaultCategories, PortfolioPage(), addPortfolioCategory(), addPortfolioItem(), deletePortfolioCategory(), deletePortfolioItem() (+13 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.14
Nodes (25): context, PNG, hasLocalContent(), createAdminServiceClient(), covers, draft, cloudBook, DatabaseResult (+17 more)

### Community 18 - "ConceptsManager.test.tsx"
Cohesion: 0.20
Nodes (8): AdminConceptsPage(), ConceptCategoryManager(), ConceptFormModal(), ConceptsManager(), load(), loadCatalog(), json(), stubCatalog()

### Community 19 - "getServerArticles"
Cohesion: 0.48
Nodes (4): robots(), sitemap(), getServerArticles(), getServerPortfolio()

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "AdminFeedback.tsx"
Cohesion: 0.09
Nodes (36): ProtectedAdminLayout(), AdminYearbooksPage(), { feedback }, school, AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType (+28 more)

### Community 25 - "services/[slug]/page.tsx"
Cohesion: 0.47
Nodes (4): generateMetadata(), ServiceDetailPage(), mocks, getServerServiceBySlug()

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.06
Nodes (60): dynamic, POST(), dynamic, failure(), HEADERS, POST(), runtime, DELETE() (+52 more)

### Community 28 - "content/[resource]/route.ts"
Cohesion: 0.19
Nodes (13): authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName(), PUT(), ResourceName (+5 more)

### Community 30 - "FlipbookAdapter.tsx"
Cohesion: 0.14
Nodes (12): @gullabs/react-flipbook, pdfjs-dist, FlipbookAdapter, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), MockDocument (+4 more)

### Community 33 - "parsePartners"
Cohesion: 0.22
Nodes (14): AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), validatePartnerDraft(), PartnerLogo(), PartnersSection() (+6 more)

### Community 35 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.22
Nodes (9): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), 2. Kategori Katalog Konsep (JSON konten Homepage) (+1 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.40
Nodes (9): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+1 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.29
Nodes (7): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 6. Kebutuhan Non-Fungsional (Non-Functional Requirements), PRODUCT REQUIREMENTS DOCUMENT (PRD), Website Company Profile & Admin CMS: Satukelas Projects

### Community 39 - "yearbook-data.ts"
Cohesion: 0.11
Nodes (17): react-dom, book, page, photo, DEMO_YEARBOOKS, getYearbookBySlug(), getYearbookBySlugForMember(), getYearbooksForMember() (+9 more)

### Community 40 - "index.ts"
Cohesion: 0.31
Nodes (8): Article, ConceptCategory, CrewProfileItem, CtaTopicItem, HomePageContent, PortfolioItem, SeoFields, StandardCategoryType

### Community 41 - "isServerSupabaseConfigured"
Cohesion: 0.16
Nodes (19): @supabase/supabase-js, dynamic, GET(), dynamic, GET(), mocks, mockSupabaseUser(), atomicRename() (+11 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+4 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "seo.ts"
Cohesion: 0.15
Nodes (15): generateMetadata(), dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), absoluteUrl(), buildSeoMetadata() (+7 more)

### Community 49 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 50 - "vitest"
Cohesion: 0.12
Nodes (11): @testing-library/react, vitest, { feedback }, Form(), feedback, fetchMock, partner, adminHeaderLayout (+3 more)

### Community 52 - "branding/page.tsx"
Cohesion: 0.51
Nodes (9): AdminBrandingPage(), emptyForm, LogoForm, createLogo(), deleteLogo(), getLogos(), saveSiteSettings(), setActiveLogo() (+1 more)

### Community 54 - "member-management.ts"
Cohesion: 0.05
Nodes (69): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+61 more)

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.22
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 60 - "11. Route-specific public requirements"
Cohesion: 0.09
Nodes (22): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+14 more)

### Community 61 - "[...asset]/route.ts"
Cohesion: 0.22
Nodes (9): nextConfig, allowedExtensions, AssetContext, contentTypes, GET(), notFound(), runtime, load() (+1 more)

### Community 62 - "getAdminIdentity"
Cohesion: 0.28
Nodes (13): DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic, GET(), parseYear() (+5 more)

### Community 67 - "server-content.ts"
Cohesion: 0.19
Nodes (14): mocks, INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LEADS, INITIAL_LOGOS, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS (+6 more)

### Community 68 - "cn"
Cohesion: 0.22
Nodes (11): clsx, tailwind-merge, Badge(), BadgeProps, Card(), CardContent(), CardDescription(), CardFooter() (+3 more)

### Community 72 - "YearbookPage"
Cohesion: 0.15
Nodes (12): Audit 22 Oktober 2026, Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis, main(), SAMPLE_YEARBOOKS, SampleBookDefinition (+4 more)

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

### Community 86 - "lib/auth.ts"
Cohesion: 0.09
Nodes (23): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test, logoutAction(), loginAction(), LoginState, initialState (+15 more)

### Community 87 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 89 - "impact-concept-data.ts"
Cohesion: 0.14
Nodes (21): mocks, blank, conceptCategoryEndpoint, Props, ConceptFormModalProps, emptyForm, FormValues, CONCEPT_CATEGORIES (+13 more)

### Community 91 - "testimonials/page.tsx"
Cohesion: 0.20
Nodes (17): AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData, DELETE(), dynamic, GET(), PUT(), dynamic (+9 more)

### Community 95 - "catalog/[resource]/route.test.ts"
Cohesion: 0.29
Nodes (4): cloud(), concept, mocks, partner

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

### Community 103 - "5. Kebutuhan Fungsional (Functional Requirements)"
Cohesion: 0.50
Nodes (4): 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis, 5. Kebutuhan Fungsional (Functional Requirements)

### Community 106 - "yearbook-validation.ts"
Cohesion: 0.43
Nodes (7): kinds, layouts, privateAssetPath(), text(), validateYearbookImages(), validateYearbookPages(), YearbookValidationError

### Community 108 - "YearbookReader.tsx"
Cohesion: 0.20
Nodes (12): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState, getYearbookPageCount() (+4 more)

## Knowledge Gaps
- **391 isolated node(s):** `env`, `eslintConfig`, `name`, `version`, `private` (+386 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 470 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `react`, `schools.ts`, `next`, `catalog/[resource]/route.ts`, `YearbookPagesEditor.tsx`, `yearbook-pdf.ts`, `pdf/route.ts`, `data-service.ts`, `yearbook-management.ts`, `ConceptsManager.test.tsx`, `getServerArticles`, `AdminFeedback.tsx`, `services/[slug]/page.tsx`, `yearbook-assets.ts`, `content/[resource]/route.ts`, `FlipbookAdapter.tsx`, `parsePartners`, `yearbook-data.ts`, `isServerSupabaseConfigured`, `seo.ts`, `member-management.ts`, `[...asset]/route.ts`, `getAdminIdentity`, `server-content.ts`, `lib/auth.ts`, `impact-concept-data.ts`, `testimonials/page.tsx`, `video-embed.ts`, `catalog/[resource]/route.test.ts`, `YearbookReader.tsx`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `package.json`, `(protected)/page.tsx`, `react`, `schools.ts`, `catalog/[resource]/route.ts`, `yearbook-pdf.ts`, `pdf/route.ts`, `app/yearbooks/page.tsx`, `data-service.ts`, `yearbook-management.ts`, `getServerArticles`, `AdminFeedback.tsx`, `services/[slug]/page.tsx`, `yearbook-assets.ts`, `content/[resource]/route.ts`, `parsePartners`, `isServerSupabaseConfigured`, `seo.ts`, `branding/page.tsx`, `member-management.ts`, `[...asset]/route.ts`, `getAdminIdentity`, `lib/auth.ts`, `impact-concept-data.ts`, `testimonials/page.tsx`, `admin/layout.tsx`, `catalog/[resource]/route.test.ts`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Why does `11. Route-specific public requirements` connect `11. Route-specific public requirements` to `UI/UX Requirements and Design System`, `SchoolDialog`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `getAdminIdentity()` (e.g. with `Kontrak CMS Mitra dan Konsep` and `members/route.test.ts`) actually correct?**
  _`getAdminIdentity()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `isServerSupabaseConfigured()` (e.g. with `auth-session.test.ts` and `mockSupabaseUser()`) actually correct?**
  _`isServerSupabaseConfigured()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `env`, `eslintConfig`, `name` to the rest of the system?**
  _391 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._