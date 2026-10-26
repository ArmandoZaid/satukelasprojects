# Graph Report - satukelasprojects  (2026-10-26)

## Corpus Check
- 271 files · ~616,868 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .mind 1)

## Summary
- 4024 nodes · 12660 edges · 165 communities (114 shown, 51 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 735 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f25e88cb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- react
- schools.ts
- next
- compilerOptions
- mindar-image-three.prod.js
- YearbookPagesEditor.tsx
- pdf/route.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- getAdminIdentity
- @testing-library/react
- $
- yearbook-management.ts
- catalog/[resource]/route.ts
- a
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- X
- yearbook-assets.ts
- API Publik Konten Satukelas Projects
- Ga
- _Y
- C
- .push
- .runWebGLProgram
- YearbookReader.tsx
- QQ
- Eo
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- Cl
- G
- .get
- devDependencies
- dependencies
- W
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- member-auth.ts
- i1
- au
- hi
- vl
- member-management.ts
- .slice
- F
- mr
- Kt
- Satukelas Projects — Official Web & Admin CMS
- $t
- [...asset]/route.ts
- eb
- ie
- Kp
- PdfPageView.test.tsx
- Ur
- vitest
- ar/upload/route.ts
- i
- Rilis Git → Supabase → Vercel
- UI/UX Requirements and Design System
- admin-feedback-state.ts
- Et
- 10. Responsive behavior
- 4. Design tokens
- .addWeight
- wN
- sT
- ib
- 6. Layout and composition
- 11. Route-specific public requirements
- testimonials/page.tsx
- ty
- _d
- mi
- E
- vt
- BC
- Ot
- fh
- Il
- No
- hE
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- Q3
- v1
- ai
- ArDemoClient.tsx
- .invokeCallHook
- f1
- lu
- lib/auth.ts
- ps
- ee
- zy
- vf
- bu
- ReaderErrorBoundary.tsx
- .databaseAction
- ff
- .add
- k1
- o3
- cy
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- impact-concept-data.ts
- n1
- 20261026_ar_trackers_objects_crud.sql
- helpers/auth.ts
- b1
- ey
- va
- xy
- 2. Kamus Data (Data Dictionary)
- ar/page.tsx
- z3
- M
- d1
- .getConfig
- testimonial-stats.ts
- SchoolDialog
- H3
- Bl
- h0
- li
- u3
- e0
- admin/layout.tsx
- Sl
- If
- Pb
- yo
- 2. Field publik
- JY
- yearbook-data.ts
- J
- Iu
- fi
- .dispose
- hy
- K3
- J3
- .has
- $3
- 2. Design philosophy
- qn
- z1
- 4. Ruang Lingkup Produk (Product Scope)
- 3. Color system

## God Nodes (most connected - your core abstractions)
1. `$` - 900 edges
2. `C()` - 139 edges
3. `F()` - 122 edges
4. `X()` - 119 edges
5. `e()` - 119 edges
6. `next` - 92 edges
7. `vitest` - 90 edges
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
- `Tabel `yearbooks` (Metadata Otomatis dan PDF Buku Digital)` --references--> `YearbookRecord`  [INFERRED]
  docs/ERD.md → src/lib/yearbook-management.ts

## Import Cycles
- None detected.

## Communities (165 total, 51 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.06
Nodes (34): eslintConfig, name, private, scripts, build, dev, lint, start (+26 more)

### Community 1 - "data-service.ts"
Cohesion: 0.12
Nodes (55): AdminBrandingPage(), AdminLeadsPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, AdminPortfolioPage(), addArticle(), addPortfolioCategory() (+47 more)

### Community 2 - "react"
Cohesion: 0.11
Nodes (40): lucide-react, react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), emptyForm, LogoForm (+32 more)

### Community 3 - "schools.ts"
Cohesion: 0.13
Nodes (28): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+20 more)

