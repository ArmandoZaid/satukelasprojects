# Graph Report - satukelasprojects  (2026-10-26)

## Corpus Check
- 247 files · ~599,393 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .mind 1)

## Summary
- 3892 nodes · 12142 edges · 200 communities (128 shown, 72 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 735 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6ec2bd11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- branding/page.tsx
- (protected)/portfolio/page.tsx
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
- eslint.config.mjs
- data-service.ts
- $
- yearbook-management.ts
- catalog/[resource]/route.ts
- seo.ts
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- parsePartners
- yearbook-assets.ts
- API Publik Konten Satukelas Projects
- PdfPageView.test.tsx
- C
- .push
- .get
- az
- QQ
- Eo
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- yearbook-data.ts
- G
- F
- devDependencies
- dependencies
- W
- 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah
- member-auth.ts
- scripts
- au
- vl
- Yb
- member-management.ts
- ex
- X
- mr
- Kt
- Satukelas Projects — Official Web & Admin CMS
- $t
- vitest
- Q
- ie
- Kp
- Mt
- Ur
- isServerSupabaseConfigured
- tt
- i
- createAdminServiceClient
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
- yo
- yu
- mi
- .mapNode
- kQ
- lib/auth.ts
- Ot
- $e
- _d
- No
- hE
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- Q3
- k1
- eb
- react
- .invokeCallHook
- f1
- n1
- Ga
- ps
- .getConfig
- YearbookReader.tsx
- .save
- bu
- a
- tp
- Fu
- .add
- U
- o3
- yearbooks/login/actions.ts
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- impact-concept-data.ts
- Il
- .gradients
- helpers/auth.ts
- b1
- ey
- va
- ly
- 2. Kamus Data (Data Dictionary)
- ConceptsManager.tsx
- z3
- M
- h1
- sn
- dy
- Fb
- H3
- wy
- zy
- li
- ReaderErrorBoundary.tsx
- e0
- uu
- Du
- Q5
- content/[resource]/route.test.ts
- t1
- 2. Field publik
- ImpactConceptShowcase.tsx
- yearbook-reader-model.ts
- cn
- uw
- Lo
- Da
- fi
- .reset
- ee
- hy
- K3
- J3
- d1
- .clone
- Ee
- ky
- h0
- YearbookPagesEditor.test.tsx
- v4
- J
- If
- ay
- qn
- BH
- bI
- De
- iy
- JR
- $Q
- z1
- ny
- 4. Ruang Lingkup Produk (Product Scope)
- rG
- SchoolDialog
- 2. Design philosophy
- 3. Color system
- zL
- hG
- kn
- .createProgram
- Am
- c5
- cz
- F5
- g3
- Gb
- hH
- hk
- hz
- qx
- kn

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

## Communities (200 total, 72 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.12
Nodes (15): name, private, version, clsx, happy-dom, @supabase/ssr, tailwind-merge, tailwindcss (+7 more)

### Community 1 - "branding/page.tsx"
Cohesion: 0.22
Nodes (27): AdminBrandingPage(), emptyForm, LogoForm, AdminLeadsPage(), AdminDashboardPage(), createLogo(), deleteArticle(), deleteLead() (+19 more)

### Community 2 - "(protected)/portfolio/page.tsx"
Cohesion: 0.09
Nodes (48): AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminPortfolioPage(), AdminServicesPage(), AdminSettingsPage() (+40 more)

### Community 3 - "schools.ts"
Cohesion: 0.14
Nodes (28): DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure(), dynamic, GET() (+20 more)

### Community 4 - "next"
Cohesion: 0.09
Nodes (51): lucide-react, next, AboutPage(), metadata, ArticlesPage(), metadata, ArticleDetailPage(), ContactPage() (+43 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (110): a5, a9, aG, aH, b0, b4, bG, bk (+102 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.22
Nodes (21): EditorProps, kinds, layouts, UploadProps, YearbookPagesEditor(), addPage(), addPagePhoto(), duplicatePage() (+13 more)

### Community 8 - "pdf/route.ts"
Cohesion: 0.08
Nodes (40): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+32 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 15 - "data-service.ts"
Cohesion: 0.12
Nodes (29): ROLE_LABELS, SanitizedMember, mocks, INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LEADS, INITIAL_LOGOS, INITIAL_PORTFOLIO (+21 more)

### Community 16 - "$"
Cohesion: 0.02
Nodes (110): $, $5, af(), Bb(), bQ(), c4(), call(), cw (+102 more)

### Community 17 - "yearbook-management.ts"
Cohesion: 0.10
Nodes (44): main(), SAMPLE_YEARBOOKS, SampleBookDefinition, DELETE(), dynamic, GET(), parseYear(), PUT() (+36 more)

### Community 18 - "catalog/[resource]/route.ts"
Cohesion: 0.22
Nodes (21): Context, DELETE(), dynamic, GET(), isRecord(), isResource(), mutate(), POST() (+13 more)

### Community 19 - "seo.ts"
Cohesion: 0.12
Nodes (17): generateMetadata(), dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), generateMetadata(), ServiceDetailPage() (+9 more)

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.12
Nodes (23): AdminMembersPage(), MemberData, YearbookSummary, { feedback }, AdminYearbooksPage(), { feedback }, school, useAdminFeedback() (+15 more)

### Community 25 - "parsePartners"
Cohesion: 0.21
Nodes (12): AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), feedback, fetchMock, partner (+4 more)

### Community 26 - "yearbook-assets.ts"
Cohesion: 0.08
Nodes (42): dynamic, POST(), dynamic, failure(), HEADERS, POST(), runtime, DELETE() (+34 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.20
Nodes (10): 1. Ringkasan kontrak, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, API Publik Konten Satukelas Projects, `GET /api/concepts`, `GET /api/concepts?include=categories` (+2 more)

### Community 30 - "PdfPageView.test.tsx"
Cohesion: 0.29
Nodes (4): MockDocument, MockElement, MockNode, setupDOM()

### Community 31 - "C"
Cohesion: 0.03
Nodes (90): a1(), aL(), aQ(), av(), b2(), Bl(), bN, bs() (+82 more)

### Community 32 - ".push"
Cohesion: 0.04
Nodes (48): $2(), a4, aD(), c3(), cC, cf(), df(), dz (+40 more)

### Community 33 - ".get"
Cohesion: 0.05
Nodes (85): aw, $b, b9(), bD, bf(), bz(), c0, Cd() (+77 more)

### Community 34 - "az"
Cohesion: 0.15
Nodes (4): az, j4(), rv, sC

### Community 35 - "QQ"
Cohesion: 0.09
Nodes (5): m2(), nx(), QQ, u3(), wl()

### Community 36 - "Eo"
Cohesion: 0.04
Nodes (7): $0, Eo(), L0, m0, r0, xp, df()

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.12
Nodes (16): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 5.1 Spesifikasi Buku Tahunan Digital Privat Berbasis Sekolah, 5.2 Spesifikasi CRUD Sekolah Dinamis Admin, 5.6 Kategori Katalog Konsep Dinamis (+8 more)

### Community 39 - "yearbook-data.ts"
Cohesion: 0.17
Nodes (10): DEMO_YEARBOOKS, getYearbookBySlug(), getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook, YearbookPageKind, YearbookPageLayout (+2 more)

### Community 40 - "G"
Cohesion: 0.11
Nodes (39): at, bx(), ek(), eL, fn, fR(), G, gL() (+31 more)

### Community 41 - "F"
Cohesion: 0.03
Nodes (50): _9, aA(), aE, ap, BC, cu, d9, Db() (+42 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, clsx, @gullabs/react-flipbook, lucide-react, next, pdf-lib, pdfjs-dist, react (+6 more)

### Community 46 - "W"
Cohesion: 0.07
Nodes (45): aR(), aS(), Ca(), Ft, gN(), Gt, ip, is() (+37 more)

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "member-auth.ts"
Cohesion: 0.11
Nodes (25): dynamic, GET(), HEADERS, notFound(), runtime, cookieState, load(), PNG (+17 more)

### Community 49 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 50 - "au"
Cohesion: 0.09
Nodes (3): au(), Ea(), qf()

### Community 51 - "vl"
Cohesion: 0.07
Nodes (7): hi, J0(), Q0(), vl, ag(), ai, si

### Community 54 - "member-management.ts"
Cohesion: 0.11
Nodes (37): DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET(), POST() (+29 more)

### Community 56 - "X"
Cohesion: 0.07
Nodes (56): $4(), AC(), Be, bw(), Ct(), DC(), dw(), eT() (+48 more)

### Community 57 - "mr"
Cohesion: 0.09
Nodes (5): dm(), mr, oQ(), Pb(), uQ()

### Community 58 - "Kt"
Cohesion: 0.08
Nodes (5): f2(), It, Kt, qb(), zb()

### Community 59 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.22
Nodes (5): 🛠️ Cara Menjalankan Proyek Lokal, 📚 Dokumentasi Proyek, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase (Opsional/Saat Siap), 🚀 Tech Stack

### Community 60 - "$t"
Cohesion: 0.08
Nodes (28): Ab(), ak(), c2(), Ci(), Cs, e2(), eb(), Ia() (+20 more)

### Community 61 - "vitest"
Cohesion: 0.07
Nodes (30): cameraFixture, u, v, y, nextConfig, vitest, context, PNG (+22 more)

### Community 62 - "Q"
Cohesion: 0.11
Nodes (9): Mo, bf(), hb(), Q, qg(), x(), xg, yg (+1 more)

### Community 63 - "ie"
Cohesion: 0.09
Nodes (9): B(), E(), Gt(), Ht(), ie(), o(), ke(), Rt() (+1 more)

### Community 64 - "Kp"
Cohesion: 0.29
Nodes (3): f0, km(), Kp

### Community 65 - "Mt"
Cohesion: 0.13
Nodes (5): d2, JN(), Mt, Rr(), sR()

### Community 66 - "Ur"
Cohesion: 0.12
Nodes (3): e3(), Ur(), Xm()

### Community 67 - "isServerSupabaseConfigured"
Cohesion: 0.10
Nodes (35): @supabase/supabase-js, dynamic, GET(), dynamic, GET(), mocks, dynamic, GET() (+27 more)

### Community 68 - "tt"
Cohesion: 0.09
Nodes (21): Bo, ce(), cp, dp, dQ(), eS, fl(), gi() (+13 more)

### Community 71 - "i"
Cohesion: 0.12
Nodes (22): ab(), bb(), cb(), db(), fb(), gb(), i(), jb() (+14 more)

### Community 72 - "createAdminServiceClient"
Cohesion: 0.15
Nodes (17): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Vercel, Urutan rilis, authorize(), DELETE() (+9 more)

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.25
Nodes (8): 11.20. Public content API consumption, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 8. Interaction and motion, CMS Mitra & Katalog Konsep, Satukelas Projects: Contra Wireframe Kit Inspired Public Website, UI/UX Requirements and Design System

### Community 74 - "AdminFeedback.tsx"
Cohesion: 0.11
Nodes (21): react-dom, logoutAction(), ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement() (+13 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - ".addWeight"
Cohesion: 0.06
Nodes (9): ff(), gu, mf, mu, o1, r1, wf, mf() (+1 more)

### Community 80 - "wN"
Cohesion: 0.09
Nodes (4): Ba(), dR, wN(), Wo()

### Community 82 - ".dispose"
Cohesion: 0.14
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

### Community 86 - "yo"
Cohesion: 0.16
Nodes (3): ty(), yo, tf()

### Community 87 - "yu"
Cohesion: 0.08
Nodes (4): ib(), qg, yu, oy()

### Community 89 - ".mapNode"
Cohesion: 0.16
Nodes (11): At(), Be(), Ge(), gg, He(), ii(), jt, ni() (+3 more)

### Community 91 - "lib/auth.ts"
Cohesion: 0.36
Nodes (9): AdminIdentity, getSessionSecret(), getSupabaseAdminIdentity(), isLocalAdminConfigured(), safeSecretEqual(), signInAdmin(), signLocalSession(), signSessionToken() (+1 more)

### Community 93 - "$e"
Cohesion: 0.27
Nodes (4): d0, $e(), Em(), fh()

### Community 95 - "No"
Cohesion: 0.10
Nodes (3): Gd(), No(), vy

### Community 97 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.33
Nodes (6): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak Baca API Publik Layanan dan Testimoni, Kontrak CMS Mitra dan Konsep

### Community 98 - "Q3"
Cohesion: 0.16
Nodes (3): $3, Q3, vb

### Community 99 - "k1"
Cohesion: 0.07
Nodes (3): k1, s1, v1

### Community 101 - "react"
Cohesion: 0.08
Nodes (28): 11.21. WebAR Interactive Demo (`/ar-demo`), react, @testing-library/react, three, ArDemoPage(), metadata, Form(), ArDemoClient() (+20 more)

### Community 102 - ".invokeCallHook"
Cohesion: 0.07
Nodes (5): $1, oy, py, vf, xy

### Community 103 - "f1"
Cohesion: 0.10
Nodes (7): a0, f1, g1, Go(), m1, xu, xf()

### Community 104 - "n1"
Cohesion: 0.12
Nodes (5): e1, lu(), mx(), n1, zf()

### Community 105 - "Ga"
Cohesion: 0.10
Nodes (20): aN, Bt(), Cn(), Ga(), Hm(), Hn(), Ht(), iG (+12 more)

### Community 107 - ".getConfig"
Cohesion: 0.11
Nodes (7): by, cy, getConfig(), gf(), hS(), JT(), tg()

### Community 108 - "YearbookReader.tsx"
Cohesion: 0.18
Nodes (14): @gullabs/react-flipbook, pdfjs-dist, YearbookPdfUploadProps, FlipbookAdapter, FlipbookAdapterHandle, FlipbookAdapterProps, openYearbookPdf(), mocks (+6 more)

### Community 109 - ".save"
Cohesion: 0.20
Nodes (3): Cm(), d3(), Ua()

### Community 110 - "bu"
Cohesion: 0.08
Nodes (9): bp, bu(), c1, i1, l1, u1, v3(), w1 (+1 more)

### Community 111 - "a"
Cohesion: 0.08
Nodes (28): a(), eN(), fv(), Gm(), a(), Ha, i(), id() (+20 more)

### Community 112 - "tp"
Cohesion: 0.21
Nodes (3): ko, tp(), hf()

### Community 113 - "Fu"
Cohesion: 0.29
Nodes (4): Fu(), iy(), ny(), Ot()

### Community 114 - ".add"
Cohesion: 0.10
Nodes (15): a2(), bm(), ds(), ge(), hd(), i2(), l2(), lb() (+7 more)

### Community 115 - "U"
Cohesion: 0.16
Nodes (6): a3(), i3(), Kt, Nf(), U, ut

### Community 116 - "o3"
Cohesion: 0.15
Nodes (5): ao(), Cl, kl, o3(), pl()

### Community 117 - "yearbooks/login/actions.ts"
Cohesion: 0.17
Nodes (16): loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), loginMemberAction(), logoutMemberAction(), MemberLoginState (+8 more)

### Community 119 - "ci"
Cohesion: 0.20
Nodes (5): ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.18
Nodes (11): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+3 more)

### Community 121 - "impact-concept-data.ts"
Cohesion: 0.17
Nodes (14): mocks, blank, Props, ConceptFormModalProps, CONCEPT_CATEGORIES, CONCEPT_ITEMS, ConceptCategory, ConceptCategoryType (+6 more)

### Community 123 - ".gradients"
Cohesion: 0.15
Nodes (9): cQ(), iQ(), kk(), S2(), sQ(), tu(), vQ(), Xs() (+1 more)

### Community 124 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.22
Nodes (9): 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand), 2. Kamus Data (Data Dictionary), 2. Kategori Katalog Konsep (JSON konten Homepage), 3. Katalog Konsep Pemotretan Terkurasi (JSON konten Homepage) (+1 more)

### Community 130 - "ConceptsManager.tsx"
Cohesion: 0.18
Nodes (11): AdminConceptsPage(), conceptCategoryEndpoint, ConceptCategoryManager(), ConceptFormModal(), ConceptsManager(), load(), emptyForm, FormValues (+3 more)

### Community 132 - "M"
Cohesion: 0.22
Nodes (3): c(), h(), M

### Community 133 - "h1"
Cohesion: 0.25
Nodes (7): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, h1

### Community 134 - "sn"
Cohesion: 0.22
Nodes (4): sn(), YY(), mh(), wb()

### Community 136 - "Fb"
Cohesion: 0.17
Nodes (4): Fb(), mi, ui, xb

### Community 138 - "wy"
Cohesion: 0.25
Nodes (3): wy, yp, jg

### Community 141 - "ReaderErrorBoundary.tsx"
Cohesion: 0.29
Nodes (3): ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState

### Community 143 - "uu"
Cohesion: 0.50
Nodes (4): uu(), jy(), qy(), xy()

### Community 144 - "Du"
Cohesion: 0.15
Nodes (5): Du(), g0, Io(), Sl, xR()

### Community 146 - "content/[resource]/route.test.ts"
Cohesion: 0.15
Nodes (7): cloud(), concept, mocks, partner, categories, items, mocks

### Community 148 - "2. Field publik"
Cohesion: 0.33
Nodes (5): 2.1. Tabel `services` (Katalog Layanan Kreatif), 2. Field publik, Konsep dan kategori, Layanan, Testimoni

### Community 149 - "ImpactConceptShowcase.tsx"
Cohesion: 0.26
Nodes (7): ConceptDetails(), ImpactConceptShowcase(), METRIC_ICONS, PortfolioVideoPlayer(), PortfolioVideoPlayerProps, parseVideoEmbed(), VideoEmbedInfo

### Community 150 - "yearbook-reader-model.ts"
Cohesion: 0.32
Nodes (9): clampPageIndex(), getAdjacentPageIndex(), getPageLabel(), getPrefetchPageIndexes(), getPdfCanvasScale(), getYearbookPageOptions(), ReaderSource, pdfBook (+1 more)

### Community 151 - "cn"
Cohesion: 0.31
Nodes (9): Badge(), BadgeProps, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+1 more)

