# Graph Report - satukelasprojects  (2026-10-26)

## Corpus Check
- 246 files · ~598,875 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .mind 1, .ico 1)

## Summary
- 3886 nodes · 12133 edges · 179 communities (110 shown, 69 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 735 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `da7afced`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- react
- createAdminServiceClient
- next
- compilerOptions
- mindar-image-three.prod.js
- YearbookPagesEditor.tsx
- pdf/route.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- eslint.config.mjs
- YearbookRecord
- $
- yearbook-management.ts
- catalog/[resource]/route.ts
- seo.ts
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- types/index.ts
- yearbook-assets.ts
- API Publik Konten Satukelas Projects
- PdfPageView.test.tsx
- C
- .push
- .get
- .runWebGLProgram
- admin/layout.tsx
- Eo
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- yearbook-data.ts
- G
- F
- devDependencies
- dependencies
- QQ
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- member-auth.ts
- scripts
- au
- o3
- dt
- member-management.ts
- .join
- X
- mr
- Kt
- Satukelas Projects — Official Web & Admin CMS
- $t
- vitest
- Q
- ie
- fi
- .dispose
- Ur
- server-content.ts
- .has
- i
- Rilis Git → Supabase → Vercel
- UI/UX Requirements and Design System
- AdminFeedback.tsx
- Et
- 10. Responsive behavior
- 4. Design tokens
- .addWeight
- Wo
- sT
- .dispose
- 6. Layout and composition
- 11. Route-specific public requirements
- testimonials/page.tsx
- Os
- yu
- mi
- .mapNode
- tp
- getAdminIdentity
- Ot
- a
- _d
- No
- hE
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- Q3
- v1
- eb
- ArDemoClient.tsx
- .invokeCallHook
- f1
- Ma
- Ga
- ps
- .getConfig
- YearbookReader.tsx
- k1
- bu
- a
- .databaseAction
- Fu
- yR
- ArScannerView.tsx
- BC
- i1
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- .add
- Il
- vf
- helpers/auth.ts
- b1
- ey
- va
- ly
- 2. Kamus Data (Data Dictionary)
- vy
- z3
- M
- h1
- fp
- dy
- Fb
- H3
- wy
- zy
- li
- ReaderErrorBoundary.tsx
- e0
- uu
- gu
- Q5
- yl
- t1
- 2. Field publik
- cy
- ff
- uw
- 5. Kebutuhan Fungsional (Functional Requirements)
- $3
- by
- xo
- Ub
- hy
- K3
- oy
- p1
- wf
- Ee
- Fa
- h0
- v4
- J
- If
- JY
- qn
- BH
- bI
- De
- iy
- JR
- $Q

## God Nodes (most connected - your core abstractions)
1. `$` - 900 edges
2. `C()` - 139 edges
3. `F()` - 122 edges
4. `X()` - 119 edges
5. `e()` - 119 edges
6. `G` - 83 edges
7. `next` - 82 edges
8. `vitest` - 81 edges
9. `W` - 80 edges
10. `getAdminIdentity()` - 65 edges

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

## Communities (179 total, 69 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.12
Nodes (15): name, private, version, clsx, happy-dom, @supabase/ssr, tailwind-merge, tailwindcss (+7 more)

### Community 1 - "data-service.ts"
Cohesion: 0.12
Nodes (53): AdminBrandingPage(), emptyForm, LogoForm, AdminLeadsPage(), AdminDashboardPage(), AdminPortfolioPage(), INITIAL_PORTFOLIO_CATEGORIES, addArticle() (+45 more)

### Community 2 - "react"
Cohesion: 0.09
Nodes (45): react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminMembersPage(), MemberData (+37 more)

### Community 3 - "createAdminServiceClient"
Cohesion: 0.11
Nodes (37): writeHomepageContent(), DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic (+29 more)

### Community 4 - "next"
Cohesion: 0.09
Nodes (54): lucide-react, next, AboutPage(), AdminLoginPage(), ROLE_LABELS, SanitizedMember, ArticlesPage(), metadata (+46 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (118): a4, aG, aH, Am, b0, b4, bG, bk (+110 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.17
Nodes (25): kinds, layouts, book, page, photo, UploadProps, uploadYearbookAsset(), YearbookAssetUpload() (+17 more)

### Community 8 - "pdf/route.ts"
Cohesion: 0.09
Nodes (38): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+30 more)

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
Cohesion: 0.26
Nodes (10): SAMPLE_YEARBOOKS, SampleBookDefinition, EditorProps, FlipbookAdapterProps, DemoYearbook, YearbookPage, YearbookCoverProps, YearbookPageViewProps (+2 more)

### Community 16 - "$"
Cohesion: 0.02
Nodes (120): $, $5, a5, aA(), ax(), Bb(), bQ(), c4() (+112 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.11
Nodes (39): main(), DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic, GET() (+31 more)

### Community 18 - "catalog/[resource]/route.ts"
Cohesion: 0.05
Nodes (59): AdminConceptsPage(), Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate() (+51 more)

### Community 19 - "seo.ts"
Cohesion: 0.15
Nodes (15): ArticleDetailPage(), generateMetadata(), dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), absoluteUrl() (+7 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.13
Nodes (22): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), AdminYearbooksPage(), { feedback }, school, SchoolDialog(), buildPdfUploadFormData(), deleteYearbookCover() (+14 more)

### Community 25 - "types/index.ts"
Cohesion: 0.10
Nodes (28): @testing-library/react, AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), feedback, fetchMock (+20 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.07
Nodes (46): dynamic, POST(), dynamic, failure(), HEADERS, POST(), runtime, DELETE() (+38 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.20
Nodes (10): 1. Ringkasan kontrak, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, API Publik Konten Satukelas Projects, `GET /api/concepts`, `GET /api/concepts?include=categories` (+2 more)

### Community 30 - "PdfPageView.test.tsx"
Cohesion: 0.22
Nodes (5): react-dom, MockDocument, MockElement, MockNode, setupDOM()

### Community 31 - "C"
Cohesion: 0.06
Nodes (77): ak(), aR(), aS(), av(), bs(), Bt(), C(), Ca() (+69 more)

### Community 32 - ".push"
Cohesion: 0.04
Nodes (39): $2(), Ba(), cf(), Dd(), df(), dz, g4(), hf() (+31 more)

### Community 33 - ".get"
Cohesion: 0.05
Nodes (67): aD(), aL(), $b, b9(), bz(), cr(), Do(), dv() (+59 more)

### Community 34 - ".runWebGLProgram"
Cohesion: 0.05
Nodes (33): $4(), AC(), az, cu, cz, DC(), eb(), Ha (+25 more)

### Community 36 - "Eo"
Cohesion: 0.04
Nodes (9): $0, Eo(), g0, Kt, L0, m0, r0, xp (+1 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.12
Nodes (16): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope) (+8 more)

### Community 39 - "yearbook-data.ts"
Cohesion: 0.18
Nodes (9): getYearbookBySlug(), getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook, YearbookPageKind, YearbookPageLayout, YearbookPagePhoto (+1 more)

### Community 40 - "G"
Cohesion: 0.08
Nodes (53): a3(), at, Bo, br, bx(), dQ(), Du(), ek() (+45 more)

### Community 41 - "F"
Cohesion: 0.06
Nodes (36): aE, ap, cC, ck(), d9, Db(), di(), dk() (+28 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+6 more)

### Community 46 - "QQ"
Cohesion: 0.05
Nodes (41): d0, Em(), ky, Lo, ms(), nx(), QQ, c() (+33 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "member-auth.ts"
Cohesion: 0.09
Nodes (31): cookieState, load(), PNG, signInMember(), cookieState, load(), PDF_MAGIC, signInMember() (+23 more)

### Community 49 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 50 - "au"
Cohesion: 0.06
Nodes (6): au(), Ea(), kI(), Mt, tI(), qf()

### Community 51 - "o3"
Cohesion: 0.05
Nodes (12): ao(), Cl, hi, J0(), kl, o3(), pl(), Q0() (+4 more)

### Community 52 - "dt"
Cohesion: 0.06
Nodes (44): aw, bD, bf(), c0, Cd(), dt(), Eu(), Fo() (+36 more)

### Community 54 - "member-management.ts"
Cohesion: 0.11
Nodes (37): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+29 more)

### Community 55 - ".join"
Cohesion: 0.04
Nodes (26): _9, a9, ex(), ez, g2(), gx(), i9, J9 (+18 more)

### Community 56 - "X"
Cohesion: 0.10
Nodes (39): af(), bw(), c5, Ct(), dw(), Ef(), ew(), F5 (+31 more)

### Community 57 - "mr"
Cohesion: 0.06
Nodes (7): aQ(), dm(), lQ(), mr, Pb(), uQ(), wm

### Community 58 - "Kt"
Cohesion: 0.06
Nodes (9): ee, fQ(), gQ(), mQ(), We, It, Kt, qb() (+1 more)

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.22
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 60 - "$t"
Cohesion: 0.07
Nodes (29): $1, Ab(), Be, c2(), ce(), Ci(), d1, e2() (+21 more)

### Community 61 - "vitest"
Cohesion: 0.07
Nodes (27): nextConfig, vitest, context, PNG, allowedExtensions, AssetContext, contentTypes, GET() (+19 more)

### Community 62 - "Q"
Cohesion: 0.10
Nodes (11): Mo, bf(), hb(), mg, Q, qg(), x(), xg (+3 more)

### Community 63 - "ie"
Cohesion: 0.11
Nodes (8): B(), E(), Gt(), Ht(), ie(), o(), ke(), Rt()

### Community 64 - "fi"
Cohesion: 0.07
Nodes (11): f0, fi(), ho(), j4(), Jx(), km(), Kp, p3() (+3 more)

### Community 65 - ".dispose"
Cohesion: 0.07
Nodes (15): d2, eR(), hG, Io(), Jd(), JN(), kn(), QN() (+7 more)

### Community 66 - "Ur"
Cohesion: 0.09
Nodes (5): b2(), e3(), u3(), Ur(), wl()

### Community 67 - "server-content.ts"
Cohesion: 0.07
Nodes (46): authorize(), DELETE(), fallbacks, GET(), isRecord(), isResourceName(), PUT(), ResourceName (+38 more)

### Community 68 - ".has"
Cohesion: 0.07
Nodes (10): Bl(), m1, OC(), qg, Sa, ui, UY(), xL() (+2 more)

### Community 71 - "i"
Cohesion: 0.10
Nodes (24): f2(), ab(), bb(), cb(), db(), fb(), gb(), i() (+16 more)

### Community 72 - "Rilis Git → Supabase → Vercel"
Cohesion: 0.29
Nodes (6): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.12
Nodes (16): 11.20. Public content API consumption, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy (+8 more)

### Community 74 - "AdminFeedback.tsx"
Cohesion: 0.12
Nodes (20): logoutAction(), ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState (+12 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - ".addWeight"
Cohesion: 0.08
Nodes (4): ay, mf, o1, r1

### Community 80 - "Wo"
Cohesion: 0.10
Nodes (10): bN, c3(), dR, eS, gi(), gp, i3(), Jv (+2 more)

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
Cohesion: 0.19
Nodes (16): AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData, DELETE(), dynamic, GET(), PUT(), dynamic (+8 more)

### Community 86 - "Os"
Cohesion: 0.10
Nodes (14): ai, cp, ip, ka, Os(), rx(), y3(), yo (+6 more)

### Community 87 - "yu"
Cohesion: 0.10
Nodes (3): ib(), yu, oy()

### Community 89 - ".mapNode"
Cohesion: 0.17
Nodes (9): At(), Ge(), gg, He(), ii(), jt, qe(), ri() (+1 more)

### Community 90 - "tp"
Cohesion: 0.11
Nodes (6): Hb(), kQ, Md(), Sm(), To, tp()

### Community 91 - "getAdminIdentity"
Cohesion: 0.17
Nodes (19): @supabase/supabase-js, loginAction(), LoginState, initialState, LoginForm(), AdminIdentity, getAdminIdentity(), getSessionSecret() (+11 more)

### Community 92 - "Ot"
Cohesion: 0.25
Nodes (3): $e(), Ot(), vC

### Community 93 - "a"
Cohesion: 0.20
Nodes (11): a(), i(), U9, d(), h(), l(), p(), u() (+3 more)

### Community 95 - "No"
Cohesion: 0.12
Nodes (4): Gd(), No(), Zo(), rf()

### Community 97 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.33
Nodes (6): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak Baca API Publik Layanan dan Testimoni, Kontrak CMS Mitra dan Konsep

### Community 98 - "Q3"
Cohesion: 0.14
Nodes (3): J3, Q3, vb

### Community 101 - "ArDemoClient.tsx"
Cohesion: 0.18
Nodes (10): 11.21. WebAR Interactive Demo (`/ar-demo`), three, ArDemoPage(), metadata, ArDemoClient(), ArScannerView, ArSimulatorView, ArSimulatorViewProps (+2 more)

### Community 102 - ".invokeCallHook"
Cohesion: 0.13
Nodes (3): a1(), g1, xy

### Community 104 - "Ma"
Cohesion: 0.14
Nodes (6): e1, lu(), Ma(), n1, uS(), zf()

### Community 105 - "Ga"
Cohesion: 0.16
Nodes (12): aN, Ga(), Hm(), iG, Ld(), Nd(), Pu(), Qm() (+4 more)

### Community 107 - ".getConfig"
Cohesion: 0.18
Nodes (4): getConfig(), gf(), hS(), QY

### Community 108 - "YearbookReader.tsx"
Cohesion: 0.16
Nodes (18): @gullabs/react-flipbook, pdfjs-dist, FlipbookAdapter, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), clampPageIndex() (+10 more)

### Community 109 - "k1"
Cohesion: 0.13
Nodes (3): Cm(), k1, n2()

### Community 110 - "bu"
Cohesion: 0.15
Nodes (5): bu(), c1, l1, u1, yn

### Community 111 - "a"
Cohesion: 0.18
Nodes (9): eN(), Gm(), a(), id(), k0, w0, a(), c() (+1 more)

### Community 112 - ".databaseAction"
Cohesion: 0.16
Nodes (4): h2(), ko, wx, hf()

### Community 113 - "Fu"
Cohesion: 0.17
Nodes (6): d3(), Fu(), Ua(), iy(), ny(), Ot()

### Community 114 - "yR"
Cohesion: 0.22
Nodes (5): ds(), Ud(), Um(), yR, zC()

### Community 115 - "ArScannerView.tsx"
Cohesion: 0.24
Nodes (9): ArScannerView(), initAR(), ArScannerViewProps, MindARAnchor, MindARInstance, ScanStatus, BrowserArCapabilities, checkBrowserArCapabilities() (+1 more)

### Community 117 - "i1"
Cohesion: 0.17
Nodes (4): bp, i1, v3(), w1

### Community 119 - "ci"
Cohesion: 0.20
Nodes (5): ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.18
Nodes (11): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+3 more)

### Community 121 - ".add"
Cohesion: 0.44
Nodes (10): a2(), bm(), ge(), hd(), i2(), l2(), lb(), r2() (+2 more)

### Community 124 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.22
Nodes (9): 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), 2. Kategori Katalog Konsep (JSON konten Homepage), 3. Katalog Konsep Pemotretan Terkurasi (JSON konten Homepage) (+1 more)

### Community 133 - "h1"
Cohesion: 0.25
Nodes (7): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, h1

### Community 134 - "fp"
Cohesion: 0.25
Nodes (3): dp, fp, YY()

### Community 138 - "wy"
Cohesion: 0.25
Nodes (3): wy, yp, jg

### Community 141 - "ReaderErrorBoundary.tsx"
Cohesion: 0.29
Nodes (3): ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState

### Community 143 - "uu"
Cohesion: 0.29
Nodes (6): Go(), uu(), jy(), qy(), xf(), xy()

### Community 144 - "gu"
Cohesion: 0.29
Nodes (4): gu, mu, mf(), uy()

### Community 148 - "2. Field publik"
Cohesion: 0.33
Nodes (5): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2. Field publik, Konsep dan kategori, Layanan, Testimoni

### Community 153 - "5. Kebutuhan Fungsional (Functional Requirements)"
Cohesion: 0.40
Nodes (5): 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis, 5.7 Spesifikasi WebAR Interactive Demo (FR-31), 5. Kebutuhan Fungsional (Functional Requirements)

### Community 156 - "xo"
Cohesion: 0.40
Nodes (3): p2, xo(), sf()

### Community 157 - "Ub"
Cohesion: 0.40
Nodes (4): Ub(), xQ(), yQ(), z2()

### Community 163 - "Ee"
Cohesion: 0.40
Nodes (3): Ee(), hh, xe

## Knowledge Gaps
- **502 isolated node(s):** `env`, `eslintConfig`, `name`, `version`, `private` (+497 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1115 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **69 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `C`, `.push`, `.get`, `.runWebGLProgram`, `Eo`, `G`, `F`, `QQ`, `au`, `o3`, `dt`, `.join`, `X`, `mr`, `Kt`, `$t`, `Q`, `ie`, `fi`, `.dispose`, `Ur`, `.has`, `i`, `.addWeight`, `Wo`, `sT`, `Os`, `yu`, `mi`, `.mapNode`, `tp`, `Ot`, `a`, `_d`, `No`, `hE`, `Q3`, `v1`, `eb`, `.invokeCallHook`, `f1`, `Ma`, `Ga`, `ps`, `.getConfig`, `k1`, `bu`, `a`, `.databaseAction`, `Fu`, `yR`, `BC`, `i1`, `zf`, `.add`, `Il`, `vf`, `b1`, `ey`, `va`, `ly`, `vy`, `z3`, `h1`, `fp`, `dy`, `Fb`, `H3`, `wy`, `zy`, `e0`, `uu`, `gu`, `Q5`, `yl`, `t1`, `cy`, `ff`, `uw`, `$3`, `by`, `xo`, `Ub`, `hy`, `K3`, `oy`, `p1`, `wf`, `Fa`, `h0`, `v4`, `If`, `JY`, `BH`, `bI`, `De`, `iy`, `JR`, `$Q`?**
  _High betweenness centrality (0.284) - this node is a cross-community bridge._
- **Why does `three` connect `ArDemoClient.tsx` to `package.json`, `ArScannerView.tsx`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `package.json`, `data-service.ts`, `react`, `createAdminServiceClient`, `pdf/route.ts`, `yearbook-management.ts`, `catalog/[resource]/route.ts`, `seo.ts`, `(protected)/yearbooks/page.tsx`, `types/index.ts`, `yearbook-assets.ts`, `admin/layout.tsx`, `member-auth.ts`, `member-management.ts`, `vitest`, `server-content.ts`, `AdminFeedback.tsx`, `testimonials/page.tsx`, `getAdminIdentity`, `ArDemoClient.tsx`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._