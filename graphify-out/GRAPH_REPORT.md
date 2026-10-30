# Graph Report - satukelasprojects  (2026-10-30)

## Corpus Check
- 281 files · ~624,507 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .css 2, .example 1)

## Summary
- 4113 nodes · 12856 edges · 204 communities (116 shown, 88 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 738 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f01083cb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- (protected)/portfolio/page.tsx
- writeLocalContent
- next
- compilerOptions
- mindar-image-three.prod.js
- YearbookPagesEditor.tsx
- yearbook-pdf.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- ar-management.ts
- parsePartners
- $
- yearbook-management.ts
- createAdminServiceClient
- va
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- .get
- yearbook-assets.ts
- API Publik Konten Satukelas Projects
- Ga
- seo.ts
- C
- .push
- yearbooks/[slug]/page.tsx
- FlipbookAdapter.tsx
- QQ
- $0
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- catalog/[resource]/route.ts
- G
- .makeTensorInfo
- devDependencies
- dependencies
- c
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- member-management.ts
- L0
- au
- mi
- vl
- getAdminIdentity
- verify-r2-local.mjs
- F
- mr
- YearbookRecord
- $t
- content/[resource]/route.test.ts
- Q
- ie
- ky
- YearbookPagesEditor.test.tsx
- .save
- isServerSupabaseConfigured
- ar-upload.ts
- i
- Rilis Git → Supabase → Vercel
- UI/UX Requirements and Design System
- AdminFeedback.tsx
- Et
- 10. Responsive behavior
- 4. Design tokens
- .addWeight
- branding/page.tsx
- sT
- .dispose
- 6. Layout and composition
- 11. Route-specific public requirements
- s1
- _d
- yu
- .add
- E
- hi
- Q5
- 3. Langkah Setup di Dashboard Dokploy
- Mt
- YearbookReader.tsx
- No
- hE
- ai
- $3
- k1
- zy
- types/index.ts
- .invokeCallHook
- f1
- Eo
- admin/login/page.tsx
- Ot
- ee
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- vf
- bu
- Ea
- 2. Field publik
- ConceptsManager.tsx
- yR
- Wo
- o3
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- impact-concept-data.ts
- .has
- 20261026_ar_trackers_objects_crud.sql
- helpers/auth.ts
- b1
- ey
- ny
- BC
- 2. Kamus Data (Data Dictionary)
- AdminArAssetInput.tsx
- z3
- M
- d1
- .getConfig
- ps
- t1
- H3
- 4. Ruang Lingkup Produk (Product Scope)
- fh
- li
- eb
- e0
- Satukelas Projects — Official Web & Admin CMS
- SchoolDialog
- 2. Design philosophy
- tp
- .data
- h0
- 3. Color system
- yearbook-data.ts
- i1
- J
- .toString
- az
- Kt
- wN
- hy
- Q3
- J3
- scripts
- admin/layout.tsx
- .createProgram
- PortfolioVideoPlayer.tsx
- ax
- If
- JY
- Optional Cloudflare R2 object storage
- vitest
- qn
- Cn
- Yb
- xp
- z1
- u3
- .variable
- f2
- r0
- m0
- Am
- BH
- bI
- c5
- cz
- De
- F5
- Gb
- hH
- hk
- hz
- iy
- lM
- mG
- $Q
- rz
- t5
- uz
- vG
- w9
- wG

## God Nodes (most connected - your core abstractions)
1. `$` - 900 edges
2. `C()` - 139 edges
3. `F()` - 122 edges
4. `X()` - 119 edges
5. `e()` - 119 edges
6. `next` - 95 edges
7. `vitest` - 95 edges
8. `G` - 83 edges
9. `getAdminIdentity()` - 81 edges
10. `W` - 80 edges

## Surprising Connections (you probably didn't know these)
- `5.7 Spesifikasi WebAR Interactive Demo (FR-31)` --references--> `TargetPreviewModal()`  [INFERRED]
  docs/PRD.md → src/components/ar/TargetPreviewModal.tsx
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts
- `4. Data kosong dan kegagalan` --references--> `readLocalContent()`  [INFERRED]
  docs/PUBLIC_CONTENT_API.md → src/lib/local-content-store.ts
- `Public/private mapping` --references--> `r2()`  [INFERRED]
  R2_INTEGRATION.md → src/lib/mindar/controller-mGt1s8dJ.js

## Import Cycles
- None detected.

## Communities (204 total, 88 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.11
Nodes (18): eslintConfig, name, private, version, clsx, eslint, eslint-config-next, happy-dom (+10 more)

### Community 1 - "data-service.ts"
Cohesion: 0.09
Nodes (69): AdminArPage(), AdminLeadsPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData (+61 more)

### Community 2 - "(protected)/portfolio/page.tsx"
Cohesion: 0.10
Nodes (41): AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage(), MemberData, YearbookSummary (+33 more)

### Community 3 - "writeLocalContent"
Cohesion: 0.07
Nodes (43): cameraFixture, u, v, y, cookieState, PNG, signInMember(), cookieState (+35 more)

### Community 4 - "next"
Cohesion: 0.09
Nodes (47): lucide-react, next, react, AboutPage(), SetupSupabasePage(), ArticlesPage(), metadata, ArticleDetailPage() (+39 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (100): a5, aG, aH, b0, b4, bG, bk, CB (+92 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.24
Nodes (20): kinds, layouts, UploadProps, YearbookPagesEditor(), addPage(), addPagePhoto(), duplicatePage(), isCoverPage() (+12 more)

### Community 8 - "yearbook-pdf.ts"
Cohesion: 0.08
Nodes (40): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+32 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "ar-management.ts"
Cohesion: 0.11
Nodes (50): mocks, DELETE(), GET(), PUT(), RouteParams, GET(), POST(), DELETE() (+42 more)

### Community 15 - "parsePartners"
Cohesion: 0.12
Nodes (21): AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), feedback, fetchMock, partner (+13 more)

### Community 16 - "$"
Cohesion: 0.02
Nodes (132): $, $5, aA(), Ab(), ai, aS(), Bl(), c3() (+124 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.11
Nodes (38): main(), SAMPLE_YEARBOOKS, DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic (+30 more)

### Community 18 - "createAdminServiceClient"
Cohesion: 0.12
Nodes (21): writeHomepageContent(), authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName(), PUT() (+13 more)

### Community 19 - "va"
Cohesion: 0.09
Nodes (4): dy, gy, ly, va

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.17
Nodes (19): AdminYearbooksPage(), { feedback }, school, buildPdfUploadFormData(), deleteYearbookCover(), deleteYearbookRecord(), FileValidationResult, filterYearbooksBySchool() (+11 more)

### Community 25 - ".get"
Cohesion: 0.06
Nodes (77): AC(), aD(), af(), aQ(), Be, bf(), bw(), cr() (+69 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.05
Nodes (70): @aws-sdk/client-s3, server-only, dynamic, POST(), dynamic, POST(), dynamic, failure() (+62 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.20
Nodes (10): 1. Ringkasan kontrak, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, API Publik Konten Satukelas Projects, `GET /api/concepts`, `GET /api/concepts?include=categories` (+2 more)

### Community 29 - "Ga"
Cohesion: 0.10
Nodes (16): aN, Fu(), Ga(), Hm(), iG, Ld(), Nd(), Pu() (+8 more)

### Community 30 - "seo.ts"
Cohesion: 0.13
Nodes (17): generateMetadata(), dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), PortfolioDetailClient(), generateMetadata() (+9 more)

### Community 31 - "C"
Cohesion: 0.04
Nodes (103): a1(), ak(), aR(), av(), bN, bs(), bv(), C() (+95 more)

### Community 32 - ".push"
Cohesion: 0.02
Nodes (77): $2(), _9, a(), a0, a4, a9, b2(), Ba() (+69 more)

### Community 33 - "yearbooks/[slug]/page.tsx"
Cohesion: 0.12
Nodes (16): dynamic, GET(), HEADERS, notFound(), runtime, load(), dynamic, generateMetadata() (+8 more)

### Community 34 - "FlipbookAdapter.tsx"
Cohesion: 0.24
Nodes (7): @gullabs/react-flipbook, pdfjs-dist, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), getPdfCanvasScale()

### Community 35 - "QQ"
Cohesion: 0.08
Nodes (5): hG, lQ(), nx(), QQ, wm

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.12
Nodes (17): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis (+9 more)

### Community 39 - "catalog/[resource]/route.ts"
Cohesion: 0.21
Nodes (21): Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate(), POST() (+13 more)

### Community 40 - "G"
Cohesion: 0.06
Nodes (66): a3(), at, br, bx(), Ca(), di(), dQ(), Du() (+58 more)

### Community 41 - ".makeTensorInfo"
Cohesion: 0.04
Nodes (76): aw, b9(), bD, Bo, bz(), c0, Cd(), dt() (+68 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, @aws-sdk/client-s3, clsx, @gullabs/react-flipbook, lucide-react, @msgpack/msgpack, next, pdf-lib (+9 more)

### Community 46 - "c"
Cohesion: 0.09
Nodes (29): cp, Lo, c(), bh(), bt(), by(), dh(), Gd() (+21 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "member-management.ts"
Cohesion: 0.11
Nodes (36): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+28 more)

### Community 52 - "vl"
Cohesion: 0.20
Nodes (3): J0(), Q0(), vl

### Community 54 - "getAdminIdentity"
Cohesion: 0.13
Nodes (29): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+21 more)

### Community 55 - "verify-r2-local.mjs"
Cohesion: 0.26
Nodes (10): check(), keys, main(), png, publicKey(), readObject(), report, request() (+2 more)

### Community 56 - "F"
Cohesion: 0.04
Nodes (48): aE, ap, $b, cC, ck(), cu, d9, Db() (+40 more)

### Community 57 - "mr"
Cohesion: 0.06
Nodes (10): cQ(), dm(), iQ(), mr, Pb(), f(), sQ(), tu() (+2 more)

### Community 58 - "YearbookRecord"
Cohesion: 0.27
Nodes (12): SampleBookDefinition, EditorProps, FlipbookAdapterProps, DemoYearbook, YearbookPage, YearbookCoverProps, YearbookPageViewProps, YearbookReaderProps (+4 more)

### Community 60 - "$t"
Cohesion: 0.07
Nodes (27): $4(), c2(), ce(), Ci(), dp, Gt, Hl(), is() (+19 more)

### Community 61 - "content/[resource]/route.test.ts"
Cohesion: 0.15
Nodes (7): cloud(), concept, mocks, partner, categories, items, mocks

### Community 62 - "Q"
Cohesion: 0.10
Nodes (11): hb(), jg, kg, mg, Q, qg(), x(), xg (+3 more)

### Community 63 - "ie"
Cohesion: 0.10
Nodes (6): B(), Ht(), ie(), o(), ke(), Rt()

### Community 64 - "ky"
Cohesion: 0.17
Nodes (6): Fa, ky, eh(), Md(), Yd(), Zd()

### Community 65 - "YearbookPagesEditor.test.tsx"
Cohesion: 0.15
Nodes (10): react-dom, book, page, photo, uploadYearbookAsset(), YearbookAssetUpload(), MockDocument, MockElement (+2 more)

### Community 66 - ".save"
Cohesion: 0.18
Nodes (4): Cm(), Jx(), Md(), Ua()

### Community 67 - "isServerSupabaseConfigured"
Cohesion: 0.08
Nodes (43): @supabase/supabase-js, logoutAction(), dynamic, GET(), mocks, dynamic, GET(), mocks (+35 more)

### Community 68 - "ar-upload.ts"
Cohesion: 0.19
Nodes (16): @msgpack/msgpack, AR_UPLOAD_MAX_BYTES, ArUploadError, dimension(), formats, inspectArUpload(), isoMedia(), record() (+8 more)

### Community 71 - "i"
Cohesion: 0.09
Nodes (25): sn(), ab(), cb(), db(), Ee(), fb(), gb(), hh (+17 more)

### Community 72 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.29
Nodes (6): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.22
Nodes (9): 11.20. Public content API consumption, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 8. Interaction and motion, CMS Mitra & Katalog Konsep, Optional R2 upload behavior, Satukelas Projects: Contra Wireframe Kit Inspired Public Website (+1 more)

### Community 74 - "AdminFeedback.tsx"
Cohesion: 0.13
Nodes (19): ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer() (+11 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - ".addWeight"
Cohesion: 0.05
Nodes (10): ay, ff(), gu, mf, mu, o1, r1, wf (+2 more)

### Community 80 - "branding/page.tsx"
Cohesion: 0.49
Nodes (10): AdminBrandingPage(), emptyForm, LogoForm, createLogo(), deleteLogo(), getLogos(), saveLogos(), saveSiteSettings() (+2 more)

### Community 82 - ".dispose"
Cohesion: 0.13
Nodes (3): ib, kb, ob()

### Community 83 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 84 - "11. Route-specific public requirements"
Cohesion: 0.10
Nodes (21): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+13 more)

### Community 85 - "s1"
Cohesion: 0.17
Nodes (4): s1, Sa, w0, gh()

### Community 87 - "yu"
Cohesion: 0.11
Nodes (3): ib(), yu, oy()

### Community 88 - ".add"
Cohesion: 0.49
Nodes (9): a2(), bm(), ge(), hd(), i2(), l2(), lb(), Xt() (+1 more)

### Community 89 - "E"
Cohesion: 0.15
Nodes (12): At(), Be(), E(), Ge(), gg, He(), ii(), jt (+4 more)

### Community 92 - "3. Langkah Setup di Dashboard Dokploy"
Cohesion: 0.12
Nodes (15): 1. Arsitektur Sistem, 2. Persiapan Repositori (Sudah Terpasang), 3. Langkah Setup di Dashboard Dokploy, 4. Cara Menambah Website Lain di VPS (Multi-Website), 5. Panduan Maintenance untuk Hermes Agent di VPS, A. Memberikan Akses Docker ke User Hermes, B. Rutinitas Pembersihan Cache Docker (Disk Housekeeping), C. Watchdog & Auto-Healing Container (+7 more)

### Community 94 - "YearbookReader.tsx"
Cohesion: 0.18
Nodes (14): FlipbookAdapter, clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState (+6 more)

### Community 95 - "No"
Cohesion: 0.07
Nodes (4): Gd(), No(), vy, YY()

### Community 97 - "ai"
Cohesion: 0.22
Nodes (3): ag(), ai, si

### Community 101 - "types/index.ts"
Cohesion: 0.06
Nodes (45): 11.21. WebAR Interactive Demo (`/ar-demo`), three, mockObjects, mockTrackers, ArDemoPage(), metadata, ArDemoClient(), ArScannerView (+37 more)

### Community 102 - ".invokeCallHook"
Cohesion: 0.07
Nodes (7): e1, g1, lu(), n1, oy, xy, zf()

### Community 105 - "admin/login/page.tsx"
Cohesion: 0.38
Nodes (6): loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), getSafeAdminRedirect()

### Community 106 - "Ot"
Cohesion: 0.17
Nodes (6): $e(), n4(), Ot(), s4(), v4(), vC

### Community 107 - "ee"
Cohesion: 0.10
Nodes (12): bQ(), d2, ee, fQ(), gQ(), mQ(), p2, Ub() (+4 more)

### Community 108 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.29
Nodes (7): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak Baca API Publik Layanan dan Testimoni, Kontrak CMS Mitra dan Konsep, Optional R2 storage contract (no database migration)

### Community 110 - "bu"
Cohesion: 0.12
Nodes (6): bu(), c1, l1, p1, u1, yn

### Community 112 - "2. Field publik"
Cohesion: 0.33
Nodes (5): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2. Field publik, Konsep dan kategori, Layanan, Testimoni

### Community 113 - "ConceptsManager.tsx"
Cohesion: 0.19
Nodes (14): AdminConceptsPage(), blank, conceptCategoryEndpoint, ConceptCategoryManager(), Props, ConceptFormModal(), ConceptFormModalProps, ConceptsManager() (+6 more)

### Community 114 - "yR"
Cohesion: 0.18
Nodes (5): ds(), n2(), Ud(), yR, zC()

### Community 115 - "Wo"
Cohesion: 0.10
Nodes (4): dR, e2(), Wo(), wy

### Community 116 - "o3"
Cohesion: 0.13
Nodes (5): ao(), Cl, kl, o3(), Oa()

### Community 119 - "ci"
Cohesion: 0.18
Nodes (6): bb(), ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.13
Nodes (15): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+7 more)

### Community 121 - "impact-concept-data.ts"
Cohesion: 0.16
Nodes (16): @testing-library/react, mocks, json(), stubCatalog(), CONCEPT_CATEGORIES, CONCEPT_ITEMS, ConceptCategoryType, DEFAULT_CONCEPT_CATEGORIES (+8 more)

### Community 122 - ".has"
Cohesion: 0.08
Nodes (6): $1, m1, qg, Um(), UY(), _Y()

### Community 123 - "20261026_ar_trackers_objects_crud.sql"
Cohesion: 0.70
Nodes (4): idx_ar_objects_tracker, idx_ar_trackers_active, public.ar_objects, public.ar_trackers

### Community 124 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 128 - "BC"
Cohesion: 0.14
Nodes (7): BC, ku(), UC(), vb(), x2(), YC(), fy()

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.22
Nodes (9): 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), 2. Kategori Katalog Konsep (JSON konten Homepage), 3. Katalog Konsep Pemotretan Terkurasi (JSON konten Homepage) (+1 more)

