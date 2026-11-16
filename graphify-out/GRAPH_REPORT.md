# Graph Report - satukelasprojects  (2026-11-16)

## Corpus Check
- 287 files · ~634,510 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .example 2, .css 2)

## Summary
- 4144 nodes · 12944 edges · 181 communities (112 shown, 69 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 743 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3735f71f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- (protected)/portfolio/page.tsx
- member-auth.ts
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
- parsePartners
- $
- yearbook-management.ts
- yearbook-assets.ts
- ly
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- X
- ref_node_fs
- API Publik Konten Satukelas Projects
- Fu
- seo.ts
- Ga
- .push
- eb
- yearbook-reader-model.ts
- hG
- C
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- catalog/[resource]/route.ts
- G
- .get
- devDependencies
- dependencies
- QQ
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- member-management.ts
- g0
- au
- mi
- vl
- createAdminServiceClient
- verify-r2-local.mjs
- F
- mr
- YearbookReader.tsx
- README.md
- $t
- f1
- Q
- ie
- Fa
- PdfPageView.test.tsx
- Ur
- vitest
- ar-upload.ts
- i
- Rilis Git → Supabase → Dokploy
- UI/UX Requirements and Design System
- AdminFeedback.tsx
- Et
- 10. Responsive behavior
- 4. Design tokens
- ff
- vt
- sT
- .dispose
- tp
- 11. Route-specific public requirements
- s1
- _d
- yu
- .add
- E
- a
- .getConfig
- 3. Langkah Setup di Dashboard Dokploy
- Mt
- We
- No
- hE
- .fetch
- ps
- k1
- Wo
- types/index.ts
- .invokeCallHook
- ee
- lib/auth.ts
- Ot
- Il
- wf
- vf
- d1
- Kp
- az
- It
- yR
- Kt
- o3
- _Y
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- va
- .has
- 20261026_ar_trackers_objects_crud.sql
- helpers/auth.ts
- b1
- ey
- e0
- BC
- 2. Kamus Data (Data Dictionary)
- fi
- z3
- M
- h1
- cy
- L0
- uL
- H3
- xu
- AdminArAssetInput.tsx
- li
- ReaderErrorBoundary.tsx
- r0
- Satukelas Projects — Official Web & Admin CMS
- $0
- .toString
- .addWeight
- t1
- 3. Color system
- yearbook-data.ts
- i1
- xp
- Fb
- ne
- dx
- zb
- wN
- hy
- Q3
- J3
- scripts
- m0
- $3
- oy
- YY
- Audit Proyek Satukelas Projects — 16 November 2026
- Optional Cloudflare R2 object storage
- [...asset]/route.ts
- yearbooks/schools-ui.test.tsx
- qn
- K3
- ex
- .removeModel
- yl
- u3
- .createProgram
- z1
- qx
- WI

## God Nodes (most connected - your core abstractions)
1. `$` - 900 edges
2. `C()` - 139 edges
3. `F()` - 122 edges
4. `X()` - 119 edges
5. `e()` - 119 edges
6. `next` - 99 edges
7. `vitest` - 95 edges
8. `G` - 83 edges
9. `getAdminIdentity()` - 82 edges
10. `W` - 80 edges

## Surprising Connections (you probably didn't know these)
- `5.7 Spesifikasi WebAR Interactive Demo (FR-31)` --references--> `TargetPreviewModal()`  [INFERRED]
  docs/PRD.md → src/components/ar/TargetPreviewModal.tsx
- `11.21. WebAR Interactive Demo (`/ar-demo`)` --references--> `TargetPreviewModal()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/ar/TargetPreviewModal.tsx
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts
- `4. Data kosong dan kegagalan` --references--> `readLocalContent()`  [INFERRED]
  docs/PUBLIC_CONTENT_API.md → src/lib/local-content-store.ts

## Import Cycles
- None detected.

## Communities (181 total, 69 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.11
Nodes (18): eslintConfig, name, private, version, clsx, eslint, eslint-config-next, happy-dom (+10 more)

### Community 1 - "data-service.ts"
Cohesion: 0.08
Nodes (71): 2. Temuan terbuka, AdminArPage(), AdminLeadsPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, DELETE(), dynamic (+63 more)

### Community 2 - "(protected)/portfolio/page.tsx"
Cohesion: 0.10
Nodes (42): AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage(), AdminPortfolioPage(), AdminServicesPage() (+34 more)

### Community 3 - "member-auth.ts"
Cohesion: 0.08
Nodes (40): cookieState, load(), PNG, signInMember(), cookieState, PDF_MAGIC, signInMember(), loginMemberAction() (+32 more)

### Community 4 - "next"
Cohesion: 0.07
Nodes (60): lucide-react, next, react, AboutClient(), AboutPage(), metadata, metadata, AdminBrandingPage() (+52 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (118): Ab(), aH, Am, bG, BH, Bo, cH, cx() (+110 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.24
Nodes (20): kinds, layouts, UploadProps, YearbookPagesEditor(), addPage(), addPagePhoto(), duplicatePage(), isCoverPage() (+12 more)

### Community 8 - "yearbook-pdf.ts"
Cohesion: 0.07
Nodes (42): ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime, book (+34 more)

### Community 9 - "cu"
Cohesion: 0.09
Nodes (4): cu, Md(), Qa(), Sm()

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "getAdminIdentity"
Cohesion: 0.11
Nodes (51): mocks, DELETE(), GET(), PUT(), RouteParams, GET(), POST(), DELETE() (+43 more)

### Community 15 - "parsePartners"
Cohesion: 0.12
Nodes (20): @testing-library/react, { feedback }, AdminPartnersPage(), Form(), PartnersManager(), deletePartner(), save(), readPartners() (+12 more)

### Community 16 - "$"
Cohesion: 0.01
Nodes (151): $, $2(), $5, a4, a5, aA(), aG, ai (+143 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.11
Nodes (41): main(), SAMPLE_YEARBOOKS, SampleBookDefinition, DELETE(), dynamic, GET(), parseYear(), PUT() (+33 more)

### Community 18 - "yearbook-assets.ts"
Cohesion: 0.05
Nodes (74): @aws-sdk/client-s3, dynamic, POST(), bytes, mocks, dynamic, POST(), dynamic (+66 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.24
Nodes (16): AdminYearbooksPage(), buildPdfUploadFormData(), deleteYearbookCover(), deleteYearbookRecord(), FileValidationResult, filterYearbooksBySchool(), formatFileSize(), getYearbookSourceType() (+8 more)

### Community 25 - "X"
Cohesion: 0.09
Nodes (51): AC(), af(), Be, bw(), Ct(), DC(), dw(), Ef() (+43 more)

### Community 26 - "ref_node_fs"
Cohesion: 0.07
Nodes (20): cameraFixture, u, v, y, context, PNG, mockDelete, mockRedirect (+12 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.12
Nodes (15): 2.1. Tabel `services` (Katalog Layanan Kreatif), 1. Ringkasan kontrak, 2. Field publik, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, API Publik Konten Satukelas Projects (+7 more)

### Community 29 - "Fu"
Cohesion: 0.22
Nodes (3): Fu(), Pu(), ky()

### Community 30 - "seo.ts"
Cohesion: 0.15
Nodes (18): generateMetadata(), ContactPage(), metadata, dynamic, geistSans, generateMetadata(), RootLayout(), generateMetadata() (+10 more)

### Community 31 - "Ga"
Cohesion: 0.15
Nodes (15): aN, Bt(), Cn(), Ga(), Hm(), Hn(), Ht(), iG (+7 more)

### Community 32 - ".push"
Cohesion: 0.03
Nodes (43): $4(), _9, a9, Ba(), Bb(), c3(), cf(), df() (+35 more)

### Community 34 - "yearbook-reader-model.ts"
Cohesion: 0.33
Nodes (9): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), getYearbookPageCount(), getYearbookPageOptions(), ReaderSource, pdfBook (+1 more)

### Community 36 - "C"
Cohesion: 0.04
Nodes (97): a1(), ak(), ap, aR(), aS(), av(), bs(), bv() (+89 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.40
Nodes (9): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+1 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.09
Nodes (23): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope) (+15 more)

### Community 39 - "catalog/[resource]/route.ts"
Cohesion: 0.06
Nodes (59): AdminConceptsPage(), Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate() (+51 more)

### Community 40 - "G"
Cohesion: 0.06
Nodes (51): a3(), at, br, bx(), cp, dQ(), Du(), ek() (+43 more)

### Community 41 - ".get"
Cohesion: 0.06
Nodes (65): aD(), bD, bf(), bz(), Cd(), cr(), Dd(), Do() (+57 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, @aws-sdk/client-s3, clsx, @gullabs/react-flipbook, lucide-react, @msgpack/msgpack, next, pdf-lib (+9 more)

### Community 46 - "QQ"
Cohesion: 0.05
Nodes (48): d0, $e(), Em(), Gt, is(), K(), ky, Lo (+40 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "member-management.ts"
Cohesion: 0.12
Nodes (38): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+30 more)

### Community 50 - "au"
Cohesion: 0.10
Nodes (3): au(), zI(), qf()

### Community 52 - "vl"
Cohesion: 0.07
Nodes (7): hi, J0(), Q0(), vl, ag(), ai, si

### Community 54 - "createAdminServiceClient"
Cohesion: 0.13
Nodes (29): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+21 more)

### Community 55 - "verify-r2-local.mjs"
Cohesion: 0.26
Nodes (11): pdf-lib, check(), keys, main(), png, publicKey(), readObject(), report (+3 more)

### Community 56 - "F"
Cohesion: 0.06
Nodes (49): aE, $b, b9(), cC, ck(), d9, Db(), di() (+41 more)

### Community 57 - "mr"
Cohesion: 0.06
Nodes (16): aQ(), cQ(), dm(), hp, iQ(), lQ(), mr, oQ() (+8 more)

### Community 58 - "YearbookReader.tsx"
Cohesion: 0.18
Nodes (14): @gullabs/react-flipbook, pdfjs-dist, EditorProps, YearbookPdfUploadProps, FlipbookAdapter, FlipbookAdapterHandle, FlipbookAdapterProps, openYearbookPdf() (+6 more)

### Community 60 - "$t"
Cohesion: 0.08
Nodes (27): c2(), ce(), Ci(), e2(), Hl(), hx(), Ia(), Jo() (+19 more)

### Community 62 - "Q"
Cohesion: 0.11
Nodes (6): hb(), Q, qg(), x(), yg, zg

### Community 63 - "ie"
Cohesion: 0.10
Nodes (7): B(), Ht(), ie(), o(), ke(), Rt(), Ze()

### Community 65 - "PdfPageView.test.tsx"
Cohesion: 0.24
Nodes (6): PdfPageView(), MockDocument, MockElement, MockNode, setupDOM(), getPdfCanvasScale()

### Community 66 - "Ur"
Cohesion: 0.12
Nodes (3): d3(), Ua(), Ur()

### Community 67 - "vitest"
Cohesion: 0.06
Nodes (61): @supabase/ssr, @supabase/supabase-js, vitest, authorize(), DELETE(), fallbacks, GET(), isRecord() (+53 more)

### Community 68 - "ar-upload.ts"
Cohesion: 0.19
Nodes (16): @msgpack/msgpack, AR_UPLOAD_MAX_BYTES, ArUploadError, dimension(), formats, inspectArUpload(), isoMedia(), record() (+8 more)

### Community 71 - "i"
Cohesion: 0.09
Nodes (24): f2(), ab(), bb(), cb(), db(), fb(), gb(), i() (+16 more)

### Community 72 - "Rilis Git → Supabase → Dokploy"
Cohesion: 0.29
Nodes (7): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Dokploy, Rilis Homepage Marquee, Browser Icon, dan SEO (November 2026), Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.11
Nodes (18): 11.20. Public content API consumption, 11.21. WebAR Interactive Demo (`/ar-demo`), 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons (+10 more)

### Community 74 - "AdminFeedback.tsx"
Cohesion: 0.12
Nodes (21): logoutAction(), ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState (+13 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - "ff"
Cohesion: 0.20
Nodes (3): ff(), gu, uy()

### Community 80 - "vt"
Cohesion: 0.14
Nodes (6): aw, c0, kQ, ow, vt(), fh()

### Community 82 - ".dispose"
Cohesion: 0.15
Nodes (3): ib, kb, ob()

### Community 83 - "tp"
Cohesion: 0.16
Nodes (5): h2(), ko, To, tp(), hf()

### Community 84 - "11. Route-specific public requirements"
Cohesion: 0.08
Nodes (24): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+16 more)

### Community 85 - "s1"
Cohesion: 0.10
Nodes (6): e1, lu(), Ma(), n1, s1, zf()

### Community 87 - "yu"
Cohesion: 0.11
Nodes (3): ib(), yu, oy()

### Community 88 - ".add"
Cohesion: 0.30
Nodes (11): a2(), bm(), ge(), hd(), i2(), l2(), lb(), m1 (+3 more)

### Community 89 - "E"
Cohesion: 0.13
Nodes (14): At(), Be(), E(), Ge(), gg, He(), ii(), jg (+6 more)

### Community 90 - "a"
Cohesion: 0.08
Nodes (27): a(), Cm(), eN(), Gm(), a(), i(), id(), Io() (+19 more)

### Community 91 - ".getConfig"
Cohesion: 0.13
Nodes (4): by, getConfig(), gf(), QY

### Community 92 - "3. Langkah Setup di Dashboard Dokploy"
Cohesion: 0.13
Nodes (15): 1. Arsitektur Sistem, 2. Persiapan Repositori (Sudah Terpasang), 3. Langkah Setup di Dashboard Dokploy, 4. Cara Menambah Website Lain di VPS (Multi-Website), 5. Panduan Maintenance untuk Hermes Agent di VPS, A. Memberikan Akses Docker ke User Hermes, B. Rutinitas Pembersihan Cache Docker (Disk Housekeeping), C. Watchdog & Auto-Healing Container (+7 more)

### Community 94 - "We"
Cohesion: 0.27
Nodes (5): bQ(), gQ(), mQ(), rl(), We

### Community 95 - "No"
Cohesion: 0.11
Nodes (3): Gd(), No(), vy

### Community 98 - "ps"
Cohesion: 0.17
Nodes (3): fy, ps(), Q5

### Community 101 - "types/index.ts"
Cohesion: 0.07
Nodes (36): three, mockObjects, mockTrackers, ArDemoPage(), metadata, ArDemoClient(), ArScannerView, ArSimulatorView (+28 more)

### Community 102 - ".invokeCallHook"
Cohesion: 0.10
Nodes (4): $1, g1, xy, zy

### Community 104 - "ee"
Cohesion: 0.24
Nodes (5): ee, fQ(), Ub(), xQ(), yQ()

### Community 105 - "lib/auth.ts"
Cohesion: 0.12
Nodes (21): loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), createInput, member, mocks (+13 more)

### Community 106 - "Ot"
Cohesion: 0.20
Nodes (3): Ot(), v4(), vC

### Community 108 - "wf"
Cohesion: 0.18
Nodes (4): mf, mu, wf, mf()

### Community 110 - "d1"
Cohesion: 0.09
Nodes (7): bu(), c1, d1, l1, p1, u1, yn

### Community 111 - "Kp"
Cohesion: 0.39
Nodes (3): f0, km(), Kp

### Community 112 - "az"
Cohesion: 0.18
Nodes (7): az, iC(), rC(), sC, u2(), Xb(), xi()

### Community 114 - "yR"
Cohesion: 0.11
Nodes (6): ds(), n2(), Ud(), wx, yR, zC()

### Community 116 - "o3"
Cohesion: 0.15
Nodes (5): ao(), Cl, kl, o3(), pl()

### Community 117 - "_Y"
Cohesion: 0.07
Nodes (14): h0, ip, Oe, Os(), Qb, r3(), ry, Tm (+6 more)

### Community 119 - "ci"
Cohesion: 0.20
Nodes (5): ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.13
Nodes (15): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+7 more)

### Community 122 - ".has"
Cohesion: 0.11
Nodes (7): Bl(), Jd(), OC(), Pa(), qg, ri(), Um()

### Community 123 - "20261026_ar_trackers_objects_crud.sql"
Cohesion: 0.70
Nodes (4): idx_ar_objects_tracker, idx_ar_trackers_active, public.ar_objects, public.ar_trackers

### Community 124 - "helpers/auth.ts"
Cohesion: 0.19
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 128 - "BC"
Cohesion: 0.14
Nodes (7): BC, ku(), UC(), vb(), x2(), YC(), fy()

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.10
Nodes (20): 1. Diagram Relasi Entitas (Mermaid ERD), 2.10. Tabel `ar_trackers` (Marker Target WebAR), 2.11. Tabel `ar_objects` (Objek Proyeksi AR), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand) (+12 more)

### Community 130 - "fi"
Cohesion: 0.32
Nodes (5): f3(), fi(), ho(), Jx(), p3()

### Community 131 - "z3"
Cohesion: 0.22
Nodes (3): X3, z3(), wb()

### Community 132 - "M"
Cohesion: 0.22
Nodes (3): c(), h(), M

### Community 133 - "h1"
Cohesion: 0.25
Nodes (7): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, h1

### Community 136 - "uL"
Cohesion: 0.25
Nodes (4): QL(), uL(), xo(), sf()

### Community 138 - "xu"
Cohesion: 0.32
Nodes (4): xu, ay(), ry(), vt()

### Community 139 - "AdminArAssetInput.tsx"
Cohesion: 0.43
Nodes (5): acceptForKind, AdminArAssetInput(), AdminArAssetInputProps, Wrapper(), ArUploadKind

### Community 141 - "ReaderErrorBoundary.tsx"
Cohesion: 0.29
Nodes (3): ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState

### Community 143 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.25
Nodes (8): 🛠️ Cara Menjalankan Proyek Lokal, 🚀 Deployment, 📚 Dokumentasi Proyek, 🔐 Environment Variables, Perintah kualitas, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase, 🚀 Tech Stack

### Community 146 - ".toString"
Cohesion: 0.08
Nodes (12): aL(), b2(), g2(), ol(), QI, s3(), sv, sx() (+4 more)

### Community 147 - ".addWeight"
Cohesion: 0.06
Nodes (5): ay, o1, r1, ty(), wy

### Community 149 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 150 - "yearbook-data.ts"
Cohesion: 0.10
Nodes (19): react-dom, book, page, photo, uploadYearbookAsset(), YearbookAssetUpload(), DEMO_YEARBOOKS, getYearbookBySlug() (+11 more)

### Community 154 - "ne"
Cohesion: 0.06
Nodes (18): ax(), cw, Da, Iu(), iw(), JM(), kf, lx() (+10 more)

### Community 155 - "dx"
Cohesion: 0.21
Nodes (3): dx(), JY, o0

### Community 161 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 167 - "Audit Proyek Satukelas Projects — 16 November 2026"
Cohesion: 0.50
Nodes (4): 1. Hasil verifikasi otomatis, 3. Perbaikan dokumentasi pada audit ini, 4. Urutan perbaikan yang disarankan, Audit Proyek Satukelas Projects — 16 November 2026

### Community 168 - "Optional Cloudflare R2 object storage"
Cohesion: 0.25
Nodes (8): Compatibility and deletes, Hasil verifikasi lokal, Mulai pengujian lokal (Bahasa Indonesia), Operational boundaries and verification, Optional Cloudflare R2 object storage, Public/private mapping, Scope and activation, Where are the limits set?

### Community 169 - "[...asset]/route.ts"
Cohesion: 0.22
Nodes (9): nextConfig, allowedExtensions, AssetContext, contentTypes, GET(), notFound(), runtime, load() (+1 more)

## Knowledge Gaps
- **585 isolated node(s):** `cameraFixture`, `y`, `u`, `v`, `env` (+580 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1208 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **69 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `cu`, `ly`, `X`, `Fu`, `Ga`, `.push`, `eb`, `hG`, `C`, `G`, `.get`, `QQ`, `g0`, `au`, `mi`, `vl`, `F`, `mr`, `$t`, `f1`, `ie`, `Fa`, `Ur`, `i`, `ff`, `vt`, `sT`, `tp`, `s1`, `_d`, `yu`, `.add`, `E`, `a`, `.getConfig`, `Mt`, `We`, `No`, `hE`, `.fetch`, `ps`, `k1`, `Wo`, `.invokeCallHook`, `ee`, `Ot`, `Il`, `wf`, `vf`, `d1`, `Kp`, `az`, `yR`, `o3`, `_Y`, `zf`, `va`, `.has`, `b1`, `ey`, `e0`, `BC`, `fi`, `z3`, `M`, `h1`, `cy`, `L0`, `uL`, `H3`, `xu`, `r0`, `$0`, `.toString`, `.addWeight`, `t1`, `i1`, `xp`, `Fb`, `ne`, `dx`, `wN`, `hy`, `Q3`, `J3`, `m0`, `$3`, `oy`, `YY`, `K3`, `ex`, `.removeModel`, `yl`, `u3`, `.createProgram`, `z1`, `qx`, `WI`?**
  _High betweenness centrality (0.261) - this node is a cross-community bridge._
- **Why does `three` connect `types/index.ts` to `package.json`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `(protected)/portfolio/page.tsx`, `member-auth.ts`, `next`, `YearbookPagesEditor.tsx`, `yearbook-pdf.ts`, `AdminArAssetInput.tsx`, `getAdminIdentity`, `parsePartners`, `yearbook-management.ts`, `yearbook-assets.ts`, `(protected)/yearbooks/page.tsx`, `yearbook-data.ts`, `ref_node_fs`, `seo.ts`, `yearbook-reader-model.ts`, `catalog/[resource]/route.ts`, `[...asset]/route.ts`, `yearbooks/schools-ui.test.tsx`, `member-management.ts`, `createAdminServiceClient`, `YearbookReader.tsx`, `PdfPageView.test.tsx`, `ar-upload.ts`, `AdminFeedback.tsx`, `types/index.ts`, `lib/auth.ts`, `helpers/auth.ts`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._