### Community 153 - "Lo"
Cohesion: 0.29
Nodes (4): Lo, bh(), Nh(), vf()

### Community 154 - "Da"
Cohesion: 0.22
Nodes (3): ax(), Da, px()

### Community 155 - "fi"
Cohesion: 0.32
Nodes (4): f3(), fi(), ho(), p3()

### Community 157 - "ee"
Cohesion: 0.11
Nodes (12): ee, fQ(), gQ(), mQ(), p2, Ub(), We, xo() (+4 more)

### Community 163 - "Ee"
Cohesion: 0.40
Nodes (3): Ee(), hh, xe

### Community 164 - "ky"
Cohesion: 0.18
Nodes (5): Fa, ky, Md(), Yd(), Zd()

### Community 166 - "YearbookPagesEditor.test.tsx"
Cohesion: 0.40
Nodes (5): book, page, photo, uploadYearbookAsset(), YearbookAssetUpload()

### Community 170 - "ay"
Cohesion: 0.18
Nodes (3): ay, br, JY

### Community 180 - "4. Ruang Lingkup Produk (Product Scope)"
Cohesion: 0.40
Nodes (5): 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope), CMS Mitra dan Katalog Konsep

### Community 181 - "rG"
Cohesion: 0.40
Nodes (4): rG(), bt(), lh(), Nt()

