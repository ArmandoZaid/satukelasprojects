# Graph Report - satukelasprojects  (2026-10-03)

## Corpus Check
- 42 files · ~20,653 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .ico 1, .css 1)

## Summary
- 235 nodes · 639 edges · 12 communities (9 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3627f79d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- getSiteSettings
- Badge
- data-service.ts
- UI/UX REQUIREMENTS & DESIGN SYSTEM SPECIFICATIONS
- compilerOptions
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- admin/layout.tsx
- app/layout.tsx
- AGENTS.md
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `Badge()` - 25 edges
2. `getSiteSettings()` - 24 edges
3. `react` - 23 edges
4. `lucide-react` - 18 edges
5. `Button` - 18 edges
6. `isSupabaseConfigured()` - 18 edges
7. `Footer()` - 17 edges
8. `next` - 16 edges
9. `Navbar()` - 16 edges
10. `getPortfolio()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AboutPage()` --calls--> `Badge()`  [EXTRACTED]
  src/app/about/page.tsx → src/components/ui/badge.tsx
- `AboutPage()` --calls--> `Card()`  [EXTRACTED]
  src/app/about/page.tsx → src/components/ui/card.tsx
- `AdminLeadsPage()` --calls--> `Button`  [EXTRACTED]
  src/app/admin/leads/page.tsx → src/components/ui/button.tsx
- `AdminDashboardPage()` --calls--> `getLeads()`  [EXTRACTED]
  src/app/admin/page.tsx → src/lib/data-service.ts
- `AdminDashboardPage()` --calls--> `getPortfolio()`  [EXTRACTED]
  src/app/admin/page.tsx → src/lib/data-service.ts

## Import Cycles
- None detected.

## Communities (12 total, 3 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.05
Nodes (40): eslintConfig, dependencies, clsx, lucide-react, next, react, react-dom, @supabase/ssr (+32 more)

### Community 1 - "getSiteSettings"
Cohesion: 0.16
Nodes (28): nextConfig, lucide-react, next, AboutPage(), categories, categoryLabels, DataState(), HomePage() (+20 more)

### Community 2 - "Badge"
Cohesion: 0.19
Nodes (24): react, AdminDashboardPage(), AdminServicesPage(), AdminSettingsPage(), SetupSupabasePage(), ContactPage(), Field(), Badge() (+16 more)

### Community 3 - "data-service.ts"
Cohesion: 0.18
Nodes (29): AdminLeadsPage(), AdminPortfolioPage(), INITIAL_LEADS, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS, INITIAL_TESTIMONIALS, PARTNER_SCHOOLS (+21 more)

### Community 4 - "UI/UX REQUIREMENTS & DESIGN SYSTEM SPECIFICATIONS"
Cohesion: 0.06
Nodes (28): 1. Diagram Relasi Entitas (Mermaid ERD), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2. Kamus Data (Data Dictionary), 3. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema — Satukelas Projects (+20 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.13
Nodes (15): 1. Executive Summary & Ringkasan Brand, 2.1. Tujuan Bisnis, 2.2. Key Performance Indicators (KPIs), 2. Tujuan Bisnis & Metrik Keberhasilan (Success Metrics), 3. Profil Pengguna & Persona (Target Audience), 4.1. Dalam Cakupan (In-Scope), 4.2. Di Luar Cakupan (Out-of-Scope), 4. Ruang Lingkup Produk (Product Scope) (+7 more)

### Community 7 - "admin/layout.tsx"
Cohesion: 0.53
Nodes (4): AdminLayout(), metadata, AdminHeader(), AdminSidebar()

### Community 8 - "app/layout.tsx"
Cohesion: 0.33
Nodes (3): geistMono, geistSans, metadata

## Knowledge Gaps
- **103 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+98 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 109 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `getSiteSettings` to `package.json`, `Badge`, `data-service.ts`, `admin/layout.tsx`, `app/layout.tsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Why does `react` connect `Badge` to `package.json`, `getSiteSettings`, `data-service.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `getSiteSettings` to `package.json`, `Badge`, `data-service.ts`, `admin/layout.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _103 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Should `UI/UX REQUIREMENTS & DESIGN SYSTEM SPECIFICATIONS` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._