### Community 4 - "next"
Cohesion: 0.07
Nodes (61): next, AboutPage(), AdminLoginPage(), ArticlesPage(), metadata, ArticleDetailPage(), generateMetadata(), ContactPage() (+53 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (128): a5, aG, aH, ai, Am, b0, b4, bG (+120 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.17
Nodes (25): kinds, layouts, book, page, photo, UploadProps, uploadYearbookAsset(), YearbookAssetUpload() (+17 more)

### Community 8 - "pdf/route.ts"
Cohesion: 0.08
Nodes (40): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+32 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "getAdminIdentity"
Cohesion: 0.11
Nodes (54): mocks, DELETE(), GET(), PUT(), RouteParams, GET(), POST(), DELETE() (+46 more)

### Community 15 - "@testing-library/react"
Cohesion: 0.26
Nodes (8): @testing-library/react, Form(), PartnerLogo(), PartnersSection(), PartnersSectionProps, partner, PublicPartnersSection(), PartnerItem

### Community 16 - "$"
Cohesion: 0.02
Nodes (100): $, $5, aA(), c4(), call(), Dd(), E4(), eQ() (+92 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.06
Nodes (62): cameraFixture, u, v, y, main(), SAMPLE_YEARBOOKS, SampleBookDefinition, DELETE() (+54 more)

### Community 18 - "catalog/[resource]/route.ts"
Cohesion: 0.09
Nodes (37): AdminPartnersPage(), Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate() (+29 more)

### Community 19 - "a"
Cohesion: 0.10
Nodes (19): a(), eN(), Gm(), a(), gw(), i(), id(), k0 (+11 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.18
Nodes (18): AdminYearbooksPage(), { feedback }, school, buildPdfUploadFormData(), deleteYearbookCover(), deleteYearbookRecord(), FileValidationResult, filterYearbooksBySchool() (+10 more)

### Community 25 - "X"
Cohesion: 0.09
Nodes (47): af(), aQ(), bw(), Ct(), dw(), e2(), Ef(), ew() (+39 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.07
Nodes (49): dynamic, POST(), dynamic, failure(), HEADERS, POST(), runtime, context (+41 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.20
Nodes (10): 1. Ringkasan kontrak, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, API Publik Konten Satukelas Projects, `GET /api/concepts`, `GET /api/concepts?include=categories` (+2 more)

### Community 29 - "Ga"
Cohesion: 0.10
Nodes (16): aN, Fu(), Ga(), Hm(), iG, Ld(), Nd(), Pu() (+8 more)

### Community 30 - "_Y"
Cohesion: 0.09
Nodes (14): Bo, c3(), eS, gi(), i3(), Jv, Ma(), Sa (+6 more)

### Community 31 - "C"
Cohesion: 0.04
Nodes (81): a1(), ak(), ap, av(), br, bs(), Bt(), C() (+73 more)

### Community 32 - ".push"
Cohesion: 0.04
Nodes (39): a0, a4, aD(), Ba(), cf(), d3(), df(), dz (+31 more)

### Community 33 - ".runWebGLProgram"
Cohesion: 0.04
Nodes (45): $4(), _9, AC(), az, b9(), cu, cz, DC() (+37 more)

### Community 34 - "YearbookReader.tsx"
Cohesion: 0.18
Nodes (14): @gullabs/react-flipbook, pdfjs-dist, EditorProps, YearbookPdfUploadProps, FlipbookAdapter, FlipbookAdapterHandle, FlipbookAdapterProps, openYearbookPdf() (+6 more)

### Community 35 - "QQ"
Cohesion: 0.11
Nodes (5): ky, QQ, Md(), Yd(), Zd()

### Community 36 - "Eo"
Cohesion: 0.04
Nodes (9): $0, Eo(), g0, L0, m0, r0, rk(), xp (+1 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.12
Nodes (16): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis (+8 more)

### Community 40 - "G"
Cohesion: 0.08
Nodes (50): a3(), at, bx(), cp, Du(), ek(), eL, fn (+42 more)

### Community 41 - ".get"
Cohesion: 0.04
Nodes (81): aL(), bD, bN, bz(), Cd(), cr(), Do(), dt() (+73 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, clsx, @gullabs/react-flipbook, lucide-react, @msgpack/msgpack, next, pdf-lib, pdfjs-dist (+8 more)

### Community 46 - "W"
Cohesion: 0.08
Nodes (43): aR(), aS(), Ca(), Cs, Gt, is(), K(), Lo (+35 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "member-auth.ts"
Cohesion: 0.08
Nodes (39): cookieState, load(), PNG, signInMember(), cookieState, PDF_MAGIC, signInMember(), loginMemberAction() (+31 more)

### Community 49 - "i1"
Cohesion: 0.17
Nodes (4): bp, i1, v3(), w1

### Community 50 - "au"
Cohesion: 0.06
Nodes (5): au(), Ea(), kI(), Mt, tI()

### Community 52 - "vl"
Cohesion: 0.20
Nodes (3): J0(), Q0(), vl

### Community 54 - "member-management.ts"
Cohesion: 0.11
Nodes (36): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+28 more)

### Community 55 - ".slice"
Cohesion: 0.03
Nodes (39): $2(), a9, Bb(), Be, c5, d2, dR, ex() (+31 more)

### Community 56 - "F"
Cohesion: 0.06
Nodes (41): aE, $b, cC, ck(), d9, Db(), di(), dk() (+33 more)

### Community 57 - "mr"
Cohesion: 0.08
Nodes (12): cQ(), dm(), iQ(), m2(), mr, S2(), sQ(), tu() (+4 more)

### Community 58 - "Kt"
Cohesion: 0.08
Nodes (4): It, Kt, qb(), zb()

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.22
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 60 - "$t"
Cohesion: 0.09
Nodes (22): c2(), ce(), Ci(), dp, fp, Hl(), Ks(), _l() (+14 more)

### Community 61 - "[...asset]/route.ts"
Cohesion: 0.22
Nodes (9): nextConfig, allowedExtensions, AssetContext, contentTypes, GET(), notFound(), runtime, load() (+1 more)

### Community 62 - "eb"
Cohesion: 0.07
Nodes (13): Mo, bf(), eb(), hb(), jg, kg, Q, qg() (+5 more)

### Community 63 - "ie"
Cohesion: 0.09
Nodes (6): Gt(), Ht(), ie(), o(), mg, Ze()

### Community 64 - "Kp"
Cohesion: 0.39
Nodes (3): f0, km(), Kp

### Community 65 - "PdfPageView.test.tsx"
Cohesion: 0.24
Nodes (6): PdfPageView(), MockDocument, MockElement, MockNode, setupDOM(), getPdfCanvasScale()

### Community 66 - "Ur"
Cohesion: 0.11
Nodes (6): e3(), Ua(), Ur(), Vu(), Xm(), $y()

### Community 67 - "vitest"
Cohesion: 0.06
Nodes (62): @supabase/supabase-js, vitest, authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName() (+54 more)

### Community 68 - "ar/upload/route.ts"
Cohesion: 0.14
Nodes (20): @msgpack/msgpack, dynamic, POST(), bytes, mocks, AR_UPLOAD_MAX_BYTES, ArUploadError, dimension() (+12 more)

### Community 71 - "i"
Cohesion: 0.07
Nodes (29): f2(), Fb(), ab(), cb(), db(), Ee(), fb(), gb() (+21 more)

### Community 72 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.29
Nodes (6): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.25
Nodes (8): 11.20. Public content API consumption, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 8. Interaction and motion, CMS Mitra & Katalog Konsep, Satukelas Projects: Contra Wireframe Kit Inspired Public Website, UI/UX Requirements and Design System

### Community 74 - "admin-feedback-state.ts"
Cohesion: 0.24
Nodes (10): AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer(), success (+2 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - ".addWeight"
Cohesion: 0.06
Nodes (6): ay, ny(), o1, p0, r1, wy

### Community 80 - "wN"
Cohesion: 0.10
Nodes (3): Vp(), wN(), Wo()

### Community 82 - "ib"
Cohesion: 0.17
Nodes (3): ib, kb, ob()

### Community 83 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 84 - "11. Route-specific public requirements"
Cohesion: 0.10
Nodes (21): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+13 more)

### Community 85 - "testimonials/page.tsx"
Cohesion: 0.20
Nodes (15): AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData, DELETE(), dynamic, GET(), PUT(), dynamic (+7 more)

### Community 87 - "_d"
Cohesion: 0.06
Nodes (7): _d, ib(), j4(), Qe(), rv, yu, oy()

### Community 89 - "E"
Cohesion: 0.13
Nodes (14): At(), B(), Be(), E(), Ge(), gg, He(), ii() (+6 more)

### Community 90 - "vt"
Cohesion: 0.06
Nodes (21): aw, b2(), bf(), c0, Fo(), g2(), Jx(), kQ (+13 more)

### Community 91 - "BC"
Cohesion: 0.21
Nodes (3): BC, ku(), UC()

### Community 92 - "Ot"
Cohesion: 0.20
Nodes (4): $e(), Ot(), v4(), vC

### Community 95 - "No"
Cohesion: 0.09
Nodes (5): Gd(), No(), vy, Zo(), rf()

### Community 97 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.33
Nodes (6): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak Baca API Publik Layanan dan Testimoni, Kontrak CMS Mitra dan Konsep

### Community 100 - "ai"
Cohesion: 0.22
Nodes (3): ag(), ai, si

### Community 101 - "ArDemoClient.tsx"
Cohesion: 0.10
Nodes (27): 11.21. WebAR Interactive Demo (`/ar-demo`), three, ArDemoPage(), metadata, ArDemoClient(), ArScannerView, ArSimulatorView, DEFAULT_INITIAL_TARGETS (+19 more)

### Community 104 - "lu"
Cohesion: 0.25
Nodes (3): e1, lu(), zf()

### Community 105 - "lib/auth.ts"
Cohesion: 0.13
Nodes (20): logoutAction(), loginAction(), LoginState, initialState, LoginForm(), ProtectedAdminLayout(), adminHeaderLayout, AdminHeader() (+12 more)

### Community 106 - "ps"
Cohesion: 0.16
Nodes (3): fy, ps(), Q5

### Community 107 - "ee"
Cohesion: 0.13
Nodes (11): bQ(), ee, fQ(), gQ(), mQ(), rl(), Ub(), We (+3 more)

### Community 110 - "bu"
Cohesion: 0.12
Nodes (6): bu(), c1, l1, p1, u1, yn

### Community 111 - "ReaderErrorBoundary.tsx"
Cohesion: 0.29
Nodes (3): ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState

### Community 112 - ".databaseAction"
Cohesion: 0.20
Nodes (3): ko, wx, hf()

### Community 113 - "ff"
Cohesion: 0.10
Nodes (6): ff(), gu, mf, mu, wf, mf()

### Community 114 - ".add"
Cohesion: 0.17
Nodes (12): a2(), bm(), ds(), ge(), hd(), i2(), l2(), lb() (+4 more)

### Community 115 - "k1"
Cohesion: 0.10
Nodes (3): $1, Cm(), k1

### Community 116 - "o3"
Cohesion: 0.20
Nodes (4): ao(), kl, o3(), pl()

### Community 119 - "ci"
Cohesion: 0.18
Nodes (6): bb(), ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.18
Nodes (11): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+3 more)

### Community 121 - "impact-concept-data.ts"
Cohesion: 0.08
Nodes (33): react-dom, AdminConceptsPage(), blank, conceptCategoryEndpoint, ConceptCategoryManager(), Props, ConceptFormModal(), ConceptFormModalProps (+25 more)

### Community 123 - "20261026_ar_trackers_objects_crud.sql"
Cohesion: 0.70
Nodes (4): idx_ar_objects_tracker, idx_ar_trackers_active, public.ar_objects, public.ar_trackers

### Community 124 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 127 - "va"
Cohesion: 0.09
Nodes (4): dy, gy, ly, va

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.22
Nodes (9): 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), 2. Kategori Katalog Konsep (JSON konten Homepage), 3. Katalog Konsep Pemotretan Terkurasi (JSON konten Homepage) (+1 more)

### Community 130 - "ar/page.tsx"
Cohesion: 0.22
Nodes (17): mockObjects, mockTrackers, AdminArPage(), acceptForKind, AdminArAssetInput(), AdminArAssetInputProps, Wrapper(), ArUploadKind (+9 more)

### Community 132 - "M"
Cohesion: 0.22
Nodes (3): c(), h(), M

### Community 133 - "d1"
Cohesion: 0.17
Nodes (8): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, d1, h1

### Community 134 - ".getConfig"
Cohesion: 0.10
Nodes (5): by, Fa, getConfig(), gf(), YY()

### Community 135 - "testimonial-stats.ts"
Cohesion: 0.50
Nodes (3): calculateTestimonialStats(), TestimonialStatItem, TestimonialStats

### Community 136 - "SchoolDialog"
Cohesion: 0.50
Nodes (3): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), SchoolDialog()

### Community 144 - "Sl"
Cohesion: 0.29
Nodes (3): Io(), Sl, ff()

### Community 147 - "yo"
Cohesion: 0.09
Nodes (8): ik(), Oe, r3(), t1, Tm, y3(), yo, tf()

### Community 148 - "2. Field publik"
Cohesion: 0.33
Nodes (5): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2. Field publik, Konsep dan kategori, Layanan, Testimoni

### Community 150 - "yearbook-data.ts"
Cohesion: 0.13
Nodes (19): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), DEMO_YEARBOOKS, getYearbookBySlug(), getYearbookBySlugForMember(), getYearbooksForMember() (+11 more)

### Community 154 - "Iu"
Cohesion: 0.08
Nodes (13): ax(), cw, Da, dx(), Ha, Iu(), lx(), o0 (+5 more)

### Community 155 - "fi"
Cohesion: 0.32
Nodes (5): Ab(), f3(), fi(), ho(), p3()

### Community 156 - ".dispose"
Cohesion: 0.11
Nodes (3): hG, lQ(), wm

### Community 162 - ".has"
Cohesion: 0.14
Nodes (3): m1, qg, UY()

### Community 167 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 180 - "4. Ruang Lingkup Produk (Product Scope)"
Cohesion: 0.40
Nodes (5): 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), CMS Mitra dan Katalog Konsep

### Community 184 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

## Knowledge Gaps
- **531 isolated node(s):** `cameraFixture`, `y`, `u`, `v`, `env` (+526 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1149 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **51 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `a`, `X`, `Ga`, `_Y`, `C`, `.push`, `.runWebGLProgram`, `QQ`, `Eo`, `Cl`, `G`, `.get`, `W`, `i1`, `au`, `hi`, `vl`, `.slice`, `F`, `mr`, `$t`, `eb`, `ie`, `Kp`, `Ur`, `i`, `.addWeight`, `wN`, `sT`, `ty`, `_d`, `mi`, `E`, `vt`, `BC`, `Ot`, `Il`, `No`, `hE`, `Q3`, `v1`, `.invokeCallHook`, `f1`, `lu`, `ps`, `ee`, `zy`, `vf`, `bu`, `.databaseAction`, `ff`, `.add`, `k1`, `o3`, `cy`, `zf`, `n1`, `b1`, `ey`, `va`, `xy`, `z3`, `M`, `d1`, `.getConfig`, `H3`, `Bl`, `h0`, `u3`, `e0`, `Sl`, `If`, `Pb`, `yo`, `JY`, `Iu`, `fi`, `.dispose`, `hy`, `K3`, `J3`, `.has`, `$3`, `z1`?**
  _High betweenness centrality (0.268) - this node is a cross-community bridge._
- **Why does `three` connect `ArDemoClient.tsx` to `package.json`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `ar/page.tsx`, `schools.ts`, `react`, `next`, `YearbookPagesEditor.tsx`, `pdf/route.ts`, `testimonial-stats.ts`, `getAdminIdentity`, `@testing-library/react`, `yearbook-management.ts`, `catalog/[resource]/route.ts`, `(protected)/yearbooks/page.tsx`, `yearbook-data.ts`, `yearbook-assets.ts`, `YearbookReader.tsx`, `YearbookPageView.tsx`, `member-auth.ts`, `member-management.ts`, `[...asset]/route.ts`, `PdfPageView.test.tsx`, `ar/upload/route.ts`, `admin-feedback-state.ts`, `testimonials/page.tsx`, `ArDemoClient.tsx`, `lib/auth.ts`, `impact-concept-data.ts`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._