### Community 130 - "AdminArAssetInput.tsx"
Cohesion: 0.43
Nodes (5): acceptForKind, AdminArAssetInput(), AdminArAssetInputProps, Wrapper(), ArUploadKind

### Community 133 - "d1"
Cohesion: 0.17
Nodes (8): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, d1, h1

### Community 134 - ".getConfig"
Cohesion: 0.12
Nodes (5): by, cy, getConfig(), gf(), tg()

### Community 138 - "4. Ruang Lingkup Produk (Product Scope)"
Cohesion: 0.40
Nodes (5): 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), CMS Mitra dan Katalog Konsep

### Community 143 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.40
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 144 - "SchoolDialog"
Cohesion: 0.50
Nodes (3): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), SchoolDialog()

### Community 145 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 146 - "tp"
Cohesion: 0.05
Nodes (13): f0, h2(), Hb(), j4(), km(), ko, Kp, kQ (+5 more)

### Community 147 - ".data"
Cohesion: 0.14
Nodes (7): Jd(), JN(), kn(), QN(), rb(), Rr(), ty()

### Community 149 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 150 - "yearbook-data.ts"
Cohesion: 0.18
Nodes (9): getYearbookBySlug(), getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook, YearbookPageKind, YearbookPageLayout, YearbookPagePhoto (+1 more)

