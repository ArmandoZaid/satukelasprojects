# Graph Report - satukelasprojects  (2026-10-26)

## Corpus Check
- 233 files · ~218,294 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 1267 nodes · 3839 edges · 68 communities (53 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 58 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b8575bae`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- react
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
- vitest
- yearbook-management.ts
- impact-concept-data.ts
- seo.ts
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- parsePartners
- yearbook-assets.ts
- API Publik Konten Satukelas Projects
- FlipbookAdapter.tsx
- content/[resource]/route.test.ts
- PortfolioVideoPlayer.tsx
- getServerArticles
- PartnersManager.test.tsx
- admin/layout.tsx
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- yearbook-data.ts
- isServerSupabaseConfigured
- devDependencies
- dependencies
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- member-auth.ts
- scripts
- app/page.tsx
- member-management.ts
- Satukelas Projects — Official Web & Admin CMS
- [...asset]/route.ts
- index.ts
- Rilis Git → Supabase → Vercel
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- 2. Design philosophy
- 6. Layout and composition
- 3. Color system
- ConceptsManager.tsx
- getAdminIdentity
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- 4. Ruang Lingkup Produk (Product Scope)
- YearbookReader.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 79 edges
2. `vitest` - 78 edges
3. `getAdminIdentity()` - 65 edges
4. `isServerSupabaseConfigured()` - 57 edges
5. `react` - 52 edges
6. `lucide-react` - 43 edges
7. `CharacterPerson()` - 38 edges
8. `readLocalContent()` - 35 edges
9. `createAdminServiceClient()` - 35 edges
10. `writeLocalContent()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts
- `4. Data kosong dan kegagalan` --references--> `readLocalContent()`  [INFERRED]
  docs/PUBLIC_CONTENT_API.md → src/lib/local-content-store.ts
- `Tabel `yearbooks` (Metadata Otomatis dan PDF Buku Digital)` --references--> `YearbookRecord`  [INFERRED]
  docs/ERD.md → src/lib/yearbook-management.ts
- `Urutan rilis` --references--> `main()`  [INFERRED]
  docs/RELEASE_DEPLOYMENT.md → scripts/seed-3-yearbooks.ts

## Import Cycles
- None detected.

## Communities (68 total, 15 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.13
Nodes (14): name, private, version, clsx, happy-dom, @supabase/ssr, tailwind-merge, tailwindcss (+6 more)

### Community 1 - "data-service.ts"
Cohesion: 0.15
Nodes (43): AdminBrandingPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, INITIAL_PORTFOLIO_CATEGORIES, addPortfolioCategory(), addPortfolioItem(), createLogo() (+35 more)

### Community 2 - "react"
Cohesion: 0.05
Nodes (82): lucide-react, react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), emptyForm, LogoForm (+74 more)

### Community 3 - "schools.ts"
Cohesion: 0.22
Nodes (15): writeLocalContent(), assertMutationSucceeded(), createSchool(), deleteSchool(), getSchoolByIdAsync(), getSchools(), CreateSchoolInput, DEFAULT_SCHOOLS (+7 more)