### Community 182 - "SchoolDialog"
Cohesion: 0.50
Nodes (3): 11.9b Admin digital yearbook management (`/admin/yearbooks`), 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`), SchoolDialog()

### Community 183 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 184 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 185 - "zL"
Cohesion: 0.50
Nodes (4): ai, yw, zL(), Vy()

## Knowledge Gaps
- **506 isolated node(s):** `cameraFixture`, `y`, `u`, `v`, `env` (+501 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **72 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `C`, `.push`, `.get`, `az`, `QQ`, `Eo`, `G`, `F`, `W`, `au`, `vl`, `Yb`, `ex`, `X`, `mr`, `Kt`, `$t`, `Q`, `ie`, `Kp`, `Mt`, `Ur`, `tt`, `i`, `.addWeight`, `wN`, `sT`, `yo`, `yu`, `mi`, `.mapNode`, `kQ`, `Ot`, `$e`, `_d`, `No`, `hE`, `Q3`, `k1`, `eb`, `.invokeCallHook`, `f1`, `n1`, `Ga`, `ps`, `.getConfig`, `.save`, `bu`, `a`, `tp`, `Fu`, `.add`, `U`, `o3`, `zf`, `Il`, `.gradients`, `b1`, `ey`, `va`, `ly`, `z3`, `M`, `h1`, `sn`, `dy`, `Fb`, `H3`, `wy`, `zy`, `e0`, `uu`, `Du`, `Q5`, `t1`, `uw`, `Lo`, `Da`, `fi`, `.reset`, `ee`, `hy`, `K3`, `J3`, `d1`, `.clone`, `ky`, `h0`, `v4`, `If`, `ay`, `BH`, `bI`, `De`, `iy`, `JR`, `$Q`, `z1`, `ny`, `rG`, `zL`, `hG`, `kn`, `.createProgram`, `Am`, `c5`, `cz`, `F5`, `g3`, `Gb`, `hH`, `hk`, `hz`, `qx`?**
  _High betweenness centrality (0.272) - this node is a cross-community bridge._
- **Why does `three` connect `react` to `package.json`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `ConceptsManager.tsx`, `schools.ts`, `(protected)/portfolio/page.tsx`, `next`, `YearbookPagesEditor.tsx`, `pdf/route.ts`, `data-service.ts`, `yearbook-management.ts`, `content/[resource]/route.test.ts`, `seo.ts`, `catalog/[resource]/route.ts`, `ImpactConceptShowcase.tsx`, `(protected)/yearbooks/page.tsx`, `yearbook-reader-model.ts`, `parsePartners`, `yearbook-assets.ts`, `PdfPageView.test.tsx`, `YearbookPageView.tsx`, `YearbookPagesEditor.test.tsx`, `yearbook-data.ts`, `member-auth.ts`, `member-management.ts`, `isServerSupabaseConfigured`, `createAdminServiceClient`, `AdminFeedback.tsx`, `testimonials/page.tsx`, `react`, `YearbookReader.tsx`, `yearbooks/login/actions.ts`, `impact-concept-data.ts`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._