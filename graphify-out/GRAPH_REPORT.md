# Graph Report - satukelasprojects  (2026-10-03)

## Corpus Check
- 42 files · ~23,423 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .ico 1, .css 1)

## Summary
- 270 nodes · 647 edges · 12 communities (8 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8528665f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- getSiteSettings
- admin/page.tsx
- data-service.ts
- PRODUCT REQUIREMENTS DOCUMENT (PRD)
- compilerOptions
- UI/UX Requirements and Design System
- admin/layout.tsx
- app/layout.tsx
- AGENTS.md
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `getSiteSettings()` - 24 edges
2. `react` - 23 edges
3. `lucide-react` - 18 edges
4. `Footer()` - 18 edges
5. `isSupabaseConfigured()` - 18 edges
6. `Navbar()` - 17 edges
7. `next` - 16 edges
8. `Button` - 16 edges
9. `getPortfolio()` - 16 edges
10. `cn()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AdminLeadsPage()` --calls--> `Button`  [EXTRACTED]
  src/app/admin/leads/page.tsx → src/components/ui/button.tsx
- `AdminDashboardPage()` --calls--> `getLeads()`  [EXTRACTED]
  src/app/admin/page.tsx → src/lib/data-service.ts
- `AdminDashboardPage()` --calls--> `getPortfolio()`  [EXTRACTED]
  src/app/admin/page.tsx → src/lib/data-service.ts
- `AdminDashboardPage()` --calls--> `getServices()`  [EXTRACTED]
  src/app/admin/page.tsx → src/lib/data-service.ts
- `AdminDashboardPage()` --calls--> `getSiteSettings()`  [EXTRACTED]
  src/app/admin/page.tsx → src/lib/data-service.ts

## Import Cycles
- None detected.

## Communities (12 total, 4 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.05
Nodes (40): eslintConfig, dependencies, clsx, lucide-react, next, react, react-dom, @supabase/ssr (+32 more)

### Community 1 - "getSiteSettings"
Cohesion: 0.16
Nodes (31): nextConfig, lucide-react, next, AboutPage(), ContactPage(), Field(), categories, categoryLabels (+23 more)

### Community 2 - "admin/page.tsx"
Cohesion: 0.19
Nodes (23): react, AdminDashboardPage(), AdminServicesPage(), AdminSettingsPage(), SetupSupabasePage(), Badge(), BadgeProps, Button (+15 more)

### Community 3 - "data-service.ts"
Cohesion: 0.18
Nodes (28): AdminLeadsPage(), AdminPortfolioPage(), INITIAL_LEADS, INITIAL_PORTFOLIO, INITIAL_SERVICES, INITIAL_SETTINGS, INITIAL_TESTIMONIALS, PARTNER_SCHOOLS (+20 more)

### Community 4 - "PRODUCT REQUIREMENTS DOCUMENT (PRD)"
Cohesion: 0.06
Nodes (29): 1. Diagram Relasi Entitas (Mermaid ERD), 2.1. Tabel `services` (Katalog Layanan Kreatif), 2.2. Tabel `portfolio` (Galeri Portofolio Sekolah), 2.3. Tabel `leads` (Kotak Masuk Konsultasi Klien), 2.4. Tabel `settings` (Konfigurasi Global Website), 2. Kamus Data (Data Dictionary), 3. Matriks Keamanan Baris (Row Level Security - RLS), Database Schema: Satukelas Projects (+21 more)

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "UI/UX Requirements and Design System"
Cohesion: 0.04
Nodes (49): 10.1 Mobile, 10.2 Tablet and small laptop, 10.3 Desktop, 10.4 Verification widths, 10. Responsive behavior, 11.1 Home (`/`), 11.2 Services index (`/services`), 11.3 Service detail (`/services/[slug]`) (+41 more)

### Community 7 - "admin/layout.tsx"
Cohesion: 0.53
Nodes (4): AdminLayout(), metadata, AdminHeader(), AdminSidebar()

## Knowledge Gaps
- **131 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+126 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 137 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `UI/UX Requirements and Design System` connect `UI/UX Requirements and Design System` to `PRODUCT REQUIREMENTS DOCUMENT (PRD)`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Why does `react` connect `admin/page.tsx` to `package.json`, `getSiteSettings`, `data-service.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Why does `next` connect `getSiteSettings` to `package.json`, `app/layout.tsx`, `admin/page.tsx`, `admin/layout.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _131 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Should `PRODUCT REQUIREMENTS DOCUMENT (PRD)` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._