### Community 151 - "i1"
Cohesion: 0.17
Nodes (4): bp, i1, v3(), w1

### Community 154 - ".toString"
Cohesion: 0.10
Nodes (9): Da, Ha, kf, Ma(), px(), Qk(), Qo(), uS() (+1 more)

### Community 156 - "Kt"
Cohesion: 0.08
Nodes (4): It, Kt, qb(), zb()

### Community 157 - "wN"
Cohesion: 0.11
Nodes (3): aL(), Il, wN()

### Community 159 - "Q3"
Cohesion: 0.16
Nodes (3): K3, Q3, vb

### Community 161 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 164 - "PortfolioVideoPlayer.tsx"
Cohesion: 0.39
Nodes (4): PortfolioVideoPlayer(), PortfolioVideoPlayerProps, parseVideoEmbed(), VideoEmbedInfo

### Community 168 - "Optional Cloudflare R2 object storage"
Cohesion: 0.25
Nodes (8): Compatibility and deletes, Hasil verifikasi lokal, Mulai pengujian lokal (Bahasa Indonesia), Operational boundaries and verification, Optional Cloudflare R2 object storage, Public/private mapping, Scope and activation, Where are the limits set?

### Community 169 - "vitest"
Cohesion: 0.11
Nodes (14): nextConfig, vitest, bytes, mocks, context, PNG, allowedExtensions, AssetContext (+6 more)

