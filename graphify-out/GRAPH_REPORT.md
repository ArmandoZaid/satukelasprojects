# Graph Report - satukelasprojects  (2026-10-20)

## Corpus Check
- 199 files · ~246,884 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 1195 nodes · 3402 edges · 78 communities (62 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1a6aa7bd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- 5. Kebutuhan per screen
- data-service.ts
- schools.ts
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- compilerOptions
- member-auth.ts
- YearbookPagesEditor.tsx
- yearbook-pdf.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- lib/auth.ts
- pdf/route.ts
- PRD — Satukelas Marketing CRM
- members/route.test.ts
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- member-management.ts
- yearbook-assets.ts
- AdminHeader.tsx
- vitest
- yearbook-management.ts
- YearbookReader.tsx
- FlipbookAdapter.tsx
- ERD — Satukelas Marketing CRM
- isServerSupabaseConfigured
- [resource]/route.ts
- 5. Typography
- 6. Layout and composition
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- yearbook-data.ts
- YearbookPagesEditor.test.tsx
- YearbookRecord
- devDependencies
- dependencies
- 4. Kamus data
- Satukelas Projects — Official Web & Admin CMS
- 6. Model domain dan aturan bisnis
- scripts
- 4. Batas produk dan arsitektur
- 2. Dasar kebutuhan dan batas bukti
- eslint.config.mjs
- 5. Aturan Penempatan Halaman (Placement Rules)
- helpers/auth.ts
- seo.ts
- ImpactConceptShowcase.tsx
- supabase-mutation-result.ts
- app/yearbooks/page.tsx
- media-upload.ts
- next
- 2. Kamus Data (Data Dictionary)
- cn
- yearbook-assets.test.ts
- testimonial-stats.ts
- upload/route.ts
- [...asset]/route.ts
- 3. Profil Pengguna & Persona (Target Audience)
- 2. Design philosophy
- server.ts
- assets/route.test.ts
- articles/[slug]/page.tsx
- members/schools-ui.test.tsx
- seo-routes.test.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 71 edges
2. `getAdminIdentity()` - 61 edges
3. `vitest` - 59 edges
4. `isServerSupabaseConfigured()` - 46 edges
5. `react` - 45 edges
6. `lucide-react` - 40 edges
7. `CharacterPerson()` - 38 edges
8. `getSiteSettings()` - 31 edges
9. `Button` - 30 edges
10. `isSupabaseConfigured()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Tabel `yearbooks` (Metadata Otomatis dan PDF Buku Digital)` --references--> `YearbookRecord`  [INFERRED]
  docs/ERD.md → src/lib/yearbook-management.ts
- `11.9b Admin digital yearbook management (`/admin/yearbooks`)` --references--> `SchoolDialog()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/admin/SchoolDialog.tsx
- `11.9c Dynamic school management modal and lifecycle (`SchoolDialog`)` --references--> `slugifySchoolName()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/lib/schools-shared.ts
- `11.9c Dynamic school management modal and lifecycle (`SchoolDialog`)` --references--> `SchoolDialog()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/admin/SchoolDialog.tsx

## Import Cycles
- None detected.

## Communities (78 total, 16 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.14
Nodes (13): name, private, version, clsx, happy-dom, tailwind-merge, tailwindcss, @tailwindcss/postcss (+5 more)

### Community 1 - "5. Kebutuhan per screen"
Cohesion: 0.04
Nodes (45): 10.1 Fixture uji desain — sintetis, bukan data bisnis, 10.2 Acceptance desain, 10.3 Urutan deliverable desain berikutnya, 10. QA desain, review, dan handoff, 1.1 Otoritas visual, 1.2 Prinsip yang dapat diuji, 1.3 Anti-goals, 1. Brief dan prinsip pengalaman (+37 more)

### Community 2 - "data-service.ts"
Cohesion: 0.05
Nodes (140): lucide-react, react, AboutPage(), AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminBrandingPage() (+132 more)

### Community 3 - "schools.ts"
Cohesion: 0.13
Nodes (31): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+23 more)

### Community 4 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "member-auth.ts"
Cohesion: 0.16
Nodes (17): cookieState, PNG, signInMember(), cookieState, PDF_MAGIC, signInMember(), getMemberSecret(), DEMO_MEMBERS (+9 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.24
Nodes (20): kinds, layouts, UploadProps, YearbookPagesEditor(), addPage(), addPagePhoto(), duplicatePage(), isCoverPage() (+12 more)

### Community 8 - "yearbook-pdf.ts"
Cohesion: 0.14
Nodes (25): pdf-lib, dynamic, GET(), HEADERS, notFound(), runtime, load(), cleanOriginalName() (+17 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.12
Nodes (17): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+9 more)

### Community 14 - "UI/UX Requirements and Design System"
Cohesion: 0.18
Nodes (11): 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system, 8. Interaction and motion (+3 more)

### Community 15 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 16 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 17 - "lib/auth.ts"
Cohesion: 0.25
Nodes (12): logoutAction(), AdminIdentity, getSessionSecret(), getSupabaseAdminIdentity(), isLocalAdminConfigured(), safeSecretEqual(), signInAdmin(), signLocalSession() (+4 more)

### Community 18 - "pdf/route.ts"
Cohesion: 0.14
Nodes (14): ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime, book (+6 more)

### Community 19 - "PRD — Satukelas Marketing CRM"
Cohesion: 0.12
Nodes (17): 10. Non-functional requirements dan release gates, 11. Rencana pengembangan berbasis gate, 12. Traceability dan QA minimum, 13. Decision register — belum disetujui, 14. Definition of Done dokumen dan produk, 1. Ringkasan produk, 3.1 Masalah yang diselesaikan, 3.2 Sasaran rilis awal (+9 more)

### Community 20 - "members/route.test.ts"
Cohesion: 0.18
Nodes (11): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), createInput, member, mocks (+3 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.07
Nodes (41): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+33 more)

### Community 25 - "member-management.ts"
Cohesion: 0.17
Nodes (25): dynamic, GET(), POST(), sanitizeMember(), authenticateMemberCredentials(), assertLocalYearbookAssignments(), assertUniqueMemberEmail(), createInput (+17 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.11
Nodes (35): dynamic, failure(), HEADERS, POST(), runtime, DELETE(), dynamic, GET() (+27 more)

### Community 27 - "AdminHeader.tsx"
Cohesion: 0.15
Nodes (14): ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer() (+6 more)

### Community 28 - "vitest"
Cohesion: 0.13
Nodes (19): nextConfig, vitest, packageRoot, mockDelete, mockRedirect, mockSet, atomicRename(), getContentPath() (+11 more)

### Community 29 - "yearbook-management.ts"
Cohesion: 0.13
Nodes (33): DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic, GET(), parseYear() (+25 more)

### Community 30 - "YearbookReader.tsx"
Cohesion: 0.19
Nodes (13): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState, DEMO_YEARBOOKS (+5 more)

### Community 31 - "FlipbookAdapter.tsx"
Cohesion: 0.14
Nodes (12): @gullabs/react-flipbook, pdfjs-dist, FlipbookAdapter, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), MockDocument (+4 more)

### Community 32 - "ERD — Satukelas Marketing CRM"
Cohesion: 0.14
Nodes (14): 10. Security, retensi, dan backup, 11. Checklist verifikasi implementasi nanti, 1.1 Batas data landing rekrutmen publik: MKT-FR-019 / MKT-S13, 1. Prinsip dan konvensi, 2. Diagram relasi inti — P0, 3. Referensi, seed, dan kardinalitas, 5. Entitas P1 — belum masuk migration MVP, 6.1 Matriks tahap (+6 more)

### Community 33 - "isServerSupabaseConfigured"
Cohesion: 0.42
Nodes (12): sitemap(), mockSupabaseUser(), readLocalContent(), getServerArticles(), getServerHomepageContent(), getServerLogos(), getServerPortfolio(), getServerServices() (+4 more)

### Community 34 - "[resource]/route.ts"
Cohesion: 0.19
Nodes (12): authorize(), fallbacks, GET(), isResourceName(), PUT(), ResourceName, INITIAL_ARTICLES, INITIAL_LOGOS (+4 more)

### Community 35 - "5. Typography"
Cohesion: 0.50
Nodes (4): 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography

### Community 36 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.15
Nodes (13): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah (+5 more)

### Community 39 - "yearbook-data.ts"
Cohesion: 0.18
Nodes (9): getYearbookBySlug(), getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook, YearbookPageKind, YearbookPageLayout, YearbookPagePhoto (+1 more)

### Community 40 - "YearbookPagesEditor.test.tsx"
Cohesion: 0.40
Nodes (5): book, page, photo, uploadYearbookAsset(), YearbookAssetUpload()

### Community 41 - "YearbookRecord"
Cohesion: 0.21
Nodes (12): main(), SAMPLE_YEARBOOKS, SampleBookDefinition, EditorProps, YearbookPdfUploadProps, FlipbookAdapterProps, DemoYearbook, YearbookPage (+4 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+4 more)

### Community 46 - "4. Kamus data"
Cohesion: 0.20
Nodes (10): 4.1 Auth dan membership, 4.2 schools, 4.3 school_contacts, 4.4 opportunities, 4.5 activities, 4.6 follow_up_tasks, 4.7 opportunity_stage_history, 4.8 audit_events (+2 more)

### Community 47 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.25
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 48 - "6. Model domain dan aturan bisnis"
Cohesion: 0.33
Nodes (6): 6.1 Sekolah dan kontak, 6.2 Peluang dan nilai, 6.3 Tahap dan transisi, 6.4 Aktivitas dan tugas follow-up, 6.5 Pengarsipan dan concurrency, 6. Model domain dan aturan bisnis

### Community 49 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 50 - "4. Batas produk dan arsitektur"
Cohesion: 0.40
Nodes (5): 4.1 In scope P0 — rilis MVP, 4.2 P1 — setelah fondasi stabil, 4.3 Out of scope, 4.4 Batas aplikasi dan deployment, 4. Batas produk dan arsitektur

### Community 52 - "2. Dasar kebutuhan dan batas bukti"
Cohesion: 0.50
Nodes (4): 2.1 Sumber terverifikasi, 2.2 Temuan kualitas data, 2.3 Kebutuhan yang sudah disampaikan pengguna, 2. Dasar kebutuhan dan batas bukti

### Community 53 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 54 - "5. Aturan Penempatan Halaman (Placement Rules)"
Cohesion: 0.67
Nodes (3): 5.1. Halaman yang Diizinkan Memakai Karakter, 5.2. Halaman yang DILARANG Menggunakan Karakter (Strict Photo-Led Area), 5. Aturan Penempatan Halaman (Placement Rules)

### Community 55 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 56 - "seo.ts"
Cohesion: 0.14
Nodes (16): dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), generateMetadata(), ServiceDetailPage(), absoluteUrl() (+8 more)

### Community 57 - "ImpactConceptShowcase.tsx"
Cohesion: 0.16
Nodes (12): react-dom, CONCEPT_CATEGORIES, CONCEPT_ITEMS, ConceptItem, IMPACT_METRICS, MetricInfo, ImpactConceptShowcaseProps, METRIC_ICONS (+4 more)

### Community 59 - "app/yearbooks/page.tsx"
Cohesion: 0.10
Nodes (29): loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), loginMemberAction(), logoutMemberAction(), MemberLoginState (+21 more)

### Community 60 - "media-upload.ts"
Cohesion: 0.24
Nodes (10): formatFileSize(), UploadValidationState, ALLOWED_IMAGE_MIME_TYPES, detectImageBufferType(), getSafeFileExtension(), ImageValidationResult, MAX_UPLOAD_IMAGE_BYTES, MAX_UPLOAD_IMAGE_MB (+2 more)

### Community 61 - "next"
Cohesion: 0.18
Nodes (11): next, metadata, DELETE(), dynamic, GET(), PUT(), dynamic, GET() (+3 more)

### Community 62 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.17
Nodes (11): 1. Diagram Relasi Entitas (Mermaid ERD), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary) (+3 more)

### Community 63 - "cn"
Cohesion: 0.31
Nodes (9): Badge(), BadgeProps, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+1 more)

### Community 64 - "yearbook-assets.test.ts"
Cohesion: 0.20
Nodes (7): asStream, download, from, getBucket, mockCloud(), PNG, upload

### Community 65 - "testimonial-stats.ts"
Cohesion: 0.50
Nodes (3): calculateTestimonialStats(), TestimonialStatItem, TestimonialStats

### Community 66 - "upload/route.ts"
Cohesion: 0.39
Nodes (3): dynamic, POST(), validateUploadedImage()

### Community 67 - "[...asset]/route.ts"
Cohesion: 0.32
Nodes (7): allowedExtensions, AssetContext, contentTypes, GET(), notFound(), runtime, load()

### Community 68 - "3. Profil Pengguna & Persona (Target Audience)"
Cohesion: 0.50
Nodes (4): 3. Profil Pengguna & Persona (Target Audience), Persona A: Panitia Siswa / OSIS (Gen Z, 16-18 Tahun), Persona B: Guru Pendamping / Wakil Kepala Sekolah Kesiswaan (35-55 Tahun), Persona C: Administrator Internal Satukelas Projects

### Community 71 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 74 - "articles/[slug]/page.tsx"
Cohesion: 0.83
Nodes (3): ArticleDetailPage(), generateMetadata(), getServerArticleBySlug()

## Knowledge Gaps
- **436 isolated node(s):** `env`, `eslintConfig`, `name`, `version`, `private` (+431 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 500 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `data-service.ts`, `schools.ts`, `member-auth.ts`, `yearbook-pdf.ts`, `lib/auth.ts`, `pdf/route.ts`, `members/route.test.ts`, `(protected)/yearbooks/page.tsx`, `member-management.ts`, `yearbook-assets.ts`, `AdminHeader.tsx`, `vitest`, `yearbook-management.ts`, `isServerSupabaseConfigured`, `[resource]/route.ts`, `seo.ts`, `ImpactConceptShowcase.tsx`, `app/yearbooks/page.tsx`, `upload/route.ts`, `server.ts`, `assets/route.test.ts`, `articles/[slug]/page.tsx`, `seo-routes.test.ts`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `schools.ts`, `member-auth.ts`, `YearbookPagesEditor.tsx`, `yearbook-pdf.ts`, `lib/auth.ts`, `pdf/route.ts`, `members/route.test.ts`, `(protected)/yearbooks/page.tsx`, `member-management.ts`, `yearbook-assets.ts`, `AdminHeader.tsx`, `yearbook-management.ts`, `YearbookReader.tsx`, `FlipbookAdapter.tsx`, `YearbookPageView.tsx`, `yearbook-data.ts`, `YearbookPagesEditor.test.tsx`, `seo.ts`, `ImpactConceptShowcase.tsx`, `supabase-mutation-result.ts`, `app/yearbooks/page.tsx`, `media-upload.ts`, `next`, `yearbook-assets.test.ts`, `testimonial-stats.ts`, `upload/route.ts`, `server.ts`, `assets/route.test.ts`, `members/schools-ui.test.tsx`, `seo-routes.test.ts`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Why does `11. Route-specific public requirements` connect `(protected)/yearbooks/page.tsx` to `UI/UX Requirements and Design System`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `getAdminIdentity()` (e.g. with `members/route.test.ts` and `authorization.test.ts`) actually correct?**
  _`getAdminIdentity()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `isServerSupabaseConfigured()` (e.g. with `auth-session.test.ts` and `mockSupabaseUser()`) actually correct?**
  _`isServerSupabaseConfigured()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `env`, `eslintConfig`, `name` to the rest of the system?**
  _436 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._