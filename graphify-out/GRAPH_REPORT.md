# Graph Report - satukelasprojects  (2026-10-22)

## Corpus Check
- 203 files · ~252,190 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 1220 nodes · 3493 edges · 56 communities (45 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0530fcd1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- 5. Kebutuhan per screen
- (protected)/portfolio/page.tsx
- schools.ts
- data-service.ts
- compilerOptions
- yearbooks/login/actions.ts
- YearbookPagesEditor.tsx
- pdf/route.ts
- AGENTS.md
- postcss.config.mjs
- UI/UX Requirements and Design System
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- app/yearbooks/page.tsx
- isServerSupabaseConfigured
- Rilis Git → Supabase → Vercel
- lib/auth.ts
- eslint.config.mjs
- PRD — Satukelas Marketing CRM
- yearbook-assets.ts
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- member-management.ts
- react
- [resource]/route.ts
- yearbook-management.ts
- YearbookReader.tsx
- FlipbookAdapter.tsx
- ERD — Satukelas Marketing CRM
- YearbookPageView.tsx
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- yearbook-data.ts
- YearbookPagesEditor.test.tsx
- YearbookRecord
- devDependencies
- dependencies
- 4. Kamus data
- 6. Model domain dan aturan bisnis
- scripts
- 4. Batas produk dan arsitektur
- 2. Dasar kebutuhan dan batas bukti
- 5. Aturan Penempatan Halaman (Placement Rules)
- seo.ts
- ImpactConceptShowcase.tsx
- next
- vitest
- index.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 72 edges
2. `vitest` - 62 edges
3. `getAdminIdentity()` - 61 edges
4. `isServerSupabaseConfigured()` - 46 edges
5. `react` - 45 edges
6. `lucide-react` - 40 edges
7. `CharacterPerson()` - 38 edges
8. `createAdminServiceClient()` - 32 edges
9. `getSiteSettings()` - 31 edges
10. `Button` - 30 edges

## Surprising Connections (you probably didn't know these)
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Tabel `yearbooks` (Metadata Otomatis dan PDF Buku Digital)` --references--> `YearbookRecord`  [INFERRED]
  docs/ERD.md → src/lib/yearbook-management.ts
- `Urutan rilis` --references--> `main()`  [INFERRED]
  docs/RELEASE_DEPLOYMENT.md → scripts/seed-3-yearbooks.ts
- `11.9b Admin digital yearbook management (`/admin/yearbooks`)` --references--> `SchoolDialog()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/admin/SchoolDialog.tsx
- `11.9c Dynamic school management modal and lifecycle (`SchoolDialog`)` --references--> `slugifySchoolName()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/lib/schools-shared.ts

## Import Cycles
- None detected.

## Communities (56 total, 11 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.12
Nodes (15): name, private, version, clsx, @gullabs/react-flipbook, happy-dom, @supabase/ssr, tailwind-merge (+7 more)

### Community 1 - "5. Kebutuhan per screen"
Cohesion: 0.04
Nodes (45): 10.1 Fixture uji desain — sintetis, bukan data bisnis, 10.2 Acceptance desain, 10.3 Urutan deliverable desain berikutnya, 10. QA desain, review, dan handoff, 1.1 Otoritas visual, 1.2 Prinsip yang dapat diuji, 1.3 Anti-goals, 1. Brief dan prinsip pengalaman (+37 more)

### Community 2 - "(protected)/portfolio/page.tsx"
Cohesion: 0.10
Nodes (42): @testing-library/react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage(), MemberData (+34 more)

### Community 3 - "schools.ts"
Cohesion: 0.13
Nodes (28): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+20 more)

### Community 4 - "data-service.ts"
Cohesion: 0.07
Nodes (76): AdminBrandingPage(), emptyForm, LogoForm, AdminLeadsPage(), AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData, categories (+68 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "yearbooks/login/actions.ts"
Cohesion: 0.19
Nodes (13): loginMemberAction(), logoutMemberAction(), MemberLoginState, mockDelete, mockRedirect, mockSet, initialState, MemberLoginForm() (+5 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.24
Nodes (20): kinds, layouts, UploadProps, YearbookPagesEditor(), addPage(), addPagePhoto(), duplicatePage(), isCoverPage() (+12 more)

### Community 8 - "pdf/route.ts"
Cohesion: 0.06
Nodes (54): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+46 more)

### Community 12 - "UI/UX Requirements and Design System"
Cohesion: 0.05
Nodes (42): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope (+34 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.12
Nodes (17): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+9 more)

### Community 14 - "app/yearbooks/page.tsx"
Cohesion: 0.24
Nodes (13): dynamic, Feature(), metadata, YearbooksPage(), dynamic, generateMetadata(), Note(), YearbookDetailPage() (+5 more)

### Community 15 - "isServerSupabaseConfigured"
Cohesion: 0.31
Nodes (8): @supabase/supabase-js, cloud(), createAdminServiceClient(), isServerSupabaseConfigured(), cloudBook, DatabaseResult, mockDatabase(), mutations

### Community 16 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.33
Nodes (5): Audit 22 Oktober 2026, Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

### Community 17 - "lib/auth.ts"
Cohesion: 0.07
Nodes (33): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test, logoutAction(), dynamic, POST(), dynamic (+25 more)

### Community 18 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 19 - "PRD — Satukelas Marketing CRM"
Cohesion: 0.12
Nodes (17): 10. Non-functional requirements dan release gates, 11. Rencana pengembangan berbasis gate, 12. Traceability dan QA minimum, 13. Decision register — belum disetujui, 14. Definition of Done dokumen dan produk, 1. Ringkasan produk, 3.1 Masalah yang diselesaikan, 3.2 Sasaran rilis awal (+9 more)

### Community 20 - "yearbook-assets.ts"
Cohesion: 0.06
Nodes (53): dynamic, failure(), HEADERS, POST(), runtime, DELETE(), dynamic, GET() (+45 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.07
Nodes (41): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+33 more)

### Community 25 - "member-management.ts"
Cohesion: 0.10
Nodes (38): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+30 more)

### Community 27 - "react"
Cohesion: 0.14
Nodes (19): lucide-react, react, AdminDashboardPage(), ROLE_LABELS, SanitizedMember, SetupSupabasePage(), categories, categoryLabels (+11 more)

### Community 28 - "[resource]/route.ts"
Cohesion: 0.11
Nodes (23): authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName(), PUT(), ResourceName (+15 more)

### Community 29 - "yearbook-management.ts"
Cohesion: 0.13
Nodes (37): main(), DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic, GET() (+29 more)

### Community 30 - "YearbookReader.tsx"
Cohesion: 0.17
Nodes (14): FlipbookAdapter, clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState (+6 more)

### Community 31 - "FlipbookAdapter.tsx"
Cohesion: 0.27
Nodes (6): pdfjs-dist, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), getPdfCanvasScale()

### Community 32 - "ERD — Satukelas Marketing CRM"
Cohesion: 0.14
Nodes (14): 10. Security, retensi, dan backup, 11. Checklist verifikasi implementasi nanti, 1.1 Batas data landing rekrutmen publik: MKT-FR-019 / MKT-S13, 1. Prinsip dan konvensi, 2. Diagram relasi inti — P0, 3. Referensi, seed, dan kardinalitas, 5. Entitas P1 — belum masuk migration MVP, 6.1 Matriks tahap (+6 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.04
Nodes (45): 1. Diagram Relasi Entitas (Mermaid ERD), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah (+37 more)

### Community 39 - "yearbook-data.ts"
Cohesion: 0.19
Nodes (9): DEMO_YEARBOOKS, getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook, YearbookPageKind, YearbookPageLayout, YearbookPagePhoto (+1 more)

### Community 40 - "YearbookPagesEditor.test.tsx"
Cohesion: 0.40
Nodes (5): book, page, photo, uploadYearbookAsset(), YearbookAssetUpload()

### Community 41 - "YearbookRecord"
Cohesion: 0.23
Nodes (11): SAMPLE_YEARBOOKS, SampleBookDefinition, EditorProps, YearbookPdfUploadProps, FlipbookAdapterProps, DemoYearbook, YearbookPage, YearbookCoverProps (+3 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+4 more)

### Community 46 - "4. Kamus data"
Cohesion: 0.20
Nodes (10): 4.1 Auth dan membership, 4.2 schools, 4.3 school_contacts, 4.4 opportunities, 4.5 activities, 4.6 follow_up_tasks, 4.7 opportunity_stage_history, 4.8 audit_events (+2 more)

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

### Community 54 - "5. Aturan Penempatan Halaman (Placement Rules)"
Cohesion: 0.67
Nodes (3): 5.1. Halaman yang Diizinkan Memakai Karakter, 5.2. Halaman yang DILARANG Menggunakan Karakter (Strict Photo-Led Area), 5. Aturan Penempatan Halaman (Placement Rules)

### Community 56 - "seo.ts"
Cohesion: 0.17
Nodes (16): ArticleDetailPage(), generateMetadata(), generateMetadata(), PortfolioDetailPage(), PortfolioDetailClient(), generateMetadata(), ServiceDetailPage(), absoluteUrl() (+8 more)

### Community 57 - "ImpactConceptShowcase.tsx"
Cohesion: 0.20
Nodes (11): CONCEPT_CATEGORIES, CONCEPT_ITEMS, ConceptItem, IMPACT_METRICS, MetricInfo, ImpactConceptShowcaseProps, METRIC_ICONS, PortfolioVideoPlayer() (+3 more)

### Community 59 - "next"
Cohesion: 0.16
Nodes (13): next, metadata, loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), CHARACTER_CONFIGS (+5 more)

### Community 67 - "vitest"
Cohesion: 0.06
Nodes (34): nextConfig, react-dom, vitest, ProtectedAdminLayout(), allowedExtensions, AssetContext, contentTypes, GET() (+26 more)

### Community 74 - "index.ts"
Cohesion: 0.16
Nodes (29): AboutPage(), ArticlesPage(), metadata, ContactPage(), Field(), DataState(), defaultCategories, PortfolioPage() (+21 more)

## Knowledge Gaps
- **443 isolated node(s):** `env`, `eslintConfig`, `name`, `version`, `private` (+438 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 510 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `(protected)/portfolio/page.tsx`, `schools.ts`, `data-service.ts`, `yearbooks/login/actions.ts`, `pdf/route.ts`, `app/yearbooks/page.tsx`, `isServerSupabaseConfigured`, `lib/auth.ts`, `yearbook-assets.ts`, `(protected)/yearbooks/page.tsx`, `member-management.ts`, `react`, `[resource]/route.ts`, `yearbook-management.ts`, `seo.ts`, `ImpactConceptShowcase.tsx`, `vitest`, `index.ts`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `(protected)/portfolio/page.tsx`, `schools.ts`, `data-service.ts`, `yearbooks/login/actions.ts`, `YearbookPagesEditor.tsx`, `pdf/route.ts`, `isServerSupabaseConfigured`, `lib/auth.ts`, `yearbook-assets.ts`, `(protected)/yearbooks/page.tsx`, `member-management.ts`, `react`, `[resource]/route.ts`, `yearbook-management.ts`, `YearbookReader.tsx`, `FlipbookAdapter.tsx`, `YearbookPageView.tsx`, `yearbook-data.ts`, `YearbookPagesEditor.test.tsx`, `seo.ts`, `ImpactConceptShowcase.tsx`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Why does `11. Route-specific public requirements` connect `(protected)/yearbooks/page.tsx` to `UI/UX Requirements and Design System`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `getAdminIdentity()` (e.g. with `members/route.test.ts` and `authorization.test.ts`) actually correct?**
  _`getAdminIdentity()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `isServerSupabaseConfigured()` (e.g. with `auth-session.test.ts` and `mockSupabaseUser()`) actually correct?**
  _`isServerSupabaseConfigured()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `env`, `eslintConfig`, `name` to the rest of the system?**
  _443 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._