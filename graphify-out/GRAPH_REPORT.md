# Graph Report - satukelasprojects  (2026-10-06)

## Corpus Check
- 84 files · ~61,609 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 469 nodes · 1248 edges · 24 communities (21 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d790e6ef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- next
- react
- data-service.ts
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- compilerOptions
- 11. Route-specific public requirements
- [resource]/route.ts
- seo.ts
- AGENTS.md
- postcss.config.mjs
- 7. Component requirements
- Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)
- UI/UX Requirements and Design System
- 10. Responsive behavior
- 4. Design tokens
- 2. Design philosophy
- 3. Color system
- 5. Typography
- 6. Layout and composition
- (protected)/page.tsx
- AdminFeedback.tsx
- auth.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 33 edges
2. `react` - 27 edges
3. `CharacterPerson()` - 27 edges
4. `getSiteSettings()` - 25 edges
5. `lucide-react` - 24 edges
6. `isSupabaseConfigured()` - 23 edges
7. `Footer()` - 22 edges
8. `Navbar()` - 21 edges
9. `Button` - 20 edges
10. `createClient()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `PortfolioDetailPage()` --calls--> `PortfolioDetailClient()`  [EXTRACTED]
  src/app/portfolio/[slug]/page.tsx → src/app/portfolio/[slug]/PortfolioDetailClient.tsx
- `ServiceDetailPage()` --calls--> `ServiceDetailClient()`  [EXTRACTED]
  src/app/services/[slug]/page.tsx → src/app/services/[slug]/ServiceDetailClient.tsx
- `AboutPage()` --calls--> `CharacterPerson()`  [EXTRACTED]
  src/app/about/page.tsx → src/components/visual/CharacterPerson.tsx
- `AdminArticlesPage()` --calls--> `addArticle()`  [EXTRACTED]
  src/app/admin/(protected)/articles/page.tsx → src/lib/data-service.ts
- `AdminArticlesPage()` --calls--> `deleteArticle()`  [EXTRACTED]
  src/app/admin/(protected)/articles/page.tsx → src/lib/data-service.ts

## Import Cycles
- None detected.

## Communities (24 total, 3 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.05
Nodes (40): eslintConfig, dependencies, clsx, lucide-react, next, react, react-dom, @supabase/ssr (+32 more)

### Community 1 - "next"
Cohesion: 0.12
Nodes (38): lucide-react, next, AboutPage(), metadata, ArticlesPage(), metadata, ArticleDetailPage(), generateMetadata() (+30 more)

### Community 2 - "react"
Cohesion: 0.16
Nodes (31): react, AdminArticlesPage(), ArticleForm, emptyArticle, slugify(), AdminHomepagePage(), AdminLeadsPage(), AdminPortfolioPage() (+23 more)

### Community 3 - "data-service.ts"
Cohesion: 0.13
Nodes (43): INITIAL_ARTICLES, INITIAL_HOMEPAGE_CONTENT, INITIAL_LEADS, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS, INITIAL_TESTIMONIALS, PARTNER_SCHOOLS (+35 more)

### Community 4 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.06
Nodes (30): 1. Diagram Relasi Entitas (Mermaid ERD), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2.5. Tabel `articles` (Artikel dan Insight), 2. Kamus Data (Data Dictionary), 3. Matriks Keamanan Baris (Row Level Security - RLS) (+22 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "11. Route-specific public requirements"
Cohesion: 0.15
Nodes (13): 11.10 Admin operation feedback, 11.11 Admin media upload controls, 11.12 Dynamic homepage CMS controls, 11.1 Home (`/`), 11.2 Services index (`/services`), 11.3 Service detail (`/services/[slug]`), 11.4 Portfolio index (`/portfolio`), 11.5 Portfolio detail (`/portfolio/[slug]`) (+5 more)

### Community 7 - "[resource]/route.ts"
Cohesion: 0.22
Nodes (11): authorize(), fallbacks, GET(), isResourceName(), PUT(), ResourceName, getContentPath(), getDataDirectory() (+3 more)

### Community 8 - "seo.ts"
Cohesion: 0.14
Nodes (16): dynamic, geistSans, generateMetadata(), generateMetadata(), PortfolioDetailPage(), generateMetadata(), ServiceDetailPage(), absoluteUrl() (+8 more)

### Community 12 - "7. Component requirements"
Cohesion: 0.22
Nodes (9): 7.1 Buttons and text links, 7.2 Cards and content modules, 7.3 Tags, labels, and category controls, 7.4 Forms, 7.5 Media, gallery, and project imagery, 7.6 Character person illustrations and editorial system, 7.7 Feedback and data states, 7.8 Dialogs and overlays (+1 more)

### Community 13 - "Panduan Resmi Sistem Ilustrasi Karakter (Character Guidelines)"
Cohesion: 0.10
Nodes (20): 1.1. Konsep Utama, 1.2. Bahasa Desain 1:1 Contra Wireframe Kit, 1. Filosofi dan Arah Visual, 2.1. Gesture Sheet 6 Pose Utama (Karakter Beragam), 2.2. Spesialisasi Tim Lapangan (Field Production Set), 2. Pustaka Pose dan Persona yang Disetujui (Approved Personas), 3.1. Struktur Modul SVG Open Peeps, 3.2. Rasio Skala Modular (Scaling Ratio) (+12 more)

### Community 14 - "UI/UX Requirements and Design System"
Cohesion: 0.29
Nodes (7): 12. Content integrity and performance, 13. Acceptance checklist, 1. Scope, 8. Interaction and motion, 9. Accessibility requirements, Satukelas Projects: Contra Wireframe Kit Inspired Public Website, UI/UX Requirements and Design System

### Community 15 - "10. Responsive behavior"
Cohesion: 0.40
Nodes (5): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior

### Community 16 - "4. Design tokens"
Cohesion: 0.40
Nodes (5): 4.1 Layout tokens, 4.2 Spacing tokens, 4.3 Shape, border, and elevation tokens, 4.4 Interaction tokens, 4. Design tokens

### Community 17 - "2. Design philosophy"
Cohesion: 0.50
Nodes (4): 2.1 Core idea, 2.2 Experience dials, 2.3 Decision reasons, 2. Design philosophy

### Community 18 - "3. Color system"
Cohesion: 0.50
Nodes (4): 3.1 Required palette, 3.2 Foundation and color discipline, 3.3 Approved text pairings, 3. Color system

### Community 19 - "5. Typography"
Cohesion: 0.50
Nodes (4): 5.1 Typeface direction, 5.2 Type scale, 5.3 Typography rules, 5. Typography

### Community 20 - "6. Layout and composition"
Cohesion: 0.50
Nodes (4): 6.1 Global structure, 6.2 Shared header and navigation, 6.3 Shared footer, 6. Layout and composition

### Community 21 - "(protected)/page.tsx"
Cohesion: 0.22
Nodes (13): clsx, tailwind-merge, AdminDashboardPage(), Badge(), BadgeProps, Card(), CardContent(), CardDescription() (+5 more)

### Community 22 - "AdminFeedback.tsx"
Cohesion: 0.12
Nodes (20): logoutAction(), ProtectedAdminLayout(), AdminFeedbackAction, AdminFeedbackState, AdminNotification, AdminNotificationType, getLatestAnnouncement(), initialFeedbackState (+12 more)

### Community 23 - "auth.ts"
Cohesion: 0.08
Nodes (39): nextConfig, vitest, loginAction(), LoginState, initialState, LoginForm(), AdminLoginPage(), dynamic (+31 more)

## Knowledge Gaps
- **186 isolated node(s):** `eslintConfig`, `name`, `version`, `private`, `dev` (+181 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 196 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `react`, `[resource]/route.ts`, `seo.ts`, `(protected)/page.tsx`, `AdminFeedback.tsx`, `auth.ts`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `package.json`, `next`, `(protected)/page.tsx`, `AdminFeedback.tsx`, `auth.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `vitest` connect `auth.ts` to `package.json`, `data-service.ts`, `[resource]/route.ts`, `seo.ts`, `AdminFeedback.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `name`, `version` to the rest of the system?**
  _186 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.12470588235294118 - nodes in this community are weakly interconnected._
- **Should `data-service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12669683257918551 - nodes in this community are weakly interconnected._