### Community 173 - "Cn"
Cohesion: 0.17
Nodes (11): Bt(), Cn(), fi(), Hn(), ho(), Ht(), p3(), Uh() (+3 more)

### Community 191 - "f2"
Cohesion: 0.15
Nodes (6): f2(), Fb(), mi, pb(), ui, xb

## Knowledge Gaps
- **570 isolated node(s):** `cameraFixture`, `y`, `u`, `v`, `env` (+565 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1197 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **88 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `va`, `.get`, `Ga`, `C`, `.push`, `QQ`, `$0`, `G`, `.makeTensorInfo`, `c`, `L0`, `au`, `mi`, `vl`, `F`, `mr`, `$t`, `ie`, `ky`, `.save`, `i`, `.addWeight`, `sT`, `s1`, `_d`, `yu`, `.add`, `E`, `hi`, `Q5`, `Mt`, `No`, `hE`, `$3`, `k1`, `zy`, `.invokeCallHook`, `f1`, `Eo`, `Ot`, `ee`, `vf`, `bu`, `Ea`, `yR`, `Wo`, `o3`, `zf`, `.has`, `b1`, `ey`, `ny`, `BC`, `z3`, `d1`, `.getConfig`, `ps`, `t1`, `H3`, `eb`, `e0`, `tp`, `.data`, `h0`, `i1`, `.toString`, `az`, `wN`, `hy`, `Q3`, `J3`, `.createProgram`, `ax`, `If`, `JY`, `Cn`, `Yb`, `xp`, `z1`, `u3`, `.variable`, `f2`, `r0`, `m0`, `Am`, `BH`, `bI`, `c5`, `cz`, `De`, `F5`, `Gb`, `hH`, `hk`, `hz`, `iy`, `lM`, `mG`, `$Q`, `rz`, `t5`, `uz`, `vG`, `w9`, `wG`?**
  _High betweenness centrality (0.270) - this node is a cross-community bridge._
- **Why does `three` connect `types/index.ts` to `package.json`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `(protected)/portfolio/page.tsx`, `writeLocalContent`, `next`, `AdminArAssetInput.tsx`, `YearbookPagesEditor.tsx`, `yearbook-pdf.ts`, `ar-management.ts`, `parsePartners`, `yearbook-management.ts`, `createAdminServiceClient`, `(protected)/yearbooks/page.tsx`, `yearbook-data.ts`, `yearbook-assets.ts`, `seo.ts`, `yearbooks/[slug]/page.tsx`, `FlipbookAdapter.tsx`, `PortfolioVideoPlayer.tsx`, `YearbookPageView.tsx`, `catalog/[resource]/route.ts`, `member-management.ts`, `getAdminIdentity`, `content/[resource]/route.test.ts`, `YearbookPagesEditor.test.tsx`, `isServerSupabaseConfigured`, `ar-upload.ts`, `AdminFeedback.tsx`, `YearbookReader.tsx`, `types/index.ts`, `admin/login/page.tsx`, `impact-concept-data.ts`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._