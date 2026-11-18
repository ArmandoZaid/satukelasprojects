# Graph Report - satukelasprojects  (2026-11-18)

## Corpus Check
- 314 files · ~646,681 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .example 2, .css 2)

## Summary
- 4337 nodes · 13489 edges · 186 communities (128 shown, 58 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 765 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `98b7bb29`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- data-service.ts
- (protected)/portfolio/page.tsx
- rate-limit.ts
- react
- compilerOptions
- mindar-image-three.prod.js
- YearbookPagesEditor.tsx
- yearbook-pdf.ts
- r2-storage.ts
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- ar-management.ts
- parsePartners
- $
- getAdminIdentity
- yearbook-assets.ts
- .call
- schema.sql
- (protected)/yearbooks/page.tsx
- public.admin_save_member
- leads.ts
- G
- API Publik Konten Satukelas Projects
- Button
- mutationAffectedExpectedRows
- leads/page.tsx
- .slice
- eb
- YearbookReader.tsx
- .push
- C
- YearbookPageView.tsx
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- impact-concept-data.ts
- tt
- X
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
- .get
- mr
- PdfPageView.test.tsx
- README.md
- wa
- f1
- Q
- ie
- hi
- services/[slug]/page.tsx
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
- next
- sT
- ib
- .toString
- 11. Route-specific public requirements
- Ma
- _d
- yu
- server-content.ts
- .mapNode
- dt
- .getConfig
- 3. Langkah Setup di Dashboard Dokploy
- Mt
- ee
- No
- hE
- rv
- catalog/[resource]/route.ts
- k1
- seo.ts
- app/page.tsx
- .invokeCallHook
- YearbookRecord
- Pe
- isServerSupabaseConfigured
- Ot
- d1
- Eo
- vf
- bu
- Kp
- Lo
- ConceptsManager.tsx
- .add
- ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY
- o3
- yo
- zf
- ci
- Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects
- .dispose
- .has
- 20261026_ar_trackers_objects_crud.sql
- helpers/auth.ts
- b1
- ey
- content/[resource]/route.test.ts
- BC
- 2. Kamus Data (Data Dictionary)
- resolveSiteUrl
- z3
- M
- h1
- server-content.test.ts
- $0
- fh
- H3
- AdminGalleryUploader.tsx
- AdminArAssetInput.tsx
- li
- Ee
- cn
- Satukelas Projects — Official Web & Admin CMS
- It
- 6. Layout and composition
- $e
- .addWeight
- ps
- yearbook-data.ts
- i1
- zb
- az
- uw
- We
- Kt
- wN
- hy
- $3
- Q3
- scripts
- PortfolioVideoPlayer.tsx
- iQ
- .reset
- Q5
- xp
- Audit Proyek Satukelas Projects — 16 November 2026
- Optional Cloudflare R2 object storage
- vitest
- ar-upload.test.ts
- qn
- K3
- app/yearbooks/page.tsx
- ReaderErrorBoundary.tsx
- wx
- concepts/route.ts
- Fb
- z1
- ex
- hG
- v4
- vb
- If
- Pb
- px

## God Nodes (most connected - your core abstractions)
1. `$` - 900 edges
2. `C()` - 139 edges
3. `F()` - 122 edges
4. `X()` - 119 edges
5. `e()` - 119 edges
6. `next` - 110 edges
7. `vitest` - 107 edges
8. `getAdminIdentity()` - 93 edges
9. `G` - 83 edges
10. `W` - 80 edges

## Surprising Connections (you probably didn't know these)
- `5.7 Spesifikasi WebAR Interactive Demo (FR-31)` --references--> `TargetPreviewModal()`  [INFERRED]
  docs/PRD.md → src/components/ar/TargetPreviewModal.tsx
- `11.17 Scale & interactive creative concept showcase (`/` Homepage section)` --references--> `CharacterPerson()`  [INFERRED]
  docs/UI_UX_REQUIREMENTS.md → src/components/visual/CharacterPerson.tsx
- `3a. Status perbaikan (diperbarui 2026-11-18)` --references--> `getAdminIdentity()`  [INFERRED]
  docs/AUDIT_2026-11-16.md → src/lib/auth.ts
- `Kontrak CMS Mitra dan Konsep` --references--> `getAdminIdentity()`  [INFERRED]
  docs/ERD.md → src/lib/auth.ts
- `7. Formulir konsultasi (`POST /api/leads`)` --references--> `submitLead()`  [INFERRED]
  docs/PUBLIC_CONTENT_API.md → src/lib/data-service.ts

## Import Cycles
- None detected.

## Communities (186 total, 58 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.11
Nodes (18): eslintConfig, name, private, version, clsx, eslint, eslint-config-next, happy-dom (+10 more)

### Community 1 - "data-service.ts"
Cohesion: 0.16
Nodes (31): mockObjects, mockTrackers, AdminArPage(), addPortfolioCategory(), addPortfolioItem(), createArObjectClient(), createArTrackerClient(), deleteArObjectClient() (+23 more)

### Community 2 - "(protected)/portfolio/page.tsx"
Cohesion: 0.18
Nodes (20): AdminHomepagePage(), AdminMembersPage(), MemberData, YearbookSummary, { feedback }, AdminPortfolioPage(), AdminServicesPage(), AdminSettingsPage() (+12 more)

### Community 3 - "rate-limit.ts"
Cohesion: 0.09
Nodes (33): loginAction(), mocks, loginMemberAction(), logoutMemberAction(), MemberLoginState, mockDelete, mockRedirect, mockSet (+25 more)

### Community 4 - "react"
Cohesion: 0.08
Nodes (47): lucide-react, react, AboutClient(), AboutClientProps, LoginState, initialState, LoginForm(), AdminLoginPage() (+39 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "mindar-image-three.prod.js"
Cohesion: 0.01
Nodes (145): a5, aG, aH, ai, Am, aN, ax(), b0 (+137 more)

### Community 7 - "YearbookPagesEditor.tsx"
Cohesion: 0.21
Nodes (22): kinds, layouts, UploadProps, uploadYearbookAsset(), YearbookAssetUpload(), YearbookPagesEditor(), addPage(), addPagePhoto() (+14 more)

### Community 8 - "yearbook-pdf.ts"
Cohesion: 0.08
Nodes (41): pdf-lib, ALLOWED_FORM_KEYS, dynamic, HEADERS, POST(), readForm(), resolveSchool(), runtime (+33 more)

### Community 9 - "r2-storage.ts"
Cohesion: 0.07
Nodes (39): @aws-sdk/client-s3, dynamic, POST(), bytes, mocks, dynamic, POST(), mocks (+31 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "ar-management.ts"
Cohesion: 0.06
Nodes (78): 11.21. WebAR Interactive Demo (`/ar-demo`), three, mocks, DELETE(), GET(), PUT(), RouteParams, GET() (+70 more)

### Community 15 - "parsePartners"
Cohesion: 0.15
Nodes (17): AdminPartnersPage(), PartnersManager(), deletePartner(), save(), readPartners(), feedback, fetchMock, partner (+9 more)

### Community 16 - "$"
Cohesion: 0.01
Nodes (135): $, $4(), $5, aA(), aL(), b4, Bb(), bk (+127 more)

### Community 17 - "getAdminIdentity"
Cohesion: 0.11
Nodes (41): main(), DELETE(), dynamic, GET(), parseYear(), PUT(), dynamic, GET() (+33 more)

### Community 18 - "yearbook-assets.ts"
Cohesion: 0.08
Nodes (42): dynamic, failure(), HEADERS, POST(), runtime, DELETE(), dynamic, GET() (+34 more)

### Community 19 - ".call"
Cohesion: 0.07
Nodes (5): $1, dy, e2(), ly, wy

### Community 21 - "schema.sql"
Cohesion: 0.20
Nodes (8): public.articles, public.homepage_content, public.leads, public.logos, public.portfolio, public.services, public.settings, public.testimonials

### Community 22 - "(protected)/yearbooks/page.tsx"
Cohesion: 0.15
Nodes (20): react-dom, AdminYearbooksPage(), { feedback }, school, buildPdfUploadFormData(), deleteYearbookCover(), deleteYearbookRecord(), FileValidationResult (+12 more)

### Community 25 - "leads.ts"
Cohesion: 0.09
Nodes (32): DELETE(), dynamic, errorResponse(), PATCH(), UNAUTHORIZED, dynamic, GET(), mocks (+24 more)

### Community 26 - "G"
Cohesion: 0.14
Nodes (13): a3(), dQ(), Ft, G, gN(), Kt, Nf(), NR() (+5 more)

### Community 28 - "API Publik Konten Satukelas Projects"
Cohesion: 0.14
Nodes (14): 1. Ringkasan kontrak, 2. Field publik, 3. Contoh respons localhost, 4. Data kosong dan kegagalan, 5. Pemakaian, 6. Verifikasi, 7. Formulir konsultasi (`POST /api/leads`), API Publik Konten Satukelas Projects (+6 more)

### Community 29 - "Button"
Cohesion: 0.11
Nodes (41): AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminBrandingPage(), emptyForm, LogoForm, AdminDashboardPage() (+33 more)

### Community 30 - "mutationAffectedExpectedRows"
Cohesion: 0.16
Nodes (21): AdminTestimonialsPage(), EMPTY_FORM, TestimonialFormData, DELETE, dynamic, GET(), handleDELETE(), handlePUT() (+13 more)

### Community 31 - "leads/page.tsx"
Cohesion: 0.26
Nodes (10): 2. Temuan terbuka, AdminLeadsPage(), formatLeadDate(), INITIAL_LEADS, deleteLead(), getLeads(), fetchMock, readApiError() (+2 more)

### Community 32 - ".slice"
Cohesion: 0.03
Nodes (56): $2(), _9, a(), a9, Ab(), Ba(), by, c3() (+48 more)

### Community 34 - "YearbookReader.tsx"
Cohesion: 0.16
Nodes (17): @gullabs/react-flipbook, pdfjs-dist, FlipbookAdapter, FlipbookAdapterHandle, openYearbookPdf(), mocks, PdfPageView(), clampPageIndex() (+9 more)

### Community 35 - ".push"
Cohesion: 0.08
Nodes (21): a4, cf(), d3(), df(), Fm(), gG, hf(), KC() (+13 more)

### Community 36 - "C"
Cohesion: 0.03
Nodes (131): a1(), ak(), ap, aR(), aS(), bs(), Bt(), bv() (+123 more)

### Community 37 - "YearbookPageView.tsx"
Cohesion: 0.25
Nodes (12): ContentsLayout(), CoverLayout(), CreditsLayout(), PageRegistration(), PhotoGridLayout(), PortraitGridLayout(), QuoteLayout(), StatementLayout() (+4 more)

### Community 38 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.09
Nodes (23): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 4.0. Pemisahan Sistem Marketing CRM, 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope) (+15 more)

### Community 39 - "impact-concept-data.ts"
Cohesion: 0.18
Nodes (16): @testing-library/react, blank, Props, ConceptFormModalProps, CONCEPT_CATEGORIES, ConceptCategory, ConceptCategoryType, ConceptItem (+8 more)

### Community 40 - "tt"
Cohesion: 0.08
Nodes (41): a0, at, Bo, bx(), cp, Du(), ek(), eL (+33 more)

### Community 41 - "X"
Cohesion: 0.07
Nodes (59): AC(), af(), aQ(), Be, bf(), bw(), c5, Ct() (+51 more)

### Community 42 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, happy-dom, @playwright/test, tailwindcss, @tailwindcss/postcss, @testing-library/dom (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, @aws-sdk/client-s3, clsx, @gullabs/react-flipbook, lucide-react, @msgpack/msgpack, next, pdf-lib (+9 more)

### Community 46 - "QQ"
Cohesion: 0.09
Nodes (6): Fa, ky, QQ, Md(), Yd(), Zd()

### Community 47 - "2.7. Entitas Buku Tahunan Privat Berbasis Sekolah"
Cohesion: 0.17
Nodes (12): 2.7. Entitas Buku Tahunan Privat Berbasis Sekolah, Descriptor PDF dan Kontrak Upload, Integritas Relasi & Penghapusan Sekolah, Kompatibilitas Halaman dan Aset Legacy, Penyimpanan Privat dan Proxy PDF, Persistensi Sekolah, Seed Lokal & Cloud Fail-Closed, Prosedur Transaksi Atomik (`public.admin_save_member`), Semantik Revokasi Akses Instan (Real-time Revocation) (+4 more)

### Community 48 - "member-management.ts"
Cohesion: 0.07
Nodes (58): server-only, DELETE(), dynamic, GET(), PUT(), sanitizeMember(), dynamic, GET() (+50 more)

### Community 49 - ".variable"
Cohesion: 0.06
Nodes (6): e0, g0, Io(), m0, r0, ff()

### Community 50 - "au"
Cohesion: 0.08
Nodes (5): au(), Ea(), kI(), tI(), qf()

### Community 51 - "mi"
Cohesion: 0.07
Nodes (8): fi(), ho(), JL(), Jx(), Md(), mi, p3(), s1

### Community 52 - "vl"
Cohesion: 0.20
Nodes (3): J0(), Q0(), vl

### Community 54 - "createAdminServiceClient"
Cohesion: 0.13
Nodes (32): writeHomepageContent(), handleDELETE(), DELETE(), dynamic, GET(), PUT(), SchoolContext, schoolFailure() (+24 more)

### Community 55 - "verify-r2-local.mjs"
Cohesion: 0.26
Nodes (10): check(), keys, main(), png, publicKey(), readObject(), report, request() (+2 more)

### Community 56 - ".get"
Cohesion: 0.03
Nodes (95): aD(), aE, $b, b9(), bD, bz(), cC, Cd() (+87 more)

### Community 57 - "mr"
Cohesion: 0.11
Nodes (3): dm(), mr, uQ()

### Community 58 - "PdfPageView.test.tsx"
Cohesion: 0.29
Nodes (4): MockDocument, MockElement, MockNode, setupDOM()

### Community 60 - "wa"
Cohesion: 0.19
Nodes (16): ce(), cr(), Db(), Hl(), rn, Tr, u0, wa() (+8 more)

### Community 61 - "f1"
Cohesion: 0.14
Nodes (5): f1, xu, ay(), ry(), vt()

### Community 62 - "Q"
Cohesion: 0.09
Nodes (11): Mo, bf(), hb(), jg, kg, Q, qg(), x() (+3 more)

### Community 63 - "ie"
Cohesion: 0.10
Nodes (8): B(), E(), Gt(), Ht(), ie(), ke(), Rt(), Ze()

### Community 64 - "hi"
Cohesion: 0.11
Nodes (4): hi, ag(), ai, si

### Community 65 - "services/[slug]/page.tsx"
Cohesion: 0.12
Nodes (33): ArticleDetailPage(), generateMetadata(), SITE_URL, generateMetadata(), generateStaticParams(), PageProps, PortfolioDetailPage(), SITE_URL (+25 more)

### Community 66 - "Ur"
Cohesion: 0.09
Nodes (7): Cm(), e3(), Ua(), Ur(), Vu(), Xm(), $y()

### Community 67 - "types/index.ts"
Cohesion: 0.13
Nodes (25): INITIAL_HOMEPAGE_CONTENT, INITIAL_PORTFOLIO, INITIAL_PORTFOLIO_CATEGORIES, PARTNER_SCHOOLS, parseHomepageContent(), buildSitemapEntries(), Entry, resolveLastModified() (+17 more)

### Community 68 - "ar-upload.ts"
Cohesion: 0.33
Nodes (10): ArUploadError, dimension(), formats, inspectArUpload(), isoMedia(), record(), validateArUploadMetadata(), validGlb() (+2 more)

### Community 71 - "i"
Cohesion: 0.09
Nodes (25): ab(), bb(), cb(), db(), fb(), gb(), i(), o() (+17 more)

### Community 72 - "Rilis Git → Supabase → Dokploy"
Cohesion: 0.29
Nodes (7): Audit 22 Oktober 2026, Audit Sinkronisasi Katalog Konsep (Oktober 2026), Kontrak kategori portofolio, Pemeriksaan regresi persistensi, Rilis Git → Supabase → Dokploy, Rilis Homepage Marquee, Browser Icon, dan SEO (November 2026), Urutan rilis

### Community 73 - "UI/UX Requirements and Design System"
Cohesion: 0.12
Nodes (17): 11.20. Public content API consumption, 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy (+9 more)

### Community 74 - "AdminFeedback.tsx"
Cohesion: 0.16
Nodes (17): ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState, notificationReducer() (+9 more)

### Community 76 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 78 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 79 - "ff"
Cohesion: 0.10
Nodes (6): ff(), gu, mf, mu, wf, mf()

### Community 80 - "next"
Cohesion: 0.08
Nodes (23): next, dynamic, metadata, authorize(), DELETE, fallbacks, GET(), handlePUT() (+15 more)

### Community 82 - "ib"
Cohesion: 0.17
Nodes (3): ib, kb, ob()

### Community 83 - ".toString"
Cohesion: 0.06
Nodes (19): b2(), g2(), h2(), Hb(), ko, kQ, Mb(), QF (+11 more)

### Community 84 - "11. Route-specific public requirements"
Cohesion: 0.08
Nodes (24): 11.10 Admin login and SEO editor, 11.11 Admin operation feedback, 11.12 Admin media upload controls, 11.13 Dynamic homepage CMS controls, 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`), 11.15 Dynamic service packages & feature list editor (`/admin/services`), 11.16 Centralized site settings & content decoupling (`/admin/settings`), 11.17 Scale & interactive creative concept showcase (`/` Homepage section) (+16 more)

### Community 85 - "Ma"
Cohesion: 0.12
Nodes (6): e1, lu(), Ma(), mx(), n1, zf()

### Community 87 - "yu"
Cohesion: 0.11
Nodes (3): ib(), yu, oy()

### Community 88 - "server-content.ts"
Cohesion: 0.15
Nodes (22): dynamic, GET(), mocks, HomePage(), metadata, PortfolioPage(), SITE_URL, INITIAL_SERVICES (+14 more)

### Community 89 - ".mapNode"
Cohesion: 0.16
Nodes (11): At(), Be(), Ge(), gg, He(), ii(), jt, ni() (+3 more)

### Community 90 - "dt"
Cohesion: 0.04
Nodes (49): av(), aw, dt(), eS, eT(), gi(), gk(), Go() (+41 more)

### Community 91 - ".getConfig"
Cohesion: 0.07
Nodes (7): cy, getConfig(), gf(), gy, QY, YY(), tg()

### Community 92 - "3. Langkah Setup di Dashboard Dokploy"
Cohesion: 0.13
Nodes (15): 1. Arsitektur Sistem, 2. Persiapan Repositori (Sudah Terpasang), 3. Langkah Setup di Dashboard Dokploy, 4. Cara Menambah Website Lain di VPS (Multi-Website), 5. Panduan Maintenance untuk Hermes Agent di VPS, A. Memberikan Akses Docker ke User Hermes, B. Rutinitas Pembersihan Cache Docker (Disk Housekeeping), C. Watchdog & Auto-Healing Container (+7 more)

### Community 94 - "ee"
Cohesion: 0.24
Nodes (5): ee, fQ(), Ub(), xQ(), yQ()

### Community 95 - "No"
Cohesion: 0.10
Nodes (4): Gd(), No(), vy, rf()

### Community 98 - "catalog/[resource]/route.ts"
Cohesion: 0.23
Nodes (21): Context, DELETE, dynamic, GET(), isRecord(), isResource(), mutate(), POST (+13 more)

### Community 100 - "seo.ts"
Cohesion: 0.15
Nodes (19): 3b. Audit SEO (2026-11-18, produksi), geistSans, generateMetadata(), revalidate, RootLayout(), SITE_URL, absoluteUrl(), buildPostalAddress() (+11 more)

### Community 101 - "app/page.tsx"
Cohesion: 0.14
Nodes (16): AboutPage(), metadata, SITE_URL, metadata, SITE_URL, metadata, SITE_URL, pages (+8 more)

### Community 102 - ".invokeCallHook"
Cohesion: 0.09
Nodes (4): g1, oy, xy, zy

### Community 103 - "YearbookRecord"
Cohesion: 0.23
Nodes (13): SAMPLE_YEARBOOKS, SampleBookDefinition, EditorProps, FlipbookAdapterProps, DemoYearbook, YearbookPage, YearbookCoverProps, YearbookPageViewProps (+5 more)

### Community 104 - "Pe"
Cohesion: 0.14
Nodes (8): cQ(), m2(), o9(), Pe(), sQ(), tu(), vQ(), wf()

### Community 105 - "isServerSupabaseConfigured"
Cohesion: 0.09
Nodes (29): @supabase/supabase-js, logoutAction(), createInput, member, mocks, routes, dynamic, GET() (+21 more)

### Community 110 - "bu"
Cohesion: 0.15
Nodes (5): bu(), c1, l1, u1, yn

### Community 111 - "Kp"
Cohesion: 0.24
Nodes (3): f0, km(), Kp

### Community 113 - "ConceptsManager.tsx"
Cohesion: 0.18
Nodes (11): AdminConceptsPage(), conceptCategoryEndpoint, ConceptCategoryManager(), ConceptFormModal(), ConceptsManager(), load(), emptyForm, FormValues (+3 more)

### Community 114 - ".add"
Cohesion: 0.11
Nodes (18): a2(), Bl(), bm(), ds(), ge(), hd(), i2(), l2() (+10 more)

### Community 115 - "ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY"
Cohesion: 0.29
Nodes (7): 1. Diagram Relasi Entitas (Mermaid ERD), 4. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects, ENTITY RELATIONSHIP DIAGRAM (ERD) & DATA DICTIONARY, Kontrak Baca API Publik Layanan dan Testimoni, Kontrak CMS Mitra dan Konsep, Optional R2 storage contract (no database migration)

### Community 116 - "o3"
Cohesion: 0.12
Nodes (7): ao(), Cl, kl, o3(), pl(), qx(), t3()

### Community 117 - "yo"
Cohesion: 0.10
Nodes (4): t1, ty(), yo, tf()

### Community 119 - "ci"
Cohesion: 0.20
Nodes (5): ci, di(), fi, hi, pi

### Community 120 - "Spesifikasi Teknis & Kebutuhan UI/UX: WebAR Demo Satukelas Projects"
Cohesion: 0.13
Nodes (15): 1. Latar Belakang & Tujuan Produk, 2.1 Komponen & Dependensi, 2. Arsitektur Teknis Sistem, 3.1 State Machine Antarmuka Pemindai (Scanner HUD), 3.2 Spesifikasi Audio & Video di Perangkat Bergerak (Mobile Safari & Android), 3.3 Fitur Bantuan: Modal Kartu Target Contoh, 3. Spesifikasi Kebutuhan UI/UX, 4. Spesifikasi Interactive 3D Simulator (Fallback Mode) (+7 more)

### Community 121 - ".dispose"
Cohesion: 0.19
Nodes (5): eR(), JN(), Rr(), u3(), x0

### Community 122 - ".has"
Cohesion: 0.12
Nodes (4): qg, UY(), _Y(), gh()

### Community 123 - "20261026_ar_trackers_objects_crud.sql"
Cohesion: 0.70
Nodes (4): idx_ar_objects_tracker, idx_ar_trackers_active, public.ar_objects, public.ar_trackers

### Community 124 - "helpers/auth.ts"
Cohesion: 0.27
Nodes (4): env, getAdminCookieValue(), loginAsAdmin(), @playwright/test

### Community 125 - "b1"
Cohesion: 0.20
Nodes (3): b1, x1, y1

### Community 127 - "content/[resource]/route.test.ts"
Cohesion: 0.14
Nodes (8): cloud(), concept, mocks, partner, PUT, categories, items, mocks

### Community 128 - "BC"
Cohesion: 0.15
Nodes (6): BC, ku(), UC(), vb(), x2(), fy()

### Community 129 - "2. Kamus Data (Data Dictionary)"
Cohesion: 0.12
Nodes (15): 2.10. Tabel `ar_trackers` (Marker Target WebAR), 2.11. Tabel `ar_objects` (Objek Proyeksi AR), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2.6. Tabel `logos` (Pustaka Identitas Visual & Logo Brand) (+7 more)

### Community 130 - "resolveSiteUrl"
Cohesion: 0.26
Nodes (9): ArticlesPage(), metadata, SITE_URL, generateStaticParams(), robots(), revalidate, sitemap(), resolveSiteUrl() (+1 more)

### Community 132 - "M"
Cohesion: 0.20
Nodes (4): f(), c(), h(), M

### Community 133 - "h1"
Cohesion: 0.25
Nodes (7): 11.1 Home (`/`), 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography, 9. Accessibility requirements, h1

### Community 134 - "server-content.test.ts"
Cohesion: 0.18
Nodes (9): ContactPage(), metadata, SITE_URL, fillAndSubmit(), mocks, INITIAL_SETTINGS, load(), mocks (+1 more)

### Community 138 - "AdminGalleryUploader.tsx"
Cohesion: 0.32
Nodes (8): formatFileSize(), getUploadValidationState(), UploadValidationState, AdminGalleryUploader(), AdminGalleryUploaderProps, addGalleryImage(), moveGalleryImage(), removeGalleryImage()

### Community 139 - "AdminArAssetInput.tsx"
Cohesion: 0.43
Nodes (5): acceptForKind, AdminArAssetInput(), AdminArAssetInputProps, Wrapper(), ArUploadKind

### Community 141 - "Ee"
Cohesion: 0.40
Nodes (3): Ee(), hh, xe

### Community 142 - "cn"
Cohesion: 0.27
Nodes (9): Badge(), BadgeProps, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+1 more)

### Community 143 - "Satukelas Projects — Official Web & Admin CMS"
Cohesion: 0.25
Nodes (8): 🛠️ Cara Menjalankan Proyek Lokal, 🚀 Deployment, 📚 Dokumentasi Proyek, 🔐 Environment Variables, Perintah kualitas, Satukelas Projects — Official Web & Admin CMS, 🗄️ Setup Database Supabase, 🚀 Tech Stack

### Community 144 - "It"
Cohesion: 0.20
Nodes (3): f2(), It, qb()

### Community 145 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 146 - "$e"
Cohesion: 0.15
Nodes (8): d0, $e(), Em(), my, Xn, Ft(), J, rh()

### Community 147 - ".addWeight"
Cohesion: 0.07
Nodes (5): ay, ny(), o1, p0, r1

### Community 150 - "yearbook-data.ts"
Cohesion: 0.14
Nodes (12): book, page, photo, DEMO_YEARBOOKS, getYearbookBySlugForMember(), getYearbooksForMember(), PageDraft, Yearbook (+4 more)

### Community 151 - "i1"
Cohesion: 0.17
Nodes (4): bp, i1, v3(), w1

### Community 155 - "We"
Cohesion: 0.33
Nodes (3): gQ(), mQ(), We

### Community 157 - "wN"
Cohesion: 0.07
Nodes (5): dR, Il, kx(), wN(), Wo()

### Community 161 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 162 - "PortfolioVideoPlayer.tsx"
Cohesion: 0.39
Nodes (4): PortfolioVideoPlayer(), PortfolioVideoPlayerProps, parseVideoEmbed(), VideoEmbedInfo

### Community 167 - "Audit Proyek Satukelas Projects — 16 November 2026"
Cohesion: 0.40
Nodes (5): 1. Hasil verifikasi otomatis, 3. Perbaikan dokumentasi pada audit ini, 3a. Status perbaikan (diperbarui 2026-11-18), 4. Urutan perbaikan yang disarankan, Audit Proyek Satukelas Projects — 16 November 2026

### Community 168 - "Optional Cloudflare R2 object storage"
Cohesion: 0.25
Nodes (8): Compatibility and deletes, Hasil verifikasi lokal, Mulai pengujian lokal (Bahasa Indonesia), Operational boundaries and verification, Optional Cloudflare R2 object storage, Public/private mapping, Scope and activation, Where are the limits set?

### Community 169 - "vitest"
Cohesion: 0.08
Nodes (26): cameraFixture, u, v, y, nextConfig, vitest, context, PNG (+18 more)

### Community 170 - "ar-upload.test.ts"
Cohesion: 0.33
Nodes (6): @msgpack/msgpack, AR_UPLOAD_MAX_BYTES, fixtures, glbBytes(), gltf, gltfBytes()

### Community 173 - "app/yearbooks/page.tsx"
Cohesion: 0.43
Nodes (6): dynamic, Feature(), metadata, YearbooksPage(), getYearbookPageCount(), YearbookCover()

### Community 174 - "ReaderErrorBoundary.tsx"
Cohesion: 0.29
Nodes (3): ReaderErrorBoundary, ReaderErrorBoundaryProps, ReaderErrorBoundaryState

### Community 176 - "concepts/route.ts"
Cohesion: 0.47
Nodes (4): dynamic, GET(), mocks, CONCEPT_ITEMS

## Knowledge Gaps
- **650 isolated node(s):** `cameraFixture`, `y`, `u`, `v`, `env` (+645 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1290 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **58 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `mindar-image-three.prod.js`, `.call`, `G`, `.slice`, `eb`, `.push`, `C`, `tt`, `X`, `QQ`, `.variable`, `au`, `mi`, `vl`, `.get`, `mr`, `wa`, `f1`, `Q`, `ie`, `hi`, `Ur`, `i`, `ff`, `sT`, `.toString`, `Ma`, `_d`, `yu`, `.mapNode`, `dt`, `.getConfig`, `Mt`, `ee`, `No`, `hE`, `rv`, `k1`, `.invokeCallHook`, `Pe`, `Ot`, `d1`, `Eo`, `vf`, `bu`, `Kp`, `Lo`, `.add`, `o3`, `yo`, `zf`, `.dispose`, `.has`, `b1`, `ey`, `BC`, `z3`, `M`, `h1`, `$0`, `H3`, `It`, `$e`, `.addWeight`, `ps`, `i1`, `az`, `uw`, `We`, `wN`, `hy`, `$3`, `Q3`, `iQ`, `.reset`, `Q5`, `xp`, `K3`, `wx`, `Fb`, `z1`, `ex`, `hG`, `v4`, `If`, `Pb`, `px`?**
  _High betweenness centrality (0.295) - this node is a cross-community bridge._
- **Why does `three` connect `ar-management.ts` to `package.json`, `mindar-image-three.prod.js`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `package.json`, `data-service.ts`, `(protected)/portfolio/page.tsx`, `rate-limit.ts`, `react`, `resolveSiteUrl`, `server-content.test.ts`, `YearbookPagesEditor.tsx`, `yearbook-pdf.ts`, `r2-storage.ts`, `AdminGalleryUploader.tsx`, `AdminArAssetInput.tsx`, `ar-management.ts`, `parsePartners`, `getAdminIdentity`, `yearbook-assets.ts`, `(protected)/yearbooks/page.tsx`, `yearbook-data.ts`, `leads.ts`, `Button`, `mutationAffectedExpectedRows`, `leads/page.tsx`, `PortfolioVideoPlayer.tsx`, `YearbookReader.tsx`, `YearbookPageView.tsx`, `impact-concept-data.ts`, `ar-upload.test.ts`, `concepts/route.ts`, `member-management.ts`, `createAdminServiceClient`, `PdfPageView.test.tsx`, `services/[slug]/page.tsx`, `types/index.ts`, `AdminFeedback.tsx`, `next`, `server-content.ts`, `catalog/[resource]/route.ts`, `seo.ts`, `app/page.tsx`, `isServerSupabaseConfigured`, `ConceptsManager.tsx`, `content/[resource]/route.test.ts`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **Are the 219 inferred relationships involving `$` (e.g. with `$4()` and `AC()`) actually correct?**
  _`$` has 219 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `C()` (e.g. with `l()` and `a()`) actually correct?**
  _`C()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `X()` (e.g. with `$` and `e()`) actually correct?**
  _`X()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 92 inferred relationships involving `e()` (e.g. with `a()` and `a1()`) actually correct?**
  _`e()` has 92 INFERRED edges - model-reasoned connections that need verification._