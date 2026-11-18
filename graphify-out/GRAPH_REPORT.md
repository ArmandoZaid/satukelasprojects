# Graph Report - satukelasprojects  (2026-11-18)

## Corpus Check
- 302 files · ~641,910 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .example 2, .css 2)

## Summary
- 4242 nodes · 13200 edges · 167 communities (118 shown, 49 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 753 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7617e509`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- react
- rate-limit.ts
- next
- compilerOptions
- mindar-image-three.prod.js
- YearbookPagesEditor.tsx
- yearbook-pdf.ts
- cu
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- getAdminIdentity
- catalog/[resource]/route.ts
- $
- yearbook-management.ts
- yearbook-assets.ts
- ly
- schema.sql
- vitest
- public.admin_save_member
- leads.ts
- U
- API Publik Konten Satukelas Projects
- Fu
- testimonials/page.tsx
- leads/page.tsx
- .push
- qt
- YearbookReader.tsx
- .save
- C
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- impact-concept-data.ts
- G
- .get
- devDependencies
- dependencies
- QQ
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- member-management.ts
- .variable
- au
- mi
- vl
- createAdminServiceClient
- verify-r2-local.mjs
- F
- mr
- FlipbookAdapter.tsx
- README.md
- wa
- f1
- eb
- ie
- hi
- k1
- Ur
- types/index.ts
- ar-upload.ts
- i
- Rilis Git → Supabase → Dokploy
- UI/UX Requirements and Design System
- AdminFeedback.tsx
- Et
- 10. Responsive behavior
- 4. Design tokens
- ff
- kQ
- sT
- ib
- .databaseAction
- 11. Route-specific public requirements
- di
- _d
- yu
- .add
- E
- o
- .getConfig
- 3. Langkah Setup di Dashboard Dokploy
- Mt
- ee
- No
- hE
- Ie
- ai
- v1
- Wo
- ArDemoClient.tsx
- .invokeCallHook
- YearbookRecord
- Bo
- isServerSupabaseConfigured
- Ot
- d1
- Eo
- vf
- bu
- Kp
- Lo
- zy
- yR
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- o3
- y3
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- va
- .has
- 20261026_ar_trackers_objects_crud.sql
- helpers/auth.ts
- b1
- ey
- wy
- BC
- 2. Kamus Data (Data Dictionary)
- fi
- z3
- M
- h1
- cy
- xp
- fh
- H3
- xu
- AdminArAssetInput.tsx
- li
- Ee
- SchoolDialog
- Satukelas Projects — Official Web & Admin CMS
- 2. Design philosophy
- 6. Layout and composition
- J
- .addWeight
- 3. Color system
- yearbook-data.ts
- i1
- ne
- br
- Kt
- wN
- wR
- Q3
- J3
- scripts
- YY
- Audit Proyek Satukelas Projects — 16 November 2026
- Optional Cloudflare R2 object storage
- [...asset]/route.ts
- qn
- K3
- z1

## God Nodes (most connected - your core abstractions)
1. `$` - 900 edges
2. `C()` - 139 edges
3. `F()` - 122 edges
4. `X()` - 119 edges
5. `e()` - 119 edges
6. `next` - 105 edges
7. `vitest` - 102 edges
8. `getAdminIdentity()` - 91 edges
9. `G` - 83 edges
10. `W` - 80 edges

## Surprising Connections (you probably didn't know these)
- `5.7 Spesifikasi WebAR Interactive Demo (FR-31)` --references--> `TargetPreviewModal()`  [INFERRED]
  docs/PRD.md → src/components/ar/TargetPreviewModal.tsx
- `11.21. WebAR Interactive Demo (`/ar-demo`)` --references--> `TargetPreviewModal()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/ar/TargetPreviewModal.tsx
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `3a. Status perbaikan (diperbarui 2026-11-18)` --references--> `getAdminIdentity()`  [INFERRED]
  docs/AUDIT_2026-11-16.md → src/lib/auth.ts
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (167 total, 49 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.11
Nodes (18): eslintConfig, name, private, version, clsx, eslint, eslint-config-next, happy-dom (+10 more)

### Community 1 - "data-service.ts"
Cohesion: 0.10
Nodes (63): mockObjects, mockTrackers, AdminArPage(), AdminBrandingPage(), emptyForm, LogoForm, AdminDashboardPage(), INITIAL_PORTFOLIO_CATEGORIES (+55 more)

### Community 2 - "react"
Cohesion: 0.10
Nodes (45): lucide-react, react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage() (+37 more)

### Community 3 - "rate-limit.ts"
Cohesion: 0.07
Nodes (39): loginAction(), LoginState, mocks, initialState, LoginForm(), AdminLoginPage(), loginMemberAction(), logoutMemberAction() (+31 more)

### Community 4 - "next"
Cohesion: 0.05
Nodes (74): next, AboutClient(), AboutPage(), metadata, metadata, ArticlesPage(), metadata, ArticleDetailPage() (+66 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (134): a5, Ab(), aG, aH, ai, Am, aN, ax() (+126 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.24
Nodes (20): kinds, layouts, UploadProps, YearbookPagesEditor(), addPage(), addPagePhoto(), duplicatePage(), isCoverPage() (+12 more)

### Community 8 - "yearbook-pdf.ts"
Cohesion: 0.05
Nodes (69): @aws-sdk/client-s3, pdf-lib, dynamic, POST(), bytes, mocks, ALLOWED_FORM_KEYS, dynamic (+61 more)

### Community 9 - "cu"
Cohesion: 0.07
Nodes (6): cu, Qa(), ri(), rQ(), tb(), ey()

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "getAdminIdentity"
Cohesion: 0.11
Nodes (54): mocks, DELETE(), GET(), PUT(), RouteParams, GET(), POST(), DELETE() (+46 more)

### Community 15 - "catalog/[resource]/route.ts"
Cohesion: 0.06
Nodes (49): AdminPartnersPage(), Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate() (+41 more)

### Community 16 - "$"
Cohesion: 0.02
Nodes (121): $, $5, aA(), b9(), bI(), c0, c4(), c5 (+113 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.07
Nodes (52): cameraFixture, u, v, y, main(), SAMPLE_YEARBOOKS, SampleBookDefinition, context (+44 more)

### Community 18 - "yearbook-assets.ts"
Cohesion: 0.05
Nodes (57): dynamic, POST(), mocks, dynamic, failure(), HEADERS, POST(), runtime (+49 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "vitest"
Cohesion: 0.11
Nodes (24): react-dom, vitest, AdminYearbooksPage(), { feedback }, school, buildPdfUploadFormData(), deleteYearbookCover(), deleteYearbookRecord() (+16 more)

### Community 25 - "leads.ts"
Cohesion: 0.09
Nodes (34): server-only, DELETE(), dynamic, errorResponse(), PATCH(), UNAUTHORIZED, dynamic, GET() (+26 more)

### Community 26 - "U"
Cohesion: 0.12
Nodes (13): Ft, gN(), If, Io(), Kt, me, Nf(), NR() (+5 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.14
Nodes (14): 1. Ringkasan kontrak, 2. Field publik, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, 7. Formulir konsultasi (`POST /api/leads`), API Publik Konten Satukelas Projects (+6 more)

### Community 29 - "Fu"
Cohesion: 0.17
Nodes (6): Fu(), Pu(), iy(), ky(), ny(), Ot()

### Community 30 - "testimonials/page.tsx"
Cohesion: 0.20
Nodes (15): AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData, DELETE(), dynamic, GET(), PUT(), dynamic (+7 more)

### Community 31 - "leads/page.tsx"
Cohesion: 0.26
Nodes (10): 2. Temuan terbuka, AdminLeadsPage(), formatLeadDate(), INITIAL_LEADS, deleteLead(), getLeads(), fetchMock, readApiError() (+2 more)

### Community 32 - ".push"
Cohesion: 0.02
Nodes (83): $2(), $4(), a0, a3(), a4, a9, aL(), Ba() (+75 more)

### Community 34 - "YearbookReader.tsx"
Cohesion: 0.19
Nodes (13): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState, getYearbookBySlug() (+5 more)

### Community 35 - ".save"
Cohesion: 0.20
Nodes (3): Cm(), d3(), Ua()

### Community 36 - "C"
Cohesion: 0.03
Nodes (124): ak(), aR(), aS(), b2(), Bt(), bv(), C(), Ca() (+116 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.09
Nodes (23): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope) (+15 more)

### Community 39 - "impact-concept-data.ts"
Cohesion: 0.10
Nodes (30): @testing-library/react, AdminConceptsPage(), mocks, blank, conceptCategoryEndpoint, ConceptCategoryManager(), Props, ConceptFormModal() (+22 more)

### Community 40 - "G"
Cohesion: 0.08
Nodes (39): at, bx(), dQ(), Du(), ek(), eL, ex(), fn (+31 more)

### Community 41 - ".get"
Cohesion: 0.04
Nodes (127): AC(), aD(), af(), aQ(), av(), aw, bD, bf() (+119 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, @aws-sdk/client-s3, clsx, @gullabs/react-flipbook, lucide-react, @msgpack/msgpack, next, pdf-lib (+9 more)

### Community 46 - "QQ"
Cohesion: 0.07
Nodes (9): d0, Em(), hG, ky, QQ, u3(), Md(), Yd() (+1 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "member-management.ts"
Cohesion: 0.06
Nodes (62): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+54 more)

### Community 49 - ".variable"
Cohesion: 0.06
Nodes (4): e0, g0, m0, r0

### Community 50 - "au"
Cohesion: 0.07
Nodes (6): au(), Ea(), kI(), si, tI(), WI()

### Community 52 - "vl"
Cohesion: 0.19
Nodes (3): J0(), Q0(), vl

### Community 54 - "createAdminServiceClient"
Cohesion: 0.13
Nodes (30): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+22 more)

### Community 55 - "verify-r2-local.mjs"
Cohesion: 0.29
Nodes (10): check(), keys, main(), png, publicKey(), readObject(), report, request() (+2 more)

### Community 56 - "F"
Cohesion: 0.04
Nodes (65): aE, az, $b, BH, cC, ck(), cz, d9 (+57 more)

### Community 57 - "mr"
Cohesion: 0.06
Nodes (6): dm(), lQ(), mr, Pb(), uQ(), wm

### Community 58 - "FlipbookAdapter.tsx"
Cohesion: 0.14
Nodes (12): @gullabs/react-flipbook, pdfjs-dist, FlipbookAdapter, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), MockDocument (+4 more)

### Community 60 - "wa"
Cohesion: 0.08
Nodes (22): ce(), dp, eR(), Hl(), hx(), Jd(), JN(), kn() (+14 more)

### Community 62 - "eb"
Cohesion: 0.12
Nodes (9): eb(), hb(), kg, Q, qg(), x(), xg, yg (+1 more)

### Community 63 - "ie"
Cohesion: 0.09
Nodes (9): B(), Gt(), Ht(), ie(), o(), ke(), mg, Rt() (+1 more)

### Community 66 - "Ur"
Cohesion: 0.11
Nodes (4): e3(), qx(), Ur(), Xm()

### Community 67 - "types/index.ts"
Cohesion: 0.08
Nodes (40): ROLE_LABELS, SanitizedMember, authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName() (+32 more)

### Community 68 - "ar-upload.ts"
Cohesion: 0.19
Nodes (16): @msgpack/msgpack, AR_UPLOAD_MAX_BYTES, ArUploadError, dimension(), formats, inspectArUpload(), isoMedia(), record() (+8 more)

### Community 71 - "i"
Cohesion: 0.11
Nodes (22): ab(), bb(), cb(), db(), fb(), gb(), i(), jb() (+14 more)

### Community 72 - "Rilis Git → Supabase → Dokploy"
Cohesion: 0.29
Nodes (7): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Dokploy, Rilis Homepage Marquee, Browser Icon, dan SEO (November 2026), Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.20
Nodes (10): 11.20. Public content API consumption, 11.21. WebAR Interactive Demo (`/ar-demo`), 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 8. Interaction and motion, CMS Mitra & Katalog Konsep, Optional R2 upload behavior (+2 more)

### Community 74 - "AdminFeedback.tsx"
Cohesion: 0.13
Nodes (19): ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer() (+11 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - "ff"
Cohesion: 0.09
Nodes (7): ff(), gu, mf, mu, wf, mf(), uy()

### Community 82 - "ib"
Cohesion: 0.17
Nodes (3): ib, kb, ob()

### Community 83 - ".databaseAction"
Cohesion: 0.18
Nodes (4): h2(), ko, wx, hf()

### Community 84 - "11. Route-specific public requirements"
Cohesion: 0.10
Nodes (21): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+13 more)

### Community 85 - "di"
Cohesion: 0.13
Nodes (6): di(), e1, lu(), Ma(), n1, zf()

### Community 88 - ".add"
Cohesion: 0.32
Nodes (11): a2(), bm(), ge(), hd(), i2(), l2(), lb(), vb() (+3 more)

### Community 89 - "E"
Cohesion: 0.15
Nodes (12): At(), Be(), E(), Ge(), gg, He(), ii(), jt (+4 more)

### Community 90 - "o"
Cohesion: 0.06
Nodes (43): _9, a(), a1(), bs(), dG, eG, eN(), gk() (+35 more)

### Community 91 - ".getConfig"
Cohesion: 0.13
Nodes (4): by, Fa, getConfig(), gf()

### Community 92 - "3. Langkah Setup di Dashboard Dokploy"
Cohesion: 0.13
Nodes (15): 1. Arsitektur Sistem, 2. Persiapan Repositori (Sudah Terpasang), 3. Langkah Setup di Dashboard Dokploy, 4. Cara Menambah Website Lain di VPS (Multi-Website), 5. Panduan Maintenance untuk Hermes Agent di VPS, A. Memberikan Akses Docker ke User Hermes, B. Rutinitas Pembersihan Cache Docker (Disk Housekeeping), C. Watchdog & Auto-Healing Container (+7 more)

### Community 94 - "ee"
Cohesion: 0.17
Nodes (7): ee, gQ(), mQ(), Ub(), We, xQ(), yQ()

### Community 95 - "No"
Cohesion: 0.10
Nodes (3): Gd(), No(), vy

### Community 97 - "Ie"
Cohesion: 0.13
Nodes (3): Ie(), j4(), rv

### Community 98 - "ai"
Cohesion: 0.22
Nodes (3): ag(), ai, si

### Community 101 - "ArDemoClient.tsx"
Cohesion: 0.10
Nodes (26): three, ArDemoPage(), metadata, ArDemoClient(), ArScannerView, ArSimulatorView, DEFAULT_INITIAL_TARGETS, ArScannerView() (+18 more)

### Community 102 - ".invokeCallHook"
Cohesion: 0.09
Nodes (4): $1, g1, oy, xy

### Community 103 - "YearbookRecord"
Cohesion: 0.36
Nodes (8): EditorProps, YearbookPdfUploadProps, FlipbookAdapterProps, DemoYearbook, YearbookCoverProps, YearbookPageViewProps, YearbookReaderProps, YearbookRecord

### Community 104 - "Bo"
Cohesion: 0.25
Nodes (3): Bo, s1, If()

### Community 105 - "isServerSupabaseConfigured"
Cohesion: 0.09
Nodes (38): @supabase/supabase-js, logoutAction(), dynamic, GET(), dynamic, GET(), mocks, GET() (+30 more)

### Community 106 - "Ot"
Cohesion: 0.10
Nodes (7): $e(), fy, Ot(), ps(), Q5, v4(), vC

### Community 110 - "bu"
Cohesion: 0.14
Nodes (5): bu(), c1, l1, u1, yn

### Community 111 - "Kp"
Cohesion: 0.24
Nodes (3): f0, km(), Kp

### Community 114 - "yR"
Cohesion: 0.24
Nodes (4): ds(), Ud(), yR, zC()

### Community 115 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.29
Nodes (7): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak Baca API Publik Layanan dan Testimoni, Kontrak CMS Mitra dan Konsep, Optional R2 storage contract (no database migration)

### Community 116 - "o3"
Cohesion: 0.16
Nodes (4): ao(), Cl, kl, o3()

### Community 117 - "y3"
Cohesion: 0.10
Nodes (6): Oe, QY, r3(), t1, Tm, y3()

### Community 119 - "ci"
Cohesion: 0.20
Nodes (5): ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.13
Nodes (15): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+7 more)

### Community 122 - ".has"
Cohesion: 0.10
Nodes (4): m1, qg, UY(), _Y()

### Community 123 - "20261026_ar_trackers_objects_crud.sql"
Cohesion: 0.70
Nodes (4): idx_ar_objects_tracker, idx_ar_trackers_active, public.ar_objects, public.ar_trackers

### Community 124 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 126 - "ey"
Cohesion: 0.18
Nodes (3): ap, b3(), ey()

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.12
Nodes (15): 2.10. Tabel `ar_trackers` (Marker Target WebAR), 2.11. Tabel `ar_objects` (Objek Proyeksi AR), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand) (+7 more)

### Community 130 - "fi"
Cohesion: 0.32
Nodes (4): fi(), fQ(), ho(), p3()

### Community 132 - "M"
Cohesion: 0.22
Nodes (3): c(), h(), M

### Community 133 - "h1"
Cohesion: 0.25
Nodes (7): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, h1

### Community 135 - "xp"
Cohesion: 0.08
Nodes (3): $0, L0, xp

### Community 138 - "xu"
Cohesion: 0.22
Nodes (6): Go(), xu, ay(), ry(), vt(), xf()

### Community 139 - "AdminArAssetInput.tsx"
Cohesion: 0.43
Nodes (5): acceptForKind, AdminArAssetInput(), AdminArAssetInputProps, Wrapper(), ArUploadKind

### Community 140 - "li"
Cohesion: 0.14
Nodes (5): Fb(), li, mi, ui, xb

### Community 141 - "Ee"
Cohesion: 0.40
Nodes (3): Ee(), hh, xe

### Community 142 - "SchoolDialog"
Cohesion: 0.50
Nodes (3): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), SchoolDialog()

### Community 143 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.25
Nodes (8): 🛠️ Cara Menjalankan Proyek Lokal, 🚀 Deployment, 📚 Dokumentasi Proyek, 🔐 Environment Variables, Perintah kualitas, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase, 🚀 Tech Stack

### Community 144 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 145 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 147 - ".addWeight"
Cohesion: 0.07
Nodes (5): ay, ny(), o1, p0, r1

### Community 149 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 150 - "yearbook-data.ts"
Cohesion: 0.13
Nodes (14): book, page, photo, uploadYearbookAsset(), YearbookAssetUpload(), DEMO_YEARBOOKS, getYearbookBySlugForMember(), getYearbooksForMember() (+6 more)

### Community 151 - "i1"
Cohesion: 0.17
Nodes (4): bp, i1, v3(), w1

### Community 154 - "ne"
Cohesion: 0.07
Nodes (19): cp, Da, Ha, Iu(), iw(), kf, ne(), nw (+11 more)

### Community 156 - "Kt"
Cohesion: 0.08
Nodes (4): It, Kt, qb(), zb()

### Community 157 - "wN"
Cohesion: 0.10
Nodes (4): Il, Jx(), Md(), wN()

### Community 158 - "wR"
Cohesion: 0.25
Nodes (3): hy, ui, wR()

### Community 159 - "Q3"
Cohesion: 0.16
Nodes (3): $3, Q3, vb

### Community 161 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 167 - "Audit Proyek Satukelas Projects — 16 November 2026"
Cohesion: 0.33
Nodes (6): 1. Hasil verifikasi otomatis, 3. Perbaikan dokumentasi pada audit ini, 3a. Status perbaikan (diperbarui 2026-11-18), 3b. Audit SEO (2026-11-18, produksi), 4. Urutan perbaikan yang disarankan, Audit Proyek Satukelas Projects — 16 November 2026

### Community 168 - "Optional Cloudflare R2 object storage"
Cohesion: 0.25
Nodes (8): Compatibility and deletes, Hasil verifikasi lokal, Mulai pengujian lokal (Bahasa Indonesia), Operational boundaries and verification, Optional Cloudflare R2 object storage, Public/private mapping, Scope and activation, Where are the limits set?

### Community 169 - "[...asset]/route.ts"
Cohesion: 0.22
Nodes (9): nextConfig, allowedExtensions, AssetContext, contentTypes, GET(), notFound(), runtime, load() (+1 more)

## Knowledge Gaps
- **611 isolated node(s):** `cameraFixture`, `y`, `u`, `v`, `env` (+606 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1249 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **49 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `cu`, `ly`, `U`, `Fu`, `.push`, `.save`, `C`, `G`, `.get`, `QQ`, `.variable`, `au`, `mi`, `vl`, `F`, `mr`, `wa`, `f1`, `eb`, `ie`, `hi`, `k1`, `Ur`, `i`, `ff`, `kQ`, `sT`, `.databaseAction`, `di`, `_d`, `yu`, `.add`, `E`, `o`, `.getConfig`, `Mt`, `ee`, `No`, `hE`, `Ie`, `v1`, `Wo`, `.invokeCallHook`, `Bo`, `Ot`, `d1`, `Eo`, `vf`, `bu`, `Kp`, `Lo`, `zy`, `yR`, `o3`, `y3`, `zf`, `va`, `.has`, `b1`, `ey`, `wy`, `BC`, `fi`, `z3`, `M`, `h1`, `cy`, `xp`, `H3`, `xu`, `li`, `.addWeight`, `i1`, `ne`, `br`, `wN`, `wR`, `Q3`, `J3`, `YY`, `K3`, `z1`?**
  _High betweenness centrality (0.305) - this node is a cross-community bridge._
- **Why does `three` connect `ArDemoClient.tsx` to `package.json`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `react`, `rate-limit.ts`, `next`, `YearbookPagesEditor.tsx`, `yearbook-pdf.ts`, `AdminArAssetInput.tsx`, `getAdminIdentity`, `catalog/[resource]/route.ts`, `yearbook-management.ts`, `yearbook-assets.ts`, `yearbook-data.ts`, `leads.ts`, `testimonials/page.tsx`, `leads/page.tsx`, `YearbookReader.tsx`, `YearbookPageView.tsx`, `impact-concept-data.ts`, `[...asset]/route.ts`, `member-management.ts`, `createAdminServiceClient`, `FlipbookAdapter.tsx`, `types/index.ts`, `ar-upload.ts`, `AdminFeedback.tsx`, `ArDemoClient.tsx`, `isServerSupabaseConfigured`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._