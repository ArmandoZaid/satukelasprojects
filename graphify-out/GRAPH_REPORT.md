# Graph Report - satukelasprojects  (2026-10-28)

## Corpus Check
- 272 files · ~618,310 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .css 2, .mind 1)

## Summary
- 4044 nodes · 12680 edges · 183 communities (118 shown, 65 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 736 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5c2a424b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- react
- app/yearbooks/page.tsx
- types/index.ts
- compilerOptions
- mindar-image-three.prod.js
- YearbookPagesEditor.tsx
- pdf/route.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- ar-management.ts
- parsePartners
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
- gN
- C
- .push
- cu
- YearbookReader.tsx
- QQ
- .variable
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- .getNumber
- G
- .get
- devDependencies
- dependencies
- c
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- vitest
- Eo
- au
- ne
- vl
- member-management.ts
- .slice
- F
- mr
- Kt
- Satukelas Projects — Official Web & Admin CMS
- $t
- mock-data.ts
- Q
- ie
- Kp
- PdfPageView.test.tsx
- Ur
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
- wN
- sT
- .dispose
- 6. Layout and composition
- 11. Route-specific public requirements
- testimonials/page.tsx
- _d
- .readSync
- mi
- .mapNode
- eb
- BC
- 3. Langkah Setup di Dashboard Dokploy
- ConceptsManager.tsx
- yearbook-reader-model.ts
- No
- hE
- Mt
- Q3
- k1
- content/[resource]/route.test.ts
- ArDemoClient.tsx
- .invokeCallHook
- f1
- Ma
- next
- Ot
- ee
- Fu
- vf
- bu
- ReaderErrorBoundary.tsx
- ky
- ff
- .add
- Wo
- o3
- cy
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- impact-concept-data.ts
- cn
- 20261026_ar_trackers_objects_crud.sql
- helpers/auth.ts
- b1
- ey
- ly
- va
- 2. Kamus Data (Data Dictionary)
- ar/page.tsx
- z3
- M
- h1
- .getConfig
- .makeVariable
- SchoolDialog
- H3
- d1
- PortfolioVideoPlayer.tsx
- li
- u3
- e0
- rv
- Ft
- If
- Pb
- y3
- 2. Field publik
- JY
- yearbook-data.ts
- xp
- J
- ar-upload.test.ts
- Qo
- az
- .dispose
- gu
- _Y
- K3
- J3
- scripts
- .has
- xu
- Fb
- wf
- $3
- 2. Design philosophy
- admin/login/page.tsx
- Ee
- ex
- qn
- g5
- Am
- bI
- De
- Gb
- hH
- p3
- hz
- 4. Ruang Lingkup Produk (Product Scope)
- iy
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
- `Langkah 2: Buat Project & Application Baru` --references--> `main()`  [INFERRED]
  docs/DOKPLOY_DEPLOYMENT.md → scripts/seed-3-yearbooks.ts
- `Urutan rilis` --references--> `main()`  [INFERRED]
  docs/RELEASE_DEPLOYMENT.md → scripts/seed-3-yearbooks.ts
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts
- `4. Data kosong dan kegagalan` --references--> `readLocalContent()`  [INFERRED]
  docs/PUBLIC_CONTENT_API.md → src/lib/local-content-store.ts

## Import Cycles
- None detected.

## Communities (183 total, 65 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.10
Nodes (19): eslintConfig, name, private, version, clsx, eslint, eslint-config-next, happy-dom (+11 more)

### Community 1 - "data-service.ts"
Cohesion: 0.11
Nodes (53): AdminBrandingPage(), emptyForm, LogoForm, AdminLeadsPage(), INITIAL_PORTFOLIO, INITIAL_PORTFOLIO_CATEGORIES, addArticle(), addPortfolioCategory() (+45 more)

### Community 2 - "react"
Cohesion: 0.11
Nodes (38): lucide-react, react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage() (+30 more)

### Community 3 - "app/yearbooks/page.tsx"
Cohesion: 0.11
Nodes (26): loginAction(), LoginState, loginMemberAction(), logoutMemberAction(), MemberLoginState, initialState, MemberLoginForm(), MemberLoginPage() (+18 more)

### Community 4 - "types/index.ts"
Cohesion: 0.09
Nodes (52): AboutPage(), AdminDashboardPage(), ROLE_LABELS, SanitizedMember, ArticlesPage(), metadata, ContactPage(), Field() (+44 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (108): a5, aG, aH, b0, b4, bG, bk, CB (+100 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.21
Nodes (22): kinds, layouts, UploadProps, uploadYearbookAsset(), YearbookAssetUpload(), YearbookPagesEditor(), addPage(), addPagePhoto() (+14 more)

### Community 8 - "pdf/route.ts"
Cohesion: 0.08
Nodes (39): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+31 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "ar-management.ts"
Cohesion: 0.11
Nodes (51): mocks, DELETE(), GET(), PUT(), RouteParams, GET(), POST(), DELETE() (+43 more)

### Community 15 - "parsePartners"
Cohesion: 0.16
Nodes (17): AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), feedback, fetchMock, partner (+9 more)

### Community 16 - "$"
Cohesion: 0.02
Nodes (130): $, ai, BH, Bl(), bN, c3(), call(), Dd() (+122 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.07
Nodes (55): @supabase/supabase-js, main(), SAMPLE_YEARBOOKS, SampleBookDefinition, dynamic, POST(), bytes, mocks (+47 more)

### Community 18 - "catalog/[resource]/route.ts"
Cohesion: 0.23
Nodes (20): Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate(), POST() (+12 more)

### Community 19 - "a"
Cohesion: 0.21
Nodes (11): a(), i(), p(), f(), U9, d(), h(), l() (+3 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.16
Nodes (19): AdminYearbooksPage(), { feedback }, school, buildPdfUploadFormData(), deleteYearbookCover(), deleteYearbookRecord(), FileValidationResult, filterYearbooksBySchool() (+11 more)

### Community 25 - "X"
Cohesion: 0.07
Nodes (57): AC(), af(), aQ(), Be, bw(), c5, Ct(), DC() (+49 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.06
Nodes (54): dynamic, POST(), dynamic, failure(), HEADERS, POST(), runtime, context (+46 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.20
Nodes (10): 1. Ringkasan kontrak, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, API Publik Konten Satukelas Projects, `GET /api/concepts`, `GET /api/concepts?include=categories` (+2 more)

### Community 29 - "Ga"
Cohesion: 0.09
Nodes (22): aN, Bt(), Cn(), fi(), Ga(), Hm(), Hn(), ho() (+14 more)

### Community 30 - "gN"
Cohesion: 0.33
Nodes (3): Ca(), gN(), Sa

### Community 31 - "C"
Cohesion: 0.04
Nodes (116): a1(), ak(), aR(), aS(), Bo, br, bs(), bv() (+108 more)

### Community 32 - ".push"
Cohesion: 0.04
Nodes (45): $4(), a4, cf(), df(), eN(), Fm(), gG, Gm() (+37 more)

### Community 33 - "cu"
Cohesion: 0.09
Nodes (4): cu, hQ(), Qa(), vm()

### Community 34 - "YearbookReader.tsx"
Cohesion: 0.19
Nodes (13): @gullabs/react-flipbook, pdfjs-dist, EditorProps, FlipbookAdapter, FlipbookAdapterHandle, FlipbookAdapterProps, openYearbookPdf(), mocks (+5 more)

### Community 36 - ".variable"
Cohesion: 0.08
Nodes (4): $0, Kt, m0, r0

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.40
Nodes (9): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+1 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.13
Nodes (15): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis (+7 more)

### Community 39 - ".getNumber"
Cohesion: 0.11
Nodes (7): aA(), ap, di(), oI(), si, tb(), WI()

### Community 40 - "G"
Cohesion: 0.09
Nodes (35): at, bx(), dQ(), ek(), eL, fn, G, gL() (+27 more)

### Community 41 - ".get"
Cohesion: 0.05
Nodes (79): aD(), aL(), av(), aw, bD, bf(), bz(), c0 (+71 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, clsx, @gullabs/react-flipbook, lucide-react, @msgpack/msgpack, next, pdf-lib, pdfjs-dist (+8 more)

### Community 46 - "c"
Cohesion: 0.09
Nodes (30): cp, Lo, c(), bh(), bt(), by(), dh(), Gd() (+22 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "vitest"
Cohesion: 0.06
Nodes (41): cameraFixture, u, v, y, nextConfig, vitest, allowedExtensions, AssetContext (+33 more)

### Community 49 - "Eo"
Cohesion: 0.10
Nodes (3): Eo(), L0, df()

### Community 50 - "au"
Cohesion: 0.09
Nodes (5): au(), Ea(), kI(), tI(), qf()

### Community 51 - "ne"
Cohesion: 0.12
Nodes (14): cw, hx(), iw(), ix(), JM(), kf, ne(), nw (+6 more)

### Community 52 - "vl"
Cohesion: 0.07
Nodes (7): hi, J0(), Q0(), vl, ag(), ai, si

### Community 54 - "member-management.ts"
Cohesion: 0.11
Nodes (37): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+29 more)

### Community 55 - ".slice"
Cohesion: 0.03
Nodes (51): $2(), _9, a9, Ab(), b2(), Ba(), Cs, dz (+43 more)

### Community 56 - "F"
Cohesion: 0.06
Nodes (43): aE, $b, c4(), ck(), cz, d9, Db(), dk() (+35 more)

### Community 58 - "Kt"
Cohesion: 0.08
Nodes (4): It, Kt, qb(), zb()

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.22
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 60 - "$t"
Cohesion: 0.08
Nodes (28): c2(), ce(), Ci(), cr(), dm(), $e(), eb(), Gt (+20 more)

### Community 61 - "mock-data.ts"
Cohesion: 0.16
Nodes (12): @testing-library/react, mocks, ServiceDetailPage(), mocks, INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LEADS, INITIAL_LOGOS (+4 more)

### Community 62 - "Q"
Cohesion: 0.12
Nodes (6): hb(), Q, qg(), x(), yg, zg

### Community 63 - "ie"
Cohesion: 0.10
Nodes (9): B(), E(), Gt(), Ht(), ie(), o(), ke(), Rt() (+1 more)

### Community 64 - "Kp"
Cohesion: 0.24
Nodes (3): f0, km(), Kp

### Community 65 - "PdfPageView.test.tsx"
Cohesion: 0.24
Nodes (6): PdfPageView(), MockDocument, MockElement, MockNode, setupDOM(), getPdfCanvasScale()

### Community 66 - "Ur"
Cohesion: 0.11
Nodes (4): a3(), e3(), qx(), Ur()

### Community 67 - "isServerSupabaseConfigured"
Cohesion: 0.07
Nodes (52): authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName(), PUT(), ResourceName (+44 more)

### Community 68 - "ar-upload.ts"
Cohesion: 0.33
Nodes (10): ArUploadError, dimension(), formats, inspectArUpload(), isoMedia(), record(), validateArUploadMetadata(), validGlb() (+2 more)

### Community 71 - "i"
Cohesion: 0.07
Nodes (28): sn(), ab(), bb(), cb(), db(), fb(), gb(), i() (+20 more)

### Community 72 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.29
Nodes (6): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.25
Nodes (8): 11.20. Public content API consumption, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 8. Interaction and motion, CMS Mitra & Katalog Konsep, Satukelas Projects: Contra Wireframe Kit Inspired Public Website, UI/UX Requirements and Design System

### Community 74 - "AdminFeedback.tsx"
Cohesion: 0.15
Nodes (18): ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer() (+10 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - ".addWeight"
Cohesion: 0.07
Nodes (6): ay, mf, ny(), o1, p0, r1

### Community 82 - ".dispose"
Cohesion: 0.13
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

### Community 87 - ".readSync"
Cohesion: 0.09
Nodes (6): b9(), ib(), Ie(), J$, yu, oy()

### Community 89 - ".mapNode"
Cohesion: 0.16
Nodes (11): At(), Be(), Ge(), gg, He(), ii(), jt, ni() (+3 more)

### Community 91 - "BC"
Cohesion: 0.17
Nodes (4): BC, UC(), vb(), x2()

### Community 92 - "3. Langkah Setup di Dashboard Dokploy"
Cohesion: 0.12
Nodes (15): 1. Arsitektur Sistem, 2. Persiapan Repositori (Sudah Terpasang), 3. Langkah Setup di Dashboard Dokploy, 4. Cara Menambah Website Lain di VPS (Multi-Website), 5. Panduan Maintenance untuk Hermes Agent di VPS, A. Memberikan Akses Docker ke User Hermes, B. Rutinitas Pembersihan Cache Docker (Disk Housekeeping), C. Watchdog & Auto-Healing Container (+7 more)

### Community 93 - "ConceptsManager.tsx"
Cohesion: 0.20
Nodes (10): AdminConceptsPage(), blank, conceptCategoryEndpoint, ConceptCategoryManager(), ConceptFormModal(), ConceptsManager(), load(), emptyForm (+2 more)

### Community 94 - "yearbook-reader-model.ts"
Cohesion: 0.30
Nodes (10): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), getYearbookBySlug(), getYearbookPageCount(), getYearbookPageOptions(), ReaderSource (+2 more)

### Community 95 - "No"
Cohesion: 0.10
Nodes (3): Gd(), No(), vy

### Community 99 - "k1"
Cohesion: 0.06
Nodes (4): Cm(), k1, s1, v1

### Community 100 - "content/[resource]/route.test.ts"
Cohesion: 0.15
Nodes (7): cloud(), concept, mocks, partner, categories, items, mocks

### Community 101 - "ArDemoClient.tsx"
Cohesion: 0.08
Nodes (30): 5.7 Spesifikasi WebAR Interactive Demo (FR-31), 11.21. WebAR Interactive Demo (`/ar-demo`), three, mockObjects, mockTrackers, ArDemoPage(), metadata, ArDemoClient() (+22 more)

### Community 102 - ".invokeCallHook"
Cohesion: 0.09
Nodes (4): g1, oy, xy, zy

### Community 104 - "Ma"
Cohesion: 0.14
Nodes (5): e1, lu(), Ma(), n1, zf()

### Community 105 - "next"
Cohesion: 0.09
Nodes (40): next, logoutAction(), metadata, DELETE(), dynamic, GET(), PUT(), SchoolContext (+32 more)

### Community 106 - "Ot"
Cohesion: 0.09
Nodes (8): fy, n4(), Ot(), ps(), Q5, s4(), v4(), vC

### Community 107 - "ee"
Cohesion: 0.09
Nodes (14): Bb(), bQ(), d2, ee, fQ(), gQ(), Hb(), mQ() (+6 more)

### Community 108 - "Fu"
Cohesion: 0.18
Nodes (6): d3(), Fu(), Ua(), iy(), ny(), Ot()

### Community 110 - "bu"
Cohesion: 0.08
Nodes (9): bp, bu(), c1, i1, l1, u1, v3(), w1 (+1 more)

### Community 111 - "ReaderErrorBoundary.tsx"
Cohesion: 0.29
Nodes (3): ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState

### Community 112 - "ky"
Cohesion: 0.18
Nodes (5): Fa, ky, Md(), Yd(), Zd()

### Community 114 - ".add"
Cohesion: 0.09
Nodes (17): a2(), bm(), ds(), ge(), h2(), hd(), i2(), ko (+9 more)

### Community 115 - "Wo"
Cohesion: 0.10
Nodes (5): $1, dR, e2(), Wo(), wy

### Community 116 - "o3"
Cohesion: 0.15
Nodes (4): ao(), Cl, kl, o3()

### Community 119 - "ci"
Cohesion: 0.20
Nodes (5): ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.13
Nodes (15): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+7 more)

### Community 121 - "impact-concept-data.ts"
Cohesion: 0.15
Nodes (19): mocks, Props, ConceptFormModalProps, json(), stubCatalog(), CONCEPT_CATEGORIES, CONCEPT_ITEMS, ConceptCategory (+11 more)

### Community 122 - "cn"
Cohesion: 0.31
Nodes (9): Badge(), BadgeProps, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+1 more)

### Community 123 - "20261026_ar_trackers_objects_crud.sql"
Cohesion: 0.70
Nodes (4): idx_ar_objects_tracker, idx_ar_trackers_active, public.ar_objects, public.ar_trackers

### Community 124 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.13
Nodes (15): 1. Diagram Relasi Entitas (Mermaid ERD), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), 2. Kategori Katalog Konsep (JSON konten Homepage) (+7 more)

### Community 130 - "ar/page.tsx"
Cohesion: 0.24
Nodes (17): AdminArPage(), acceptForKind, AdminArAssetInput(), AdminArAssetInputProps, Wrapper(), ArUploadKind, createArObjectClient(), createArTrackerClient() (+9 more)

### Community 133 - "h1"
Cohesion: 0.25
Nodes (7): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, h1

### Community 134 - ".getConfig"
Cohesion: 0.11
Nodes (5): by, getConfig(), gf(), QY, YY()

### Community 136 - "SchoolDialog"
Cohesion: 0.50
Nodes (3): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), SchoolDialog()

### Community 139 - "PortfolioVideoPlayer.tsx"
Cohesion: 0.39
Nodes (4): PortfolioVideoPlayer(), PortfolioVideoPlayerProps, parseVideoEmbed(), VideoEmbedInfo

### Community 144 - "Ft"
Cohesion: 0.11
Nodes (9): Du(), dx(), Ft, g0, Io(), m(), o0, Sl (+1 more)

### Community 148 - "2. Field publik"
Cohesion: 0.33
Nodes (5): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2. Field publik, Konsep dan kategori, Layanan, Testimoni

### Community 150 - "yearbook-data.ts"
Cohesion: 0.12
Nodes (16): react-dom, book, page, photo, DEMO_YEARBOOKS, getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft (+8 more)

### Community 153 - "ar-upload.test.ts"
Cohesion: 0.33
Nodes (6): @msgpack/msgpack, AR_UPLOAD_MAX_BYTES, fixtures, glbBytes(), gltf, gltfBytes()

### Community 154 - "Qo"
Cohesion: 0.12
Nodes (10): ax(), Da, Ha, Mo, Pa(), px(), Qo(), bf() (+2 more)

### Community 156 - ".dispose"
Cohesion: 0.11
Nodes (3): hG, lQ(), wm

### Community 157 - "gu"
Cohesion: 0.29
Nodes (4): gu, mu, mf(), uy()

### Community 158 - "_Y"
Cohesion: 0.12
Nodes (4): hy, ui, _Y(), gh()

### Community 161 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 162 - ".has"
Cohesion: 0.14
Nodes (4): Jd(), m1, qg, ri()

### Community 167 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 168 - "admin/login/page.tsx"
Cohesion: 0.60
Nodes (3): initialState, LoginForm(), AdminLoginPage()

### Community 169 - "Ee"
Cohesion: 0.40
Nodes (3): Ee(), hh, xe

### Community 180 - "4. Ruang Lingkup Produk (Product Scope)"
Cohesion: 0.40
Nodes (5): 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), CMS Mitra dan Katalog Konsep

### Community 184 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

## Knowledge Gaps
- **544 isolated node(s):** `cameraFixture`, `y`, `u`, `v`, `env` (+539 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1163 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **65 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `a`, `X`, `Ga`, `gN`, `C`, `.push`, `cu`, `QQ`, `.variable`, `.getNumber`, `G`, `.get`, `c`, `Eo`, `au`, `ne`, `vl`, `.slice`, `F`, `mr`, `$t`, `ie`, `Kp`, `Ur`, `i`, `.addWeight`, `wN`, `sT`, `_d`, `.readSync`, `mi`, `.mapNode`, `eb`, `BC`, `No`, `hE`, `Mt`, `Q3`, `k1`, `.invokeCallHook`, `f1`, `Ma`, `Ot`, `ee`, `Fu`, `vf`, `bu`, `ky`, `ff`, `.add`, `Wo`, `o3`, `cy`, `zf`, `b1`, `ey`, `ly`, `va`, `z3`, `h1`, `.getConfig`, `.makeVariable`, `H3`, `d1`, `u3`, `e0`, `rv`, `Ft`, `If`, `Pb`, `y3`, `JY`, `xp`, `Qo`, `az`, `.dispose`, `gu`, `_Y`, `K3`, `J3`, `.has`, `xu`, `Fb`, `wf`, `$3`, `ex`, `g5`, `Am`, `bI`, `De`, `Gb`, `hH`, `p3`, `hz`, `iy`?**
  _High betweenness centrality (0.266) - this node is a cross-community bridge._
- **Why does `three` connect `ArDemoClient.tsx` to `package.json`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `react`, `ar/page.tsx`, `app/yearbooks/page.tsx`, `types/index.ts`, `YearbookPagesEditor.tsx`, `pdf/route.ts`, `PortfolioVideoPlayer.tsx`, `ar-management.ts`, `parsePartners`, `yearbook-management.ts`, `catalog/[resource]/route.ts`, `(protected)/yearbooks/page.tsx`, `yearbook-data.ts`, `ar-upload.test.ts`, `yearbook-assets.ts`, `YearbookReader.tsx`, `member-management.ts`, `mock-data.ts`, `PdfPageView.test.tsx`, `isServerSupabaseConfigured`, `AdminFeedback.tsx`, `testimonials/page.tsx`, `yearbook-reader-model.ts`, `content/[resource]/route.test.ts`, `ArDemoClient.tsx`, `next`, `impact-concept-data.ts`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._