### Community 4 - "next"
Cohesion: 0.17
Nodes (26): next, AboutPage(), ArticlesPage(), metadata, ArticleDetailPage(), generateMetadata(), ContactPage(), Field() (+18 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "catalog/[resource]/route.ts"
Cohesion: 0.25
Nodes (19): Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate(), POST() (+11 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.24
Nodes (20): kinds, layouts, UploadProps, YearbookPagesEditor(), addPage(), addPagePhoto(), duplicatePage(), isCoverPage() (+12 more)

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
Cohesion: 0.18
Nodes (13): SAMPLE_YEARBOOKS, SampleBookDefinition, EditorProps, FlipbookAdapterProps, DemoYearbook, YearbookPage, YearbookCoverProps, book (+5 more)

### Community 16 - "vitest"
Cohesion: 0.13
Nodes (17): vitest, atomicRename(), getContentPath(), getDataDirectory(), hasLocalContent(), LocalContentName, authenticateMemberCredentials(), { cookiesMock, cookieGet } (+9 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.14
Nodes (33): main(), DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic, GET() (+25 more)

### Community 18 - "impact-concept-data.ts"
Cohesion: 0.15
Nodes (16): @testing-library/react, dynamic, GET(), mocks, json(), stubCatalog(), CONCEPT_CATEGORIES, CONCEPT_ITEMS (+8 more)

### Community 19 - "seo.ts"
Cohesion: 0.14
Nodes (17): dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), generateMetadata(), ServiceDetailPage(), absoluteUrl() (+9 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.06
Nodes (44): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+36 more)

### Community 25 - "parsePartners"
Cohesion: 0.22
Nodes (13): AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), validatePartnerDraft(), PartnerLogo(), PartnersSection() (+5 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.05
Nodes (58): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test, dynamic, POST(), dynamic, failure() (+50 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.14
Nodes (14): 1. Ringkasan kontrak, 2. Field publik, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, API Publik Konten Satukelas Projects, `GET /api/concepts` (+6 more)

### Community 30 - "FlipbookAdapter.tsx"
Cohesion: 0.14
Nodes (11): @gullabs/react-flipbook, pdfjs-dist, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), MockDocument, MockElement (+3 more)

### Community 31 - "content/[resource]/route.test.ts"
Cohesion: 0.15
Nodes (7): cloud(), concept, mocks, partner, categories, items, mocks

### Community 32 - "PortfolioVideoPlayer.tsx"
Cohesion: 0.33
Nodes (5): ConceptDetails(), PortfolioVideoPlayer(), PortfolioVideoPlayerProps, parseVideoEmbed(), VideoEmbedInfo

### Community 33 - "getServerArticles"
Cohesion: 0.48
Nodes (4): robots(), sitemap(), getServerArticles(), getServerPortfolio()

### Community 34 - "PartnersManager.test.tsx"
Cohesion: 0.33
Nodes (3): feedback, fetchMock, partner

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.40
Nodes (9): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+1 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.13
Nodes (15): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis (+7 more)

### Community 39 - "yearbook-data.ts"
Cohesion: 0.12
Nodes (16): react-dom, book, page, photo, uploadYearbookAsset(), YearbookAssetUpload(), DEMO_YEARBOOKS, getYearbookBySlug() (+8 more)

### Community 41 - "isServerSupabaseConfigured"
Cohesion: 0.15
Nodes (23): @supabase/supabase-js, writeHomepageContent(), authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName() (+15 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+4 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.09
Nodes (22): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, 2. Kamus Data (Data Dictionary) (+14 more)

### Community 48 - "member-auth.ts"
Cohesion: 0.07
Nodes (43): cookieState, load(), PNG, signInMember(), cookieState, load(), PDF_MAGIC, signInMember() (+35 more)

### Community 49 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 50 - "app/page.tsx"
Cohesion: 0.22
Nodes (9): categories, categoryLabels, DataState(), HomePage(), serviceColors, PublicPartnersSection(), calculateTestimonialStats(), TestimonialStatItem (+1 more)

### Community 54 - "member-management.ts"
Cohesion: 0.11
Nodes (35): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+27 more)

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.24
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 61 - "[...asset]/route.ts"
Cohesion: 0.22
Nodes (9): nextConfig, allowedExtensions, AssetContext, contentTypes, GET(), notFound(), runtime, load() (+1 more)

### Community 67 - "index.ts"
Cohesion: 0.10
Nodes (33): dynamic, GET(), mocks, dynamic, GET(), mocks, mocks, mocks (+25 more)

### Community 72 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.29
Nodes (6): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.15
Nodes (13): 11.10. Public content API consumption, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography (+5 more)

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

### Community 87 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 89 - "ConceptsManager.tsx"
Cohesion: 0.18
Nodes (15): AdminConceptsPage(), blank, conceptCategoryEndpoint, ConceptCategoryManager(), Props, ConceptFormModal(), ConceptFormModalProps, ConceptsManager() (+7 more)

### Community 91 - "getAdminIdentity"
Cohesion: 0.07
Nodes (50): logoutAction(), loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), AdminTestimonialsPage(), EMPTY_FORM (+42 more)

### Community 97 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.33
Nodes (6): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak Baca API Publik Layanan dan Testimoni, Kontrak CMS Mitra dan Konsep

### Community 100 - "4. Ruang Lingkup Produk (Product Scope)"
Cohesion: 0.40
Nodes (5): 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), CMS Mitra dan Katalog Konsep

### Community 108 - "YearbookReader.tsx"
Cohesion: 0.19
Nodes (13): FlipbookAdapter, clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState (+5 more)

## Knowledge Gaps
- **410 isolated node(s):** `env`, `eslintConfig`, `name`, `version`, `private` (+405 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 489 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `react`, `schools.ts`, `catalog/[resource]/route.ts`, `YearbookPagesEditor.tsx`, `pdf/route.ts`, `YearbookRecord`, `yearbook-management.ts`, `impact-concept-data.ts`, `seo.ts`, `(protected)/yearbooks/page.tsx`, `parsePartners`, `yearbook-assets.ts`, `FlipbookAdapter.tsx`, `content/[resource]/route.test.ts`, `PortfolioVideoPlayer.tsx`, `getServerArticles`, `PartnersManager.test.tsx`, `yearbook-data.ts`, `isServerSupabaseConfigured`, `member-auth.ts`, `app/page.tsx`, `member-management.ts`, `[...asset]/route.ts`, `index.ts`, `getAdminIdentity`, `YearbookReader.tsx`?**
  _High betweenness centrality (0.195) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `package.json`, `data-service.ts`, `react`, `catalog/[resource]/route.ts`, `pdf/route.ts`, `yearbook-management.ts`, `impact-concept-data.ts`, `seo.ts`, `(protected)/yearbooks/page.tsx`, `parsePartners`, `yearbook-assets.ts`, `content/[resource]/route.test.ts`, `getServerArticles`, `admin/layout.tsx`, `isServerSupabaseConfigured`, `member-auth.ts`, `app/page.tsx`, `member-management.ts`, `[...asset]/route.ts`, `index.ts`, `getAdminIdentity`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Why does `11. Route-specific public requirements` connect `(protected)/yearbooks/page.tsx` to `UI/UX Requirements and Design System`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `getAdminIdentity()` (e.g. with `Kontrak CMS Mitra dan Konsep` and `members/route.test.ts`) actually correct?**
  _`getAdminIdentity()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `isServerSupabaseConfigured()` (e.g. with `auth-session.test.ts` and `mockSupabaseUser()`) actually correct?**
  _`isServerSupabaseConfigured()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `env`, `eslintConfig`, `name` to the rest of the system?**
  _410 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._