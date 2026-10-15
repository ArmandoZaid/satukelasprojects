# UI/UX Requirements and Design System

## Satukelas Projects: Contra Wireframe Kit Inspired Public Website

## 1. Scope

This document defines the final visual and interaction requirements for the public Satukelas Projects website. The direction takes inspiration from the Contra Wireframe Kit through visible structure, editorial typography, modular grids, direct labels, outlined controls, and selective color blocks. It must not reproduce the kit screen for screen. Satukelas Projects must retain its own content, hierarchy, and identity.

The public scope includes:

- `/`
- `/services`
- `/services/[slug]`
- `/portfolio`
- `/portfolio/[slug]`
- `/about`
- `/contact`
- `/articles`
- `/articles/[slug]`
- `/yearbooks`
- `/yearbooks/[slug]`
- `/admin/login`
- `/admin/*` (Admin CMS Dashboard, Articles, Leads, Portfolio, Services, Settings, dan Setup Supabase)
- Shared public and admin header, navigation, and sidebar

The Admin CMS at `/admin/*` adheres to the unified Contra Wireframe and Neo-Brutalist design language with off-white `#F8F6EF` canvas, thick 2px black borders, crisp drop shadows, and contextual Open Peeps character guidance cards (detailed in docs/CHARACTER_GUIDELINES.md).

## 2. Design philosophy

### 2.1 Core idea

The site should feel like a working creative plan made presentable: clear frames, visible hierarchy, deliberate labels, and flexible content modules. The wireframe influence is a finished visual language, not an unfinished prototype.

Use these principles:

1. **Structure is visible.** Borders, columns, dividers, labels, and whitespace explain how content is organized.
2. **Content leads.** Layout follows real service, portfolio, and contact content. Do not add a section only because it is common on landing pages.
3. **One focal point per viewport.** A page may contain several strong elements, but only one should dominate each screenful.
4. **Black and white create order.** Color supports action, state, or category. It does not decorate every component.
5. **Variation stays controlled.** Section composition may shift between split layouts, lists, and editorial grids, while spacing and alignment remain consistent.
6. **The interface stays flat and direct.** Avoid hard offset shadows, faux stickers, rotated stamps, tape marquees, noisy textures, glows, glass effects, and decorative animation.
7. **Evidence replaces claims.** Show only verified services, projects, partners, customer quotes, numbers, and capabilities.

### 2.2 Experience dials

- **ENERGY 2:** confident headlines, clear blocks, and selective high-color moments without visual shouting.
- **RHYTHM 2:** a consistent grid with a few purposeful changes in composition between sections.
- **MOTION 1:** interaction feedback only. No scroll choreography, parallax, looping movement, or automatic marquee.

### 2.3 Decision reasons

- Black and white are the foundation because they make the wireframe structure readable and keep media and content in control.
- Pink is the primary accent because it creates a recognizable focal point for the most important action.
- Supporting colors encode meaning and category so the extended palette stays useful rather than chaotic.
- A modular grid supports changing CMS content without forcing every item into an identical card.
- Flat outlined components preserve the wireframe character without making every element appear elevated.
- Minimal motion keeps attention on project work and reduces distraction.
- Editorial Contra/Open Peeps character illustrations give selected hero and CTA modules a human anchor tied to school creative work (detailed in docs/CHARACTER_GUIDELINES.md), while real project photography remains the evidence in portfolio views.

## 3. Color system

### 3.1 Required palette

Use only the following brand colors. The invalid five-digit value supplied for ink is normalized to the valid six-digit value `#000000`.

| Token | Value | Role |
|---|---:|---|
| `color-primary` | `#FD5392` | Primary action, selected state, and the main focal accent |
| `color-surface` | `#FFFFFF` | Page background, cards, fields, and reversed text on approved dark surfaces |
| `color-ink` | `#000000` | Primary text, borders, icons, dividers, and dark sections |
| `color-coral` | `#F86F64` | Error, destructive warning, or urgent notice |
| `color-amber` | `#F6BF75` | Caution, scheduling note, or highlighted supporting information |
| `color-rose` | `#D77185` | Portfolio category code |
| `color-violet` | `#8766AC` | Service category code |
| `color-indigo` | `#4150B1` | Informational state, video, digital media, or AR category code |

Do not introduce additional brand hex values. Opacity may be used for disabled content or overlays only when text and control contrast remains compliant.

### 3.2 Foundation and color discipline

Black and white must occupy most of every page. They provide the canvas, typography, line work, and component boundaries. The primary pink identifies the most important action or selected state.

Supporting colors are semantic and categorical codes:

- Coral means an error, destructive consequence, or urgent issue.
- Amber means caution, timing, or supporting emphasis.
- Rose identifies portfolio-related grouping.
- Violet identifies service-related grouping.
- Indigo identifies informational, video, digital, or AR content.

Apply a support color only when its meaning matches this mapping. Keep the assignment stable across routes. Do not rotate colors among cards for variety. A section should normally use the black and white foundation, primary pink, and no more than one supporting color. A viewport should not present all supporting colors at equal strength.

Color must never be the only signal. Pair state and category colors with a text label, icon, pattern, or position.

### 3.3 Approved text pairings

- Use `#000000` text on `#FFFFFF`, `#FD5392`, `#F86F64`, `#F6BF75`, `#D77185`, and `#8766AC`.
- Use `#FFFFFF` text on `#000000` and `#4150B1`.
- Do not use white body text on primary pink, coral, amber, or rose.
- Do not use black body text on indigo.
- Test any opacity, image overlay, or composite treatment instead of assuming it passes.

## 4. Design tokens

### 4.1 Layout tokens

| Token | Requirement |
|---|---|
| `container-max` | `1200px` maximum content width |
| `page-gutter-mobile` | `20px` |
| `page-gutter-tablet` | `32px` |
| `page-gutter-desktop` | `48px` |
| `grid-mobile` | 4 fluid columns |
| `grid-tablet` | 6 fluid columns |
| `grid-desktop` | 12 fluid columns |
| `grid-gap-mobile` | `16px` |
| `grid-gap-desktop` | `24px` |
| `section-space-mobile` | `64px` |
| `section-space-desktop` | `96px` |

Breakpoints must follow content failure points rather than specific device models. The layout should typically move through single-column, intermediate, and full desktop states.

### 4.2 Spacing tokens

Use an 8px base rhythm:

- `space-1`: `4px`, limited to tight icon or label alignment
- `space-2`: `8px`
- `space-3`: `12px`
- `space-4`: `16px`
- `space-5`: `24px`
- `space-6`: `32px`
- `space-7`: `48px`
- `space-8`: `64px`
- `space-9`: `96px`

Use tighter spacing inside a component and larger spacing between content groups. Do not give every section the same top and bottom gap when the content relationship differs.

### 4.3 Shape, border, and elevation tokens

- Default border: `1px solid #000000`.
- Emphasis border: `2px solid #000000` for primary controls, selected items, and key frames.
- Default radius: `0px` to `4px`.
- Soft radius: `8px` for dialogs, large media frames, and selected high-level containers only.
- Pill radius is reserved for compact status or category tags whose shape improves scanning.
- Default elevation is flat with no shadow.
- Dialogs and temporary overlays may use one restrained black alpha shadow to establish layering.
- Never use hard offset shadows as a site-wide component treatment.

### 4.4 Interaction tokens

- Minimum pointer target: `44px` by `44px`.
- Transition duration: `120ms` to `180ms`.
- Transition properties: color, background color, border color, opacity, and a maximum `1px` positional response when useful.
- Focus indicator: at least `2px`, clearly separated from the component edge and visible against adjacent colors.
- Disabled opacity may not reduce essential text below WCAG AA contrast.

## 5. Typography

### 5.1 Typeface direction

Use a neutral grotesk or modern sans serif with clear lowercase forms and strong bold weights. The typeface should feel editorial and practical, not nostalgic, handwritten, or technical. Use the project font if it meets these requirements. The fallback stack must end with `Arial, Helvetica, sans-serif`.

Use one family across display and body roles. A second family is not required. Monospace may appear only for real technical identifiers, never as decorative branding.

### 5.2 Type scale

| Role | Size guidance | Weight | Line height |
|---|---|---:|---:|
| Display | `clamp(48px, 8vw, 104px)` | 700 to 800 | 0.92 to 1.0 |
| H1 | `clamp(40px, 6vw, 72px)` | 700 to 800 | 0.98 to 1.08 |
| H2 | `clamp(32px, 4vw, 52px)` | 700 | 1.05 to 1.15 |
| H3 | `24px` to `32px` | 600 to 700 | 1.15 to 1.25 |
| Body large | `18px` to `20px` | 400 to 500 | 1.5 |
| Body | `16px` | 400 to 500 | 1.5 to 1.65 |
| Small | `14px` | 500 | 1.4 |
| Label | `12px` to `14px` | 600 to 700 | 1.2 to 1.4 |

### 5.3 Typography rules

- Use sentence case for headings, controls, and navigation.
- Keep display lines short and let line breaks follow meaning.
- Use uppercase only for brief functional labels, never full paragraphs or every heading.
- Keep label tracking at or below `0.04em`.
- Limit body copy to about 60 to 75 characters per line.
- Do not use italics, rotation, or highlighted words as automatic decoration.
- Underlines identify links, not general emphasis.
- Maintain a logical heading order with one page-level `h1`.

## 6. Layout and composition

### 6.1 Global structure

- Use the modular grid for alignment, but allow content modules to span different column widths according to importance.
- Prefer open editorial layouts, bordered frames, horizontal rules, and clear section labels.
- Use asymmetry sparingly. It should clarify hierarchy, not make reading order ambiguous.
- Use full-width black or color bands only for a major transition or final call to action.
- Do not default every section to a centered heading followed by three equal cards.
- Avoid decorative background grids. The actual layout grid should be felt through alignment, not drawn behind the content.
- Media must use a defined aspect ratio and never stretch.

### 6.2 Shared header and navigation

- Use a white surface with black text and a clear lower divider.
- Keep the wordmark or approved logo on the left and existing public destinations on the right.
- Mark the current route with weight, underline, or primary color plus a non-color cue.
- Use primary pink for the single highest-priority header action only.
- Do not add navigation destinations until the route or anchored section exists.
- On narrow screens, replace the desktop link row with a labeled `Menu` control.
- The mobile menu must open on tap and keyboard activation, trap focus when modal, close with Escape, and return focus to its trigger.
- A sticky header may be used only if it remains compact and does not cover anchored content.

### 6.3 Shared footer

- Use a black surface with white text or a white surface with a black top divider.
- Include only real route links, verified contact channels, and approved social links.
- Group links according to available content rather than forcing a template column count.
- Keep the final hierarchy quieter than the main call to action.

## 7. Component requirements

### 7.1 Buttons and text links

**Primary button**

- Primary pink background, black text, and a `2px` black border.
- Use once per action group for the intended next step.
- Label the real action, such as `Tanya via WhatsApp`, `Lihat portofolio`, or `Kirim permintaan`.

**Secondary button**

- White background, black text, and a `1px` or `2px` black border.
- Use for alternate navigation or lower-priority actions.

**Dark button**

- Black background with white text.
- Use on light surfaces when primary pink is already serving another focal purpose.

**Text link**

- Black text with a persistent underline or a clear underline on hover and focus.
- Add an arrow only when it communicates direction or an external destination.

All button variants require hover, active, focus-visible, disabled, and loading states. Hover must not be the only feedback.

### 7.2 Cards and content modules

- Use cards only when content needs a grouped boundary or a repeated interactive target.
- Default cards use a white surface, black border, and no shadow.
- Vary span, media ratio, and internal arrangement according to content importance.
- Do not color every card. Use a support color for a meaningful category or state.
- The entire card may be clickable only when it has one destination and uses valid link semantics.
- Keep title, metadata, description, and action order consistent within the same collection.

### 7.3 Tags, labels, and category controls

- Tags must identify a real category, format, availability, or state.
- Use compact rectangular or lightly rounded shapes, not decorative sticker treatments.
- Selected filters require a text or icon cue in addition to color.
- Preserve the semantic color mapping from Section 3.
- Never use a badge to repeat the heading directly below it.

### 7.4 Forms

- Place a persistent text label above every field.
- White fields use black text, a black border, and a minimum control height of `44px`.
- Placeholder text provides an example or format hint, not the only label.
- Required fields must be indicated in text and explained once near the form heading.
- Focus must use a visible ring rather than removing the outline.
- Validation appears next to the affected field and in a form-level summary when several errors exist.
- Use coral for error emphasis with a text message and icon. Do not rely on a coral border alone.
- Preserve entered data after a failed submission.
- During submission, keep the button label understandable and prevent duplicate submissions.
- Success confirmation must state what happened and what the user can do next.

### 7.5 Media, gallery, and project imagery

- Use real project media or an explicitly labeled placeholder.
- Keep intrinsic aspect ratios and provide responsive image sizes.
- Every informative image requires useful alternative text. Decorative media uses empty alternative text.
- Video controls must be keyboard accessible and include captions when speech carries meaning.
- Do not autoplay audio or video.
- AR and video labels use indigo with white text or a black and white treatment.

### 7.6 Character person illustrations and editorial system

- Visual style strictly adheres 1:1 to the Contra Wireframe Kit visual system by Vijay Verma, built using the official Open Peeps modular vector library by Pablo Stanley (licensed under Creative Commons Zero / CC0).
- Detailed specifications, technical SVG scaling, modular atom hierarchies, and approved persona definitions are documented in `docs/CHARACTER_GUIDELINES.md`.
- Form language: Bold organic black ink contours (`#000000`), solid black masses for hair and garments, flat white skin/fill areas (`#FFFFFF`), and zero 3D shading, gradients, or volumetric shadows. Naive rigid geometric shapes, corporate SaaS vector tropes, and generative AI raster outputs are strictly prohibited.
- Approved pose sets:
  1. Six-gesture character sheet (Raise Hand, Thoughtful with 3 minimal ideation dots, Arms Crossed, Presenting, Wrist Device with attached orange smartwatch, and Open Gesture) with diverse hair, eyewear, facial hair, and balanced gender presentation.
  2. Field production team specialists (Photographer with studio camera, Layout Editor with printed yearbook proof, and Field Director).
- Presentation format: Clean, plain off-white background (`#F8F6EF`) by default to blend naturally with the site wireframe grid, eliminating distracting circular backdrops or stacked cards.
- Technical vector rules: Native SVG vector markup with proper viewBox expansion (e.g. `viewBox="-15 -10 300 344"`) to prevent clipping of fingers or extended arms. Subpath anomalies (such as unwanted narrative props) must be purged cleanly at the vector subpath level rather than covered with raster patches.
- Page placement boundaries:
  - Allowed pages: Homepage hero side panel and CTA, About Us team and collaboration values, Services introductory guide cards, and Contact form greeting.
  - Strict photo-led restriction: Portfolio index (`/portfolio`) and Portfolio detail (`/portfolio/[slug]`) must remain 100% led by real project photography and video. Cartoon illustrations must never replace physical yearbook photography, graduation coverage, or real AR demonstration scans.
- Limit character use to one focal placement per page region. Do not repeat figures as decorative wallpaper, float them over body copy, or animate them in a loop.
- Decorative character illustrations use `aria-hidden="true"`. Add an accessible title only when the illustration communicates information not already stated in adjacent text.
- On mobile, scale the entire SVG proportionally inside its container. Never crop the face, hands, or role-defining object, and never allow horizontal overflow.

### 7.7 Feedback and data states

Every data-backed collection or detail route must define:

- **Loading:** name what is loading; use a restrained progress indicator or skeleton matching the final structure.
- **Empty:** explain why no content appears and offer a relevant next action.
- **Error:** state what failed and provide retry or safe navigation.
- **Not found:** explain that the requested item is unavailable and link to the parent collection.
- **Success:** confirm the completed action and its next step.

Use `role="status"` for non-urgent updates and `role="alert"` for blocking errors. Do not use color as the only state signal.

### 7.8 Dialogs and overlays

- Use a dialog only when the task should interrupt the current page.
- Provide a visible title, close control, Escape behavior, focus trap, and focus return.
- Keep the surface white with a black border. Use a restrained black overlay.
- Do not place core route content inside a dialog.

## 8. Interaction and motion

The required motion setting is **MOTION 1**.

- Limit animation to hover, active, focus, menu opening, dialog opening, filter changes, and short state transitions.
- Keep transitions between `120ms` and `180ms` with standard ease-out timing.
- Do not animate every item on page load.
- Do not use looping pulses, floating objects, ticker marquees, parallax, cursor followers, or scroll-triggered reveal sequences.
- Respect `prefers-reduced-motion`. Remove nonessential transforms and use immediate state changes when reduction is requested.
- Loading indicators may rotate only while a real request is pending and must stop when the request resolves.

## 9. Accessibility requirements

Target WCAG 2.2 AA for all public routes.

- Normal text requires at least `4.5:1` contrast. Large text and essential component boundaries require at least `3:1` where the criterion applies.
- All functionality must work with keyboard alone in a logical DOM and tab order.
- Every interactive element must have a visible focus indicator.
- Provide a skip link to the main content.
- Use semantic landmarks for header, navigation, main content, complementary content, and footer.
- Keep one `h1` per page and do not skip heading levels for visual sizing.
- Provide accessible names for icon-only controls. Mark decorative icons as hidden from assistive technology.
- Announce loading, errors, filter result changes, and submission results where appropriate.
- Make target areas at least `44px` by `44px` with space between adjacent controls.
- Do not block browser zoom. Content must reflow at 200 percent text zoom without clipping or horizontal page scroll.
- Ensure focused form fields remain visible above the mobile keyboard.
- Captions, transcripts, and pause controls are required when the media format needs them.

## 10. Responsive behavior

### 10.1 Mobile

- Use one primary content column with the 4-column grid for alignment.
- Stack split sections in reading order, with text before supporting media unless the task requires otherwise.
- Use the mobile type and spacing register rather than shrinking the desktop canvas.
- Make buttons full width only when it improves completion or keeps a related action group clear.
- Convert complex metadata rows into labeled stacks.
- Keep filters in wrapping rows or an accessible disclosure. Do not allow the page itself to scroll horizontally.
- Place wide galleries or tables in deliberate local scroll regions only when reflow is not possible.
- Reserve space for fixed navigation and device safe areas if fixed navigation is used.

### 10.2 Tablet and small laptop

- Use a real intermediate state, usually two content columns or a 6-column grid.
- Do not stretch a phone stack across the full width.
- Do not force the complete desktop navigation or 12-column composition before it fits.

### 10.3 Desktop

- Use the 12-column grid and a `1200px` maximum content width.
- Preserve readable line length even when surrounding space is available.
- Use wider spans for primary content and narrower spans for supporting metadata or calls to action.

### 10.4 Verification widths

Test continuously through the supported range, including at least `320px`, `375px`, `768px`, `1024px`, `1280px`, and `1440px`. These are verification points, not device-specific breakpoint requirements.

## 11. Route-specific public requirements

### 11.1 Home (`/`)

Purpose: introduce the studio, explain the main offering, show representative work, and guide a visitor toward a relevant service or consultation.

Required structure:

1. A focused hero with one `h1`, concise supporting copy, one primary consultation action, and one secondary portfolio action.
2. A service overview that uses real service records and varied modules based on content weight.
3. An AR or digital-media feature only when the capability is active and supported by real content.
4. A selected portfolio preview with working category controls when multiple categories are available.
5. A final consultation block with an explicit WhatsApp or contact route.

Do not include a moving promotional tape, decorative capability stamps, fabricated guarantees, unsupported camera or production specifications, fake statistics, unverified school logos, or testimonials without approved source content.

### 11.2 Services index (`/services`)

Purpose: help visitors compare available services and choose the most relevant next step.

- Open with a clear service proposition and brief selection guidance.
- Present every active service from the data source with title, description, relevant media, and working detail action.
- Use violet only as the stable service-category code, not as a random card background.
- Let featured or complex services receive more space when their content justifies it.
- Provide loading, empty, and error states for the service collection.
- Include a custom-project consultation path for needs that do not match an existing service.

### 11.3 Service detail (`/services/[slug]`)

Purpose: explain one service well enough for a school representative to judge fit and begin a conversation.

- Provide a back link or breadcrumb to `/services`.
- Show the real service title, tagline, description, media, package contents, and available metadata.
- Show price, duration, deliverables, or availability only when supplied by the data source.
- Separate package contents from the consultation action through spacing and a clear divider.
- Keep one primary inquiry action tied to the current service.
- Provide loading, error, and not-found states with retry or parent-route navigation.

### 11.4 Portfolio index (`/portfolio`)

Purpose: let visitors inspect relevant work by category and search intent.

- Introduce the archive and explain how to browse it.
- Provide category filters only for categories present in the data.
- If search is available, use a visible label and return an announced result count only when that count is computed from real data.
- Use rose as the portfolio-category code. Use indigo for video, digital, or AR format labels.
- Project modules must show real media, title, school or client name only when approved, category, and a working detail link.
- Provide loading, empty-filter, empty-collection, and error states.
- Preserve filter and search state while the visitor browses back from a detail page where practical.

### 11.5 Portfolio detail (`/portfolio/[slug]`)

Purpose: present one project as evidence of the studio's work without inventing outcomes.

- Provide a back link or breadcrumb to `/portfolio`.
- Show verified project title, category, description, media, and available metadata.
- Use a clear gallery sequence with accessible image names and controls.
- Display video or AR actions only when a working URL or configured capability exists.
- Do not infer performance results, audience numbers, client satisfaction, or project impact.
- Keep the consultation action secondary to the project content until the closing section.
- Provide loading, error, and not-found states.

### 11.6 About (`/about`)

Purpose: explain who Satukelas Projects is, how the studio approaches school projects, and why its process is relevant.

- Use an editorial introduction with one strong headline and readable body copy.
- Present the studio profile, vision, mission, process, or team information only when approved content exists.
- Do not create team portraits, biographies, founding dates, awards, or credentials without a source.
- Use line work and whitespace to structure long-form content rather than filling the page with cards.
- End with a direct consultation action and a working fallback when contact settings fail to load.

### 11.7 Contact (`/contact`)

Purpose: collect enough context for a useful project conversation and offer a direct contact alternative.

- Show only contact channels loaded from approved settings or clearly configured fallbacks.
- Ask only for information needed to respond, such as name, school, contact number, service interest, schedule, and project summary.
- Use visible labels, required-field guidance, field-level validation, a submission state, error recovery, and success confirmation.
- Preserve form values after validation or network failure.
- Provide a working WhatsApp alternative with an understandable prefilled message.
- Add privacy or consent copy when personal information is stored or processed.
- Keep the form usable when the mobile keyboard is open.

### 11.8 Articles index and detail (`/articles`, `/articles/[slug]`)

Purpose: publish production notes and practical guidance while keeping draft material private.

- The index displays published records only and provides an honest empty state when none exist.
- Article detail uses the saved title, excerpt, cover, body, publication date, and per-record SEO fields.
- Draft records never appear in public queries and must output `noindex` in admin preview.
- Body paragraphs preserve readable line length and do not fabricate expertise, outcomes, or statistics.

### 11.9 Private school-scoped yearbook catalog, member login, and reader (`/yearbooks`, `/yearbooks/login`, `/yearbooks/[slug]`)

Purpose: provide secure, private digital yearbook reading exclusively to registered school members, strictly isolated by school affiliation and explicit per-member yearbook assignments.

- **Authentication Requirement:** Anonymous visitors attempting to access `/yearbooks` or `/yearbooks/[slug]` are immediately redirected to `/yearbooks/login` with a sanitized redirect query parameter (`next`).
- **Member Login Interface (`/yearbooks/login`):**
  - Uses the Contra Wireframe design language (black borders, white/cream foundation, primary pink `#FD5392`, bold typography, accessible labels).
  - Clear messaging informing users that yearbook access is restricted to registered students and school members.
  - Email and password fields with persistent labels, clear validation errors, loading state during submission, and visible keyboard focus states (minimum 44px touch targets).
  - Provides a helpful demo credentials card during local/testing mode so reviewers can test multi-school isolation without guessing passwords.
  - Authenticated members visiting `/yearbooks/login` are redirected to `/yearbooks`.
- **School-Scoped Catalog (`/yearbooks`):**
  - Displays authenticated member information: student name, assigned school badge, and a prominent "Keluar / Logout" action.
  - Queries and renders **only** the digital yearbooks that are explicitly assigned to the logged-in member via `member_yearbook_assignments` (filtered by `school_id` AND assignment).
  - Yearbooks from other schools, unassigned yearbooks within the same school, and unpublished yearbooks are completely omitted from the DOM, payload, and query responses.
- **Cross-School and Unassigned Denial & Anti-Enumeration (`/yearbooks/[slug]`):**
  - When a logged-in member requests a yearbook slug that is not in their assignment list (even if it belongs to the same school), the server unconditionally renders a standard `notFound()` 404 page.
  - The response must be identical to an invalid/non-existent slug to ensure no timing or state leak reveals whether the requested yearbook exists.
- **Reader Experience:**
  - Reader sequence is strictly cover-to-cover. Desktop supports two-page spread; mobile adapts to single-page with zero horizontal overflow.
  - Deterministic controls: previous/next buttons, `ArrowLeft`/`ArrowRight`, `Home`/`End`, page selector dropdown, and `aria-live` page announcements.
  - Respects `prefers-reduced-motion` with instant page transitions.
  - Preserves the abstraction boundary: `YearbookReader -> FlipbookAdapter -> @gullabs/react-flipbook`.
- **Session Termination:**
  - Dedicated member logout action destroys the `satukelas_member_session` cookie and redirects the user to `/yearbooks/login`.

### 11.9a Admin member management and yearbook assignment (`/admin/members`)

Purpose: allow the admin to create, view, update, and delete member accounts and explicitly assign which digital yearbooks each member can access.

- **Navigation:** A new `Anggota` link in `AdminSidebar.tsx` navigates to `/admin/members`, positioned after the existing menu items (or in a logical grouping with yearbook management).
- **Member list table:**
  - Columns: Nama Lengkap, Email, Sekolah, Peran, Status (Aktif/Nonaktif), Jumlah Buku, Tanggal Dibuat.
  - Searchable by name or email; filterable by school and active status.
  - Each row has Edit and Hapus action buttons with `44px` minimum touch targets.
  - Neo-brutalist styling: `border-2 border-black`, solid shadow `shadow-[4px_4px_0px_0px_#000]`, `rounded-[3px]`, `#F8F6EF` surface.
- **Create/Edit member modal form:**
  - Fields: Nama Lengkap (required), Email (required, unique), Password (required on create, optional on edit), Sekolah (dropdown from schools list, required), Peran (dropdown: `student`, `committee`, `school_admin`), Status Aktif (toggle).
  - **Assignment buku tahunan section:** A checkbox list or multi-select of available yearbooks filtered by the selected school. Admin selects one or more yearbooks to assign to the member. Changing the school selection refreshes the available yearbooks list.
  - Validation: email format, password minimum length 6 characters, at least one yearbook assigned (warning but not blocking).
  - Submit triggers server action or API call; success shows `AdminFeedback` toast; error shows accessible error message.
- **Delete member confirmation:**
  - Destructive action requires confirmation dialog (Neo-brutalist modal with coral `#F86F64` accent).
  - Confirmation text states that deleting the member will revoke all yearbook access and cannot be undone.
  - On confirmation: member record and all junction assignments are deleted atomically; active sessions invalidated.
- **Empty state:** When no members exist, display a centered message with a CTA button to create the first member.
- **Accessibility:** All form inputs have persistent visible labels, error messages use `role="alert"`, focus is trapped in modals, and interactive elements have `44px` minimum targets.

### 11.9b Admin digital yearbook management (`/admin/yearbooks`)

Purpose: allow the admin to create, edit, manage cover-to-cover pages, configure visual theme tokens, publish/unpublish, and delete digital yearbooks.

- **Navigation:** A dedicated `Buku Digital` menu item in `AdminSidebar.tsx` navigating to `/admin/yearbooks` with a book/magazine icon.
- **Yearbook list table:**
  - Columns: Cover / Judul, Sekolah, Angkatan/Tahun, Jumlah Halaman, Status (Terbit / Draft), Aksi (Edit, Halaman, Hapus).
  - Searchable by title, school, or cohort; filterable by publication status and school.
  - Neo-brutalist styling: `border-2 border-black`, solid shadow `shadow-[4px_4px_0px_0px_#000]`, `rounded-[3px]`, `#F8F6EF` surface.
- **Create/Edit yearbook modal form:**
  - Fields: Judul Buku (required), Slug (auto-generated or custom), Sekolah Mitra (dropdown from schools, required), Angkatan (e.g. "Angkatan 2026", required), Tahun (number, required), Edisi/Subjudul, Deskripsi Singkat.
  - Theme colors: Accent color picker (default `#FD5392`), Secondary color picker (default `#4150B1`), Paper color (default `#FFF9F1`), Ink color (default `#111111`).
  - Tags: comma-separated or pill tags (e.g. `ar-ready`, `interactive`).
  - Publication Status: Toggle Terbit / Draft.
  - Instant access revocation notice: changing to draft immediately revokes member access.
- **Pages editor / viewer:**
  - Interface to review and manage cover, inner spreads, and back cover.
  - Each page has: sequential page number, Kind (`front-cover`, `inside-cover`, `title`, `contents`, `class`, `gallery`, `message`, `credits`, `back-cover`), Layout (`cover`, `statement`, `contents`, `portrait-grid`, `photo-grid`, `quote`, `credits`), kicker, title, body, quote, list items, accent, and private photos with required alt and optional caption.
  - Add, duplicate, move up/down, and delete inner pages; front/back covers remain at the boundaries. Publishing requires both covers and at least two pages; drafts may be empty. Show unsaved-change and saving/error feedback; editor remains open when persistence fails.
  - Save a draft before upload. JPEG/PNG/WebP only, maximum 3 MiB; display validation/upload progress and preview. Private image URLs are rendered directly without the shared Next.js image optimizer, public URLs, or signed Storage URLs. Removing a slot does not delete the underlying private file.
  - Member assignment choices use actual fetched books only. No demo fallback or automatic selection on create/school change; show draft badges, empty state and explicit load error. A load error disables saving instead of silently clearing existing assignments.
- **Delete yearbook confirmation:**
  - Destructive modal with coral `#F86F64` accent.
  - Warns that deleting the yearbook permanently revokes all member assignments associated with it.
- **Accessibility:** Minimum `44px` touch targets, visible focus states, form labels, `role="alert"` for validation feedback, keyboard accessible modals.

### 11.10 Admin login and SEO editor

- `/admin/login` is the only public admin route and uses email and password fields with persistent labels, visible errors, pending feedback, and safe redirects restricted to `/admin`.
- Every other `/admin/*` route requires a validated Supabase or signed local server session.
- Logout invalidates the active session and returns to `/admin/login`.
- SEO editors contain title, description, comma-separated keywords, canonical URL, social image, and noindex controls.
- Empty SEO fields inherit content values. Global values inherit site settings, while record values inherit their article, portfolio, or service data.
- Metadata is rendered server-side from Supabase when connected or from the local JSON server store in local mode. Browser localStorage remains a compatibility fallback, not the metadata source.

### 11.11 Admin operation feedback

- Successful and failed create, update, status-change, settings-save, and delete operations use a shared toast stack in the protected admin layout.
- Persistent screen-reader regions use `role="status"` with polite announcements for success and information, plus `role="alert"` with assertive announcements for errors.
- Each toast includes a visible status icon, descriptive text, and a keyboard-operable close button with a minimum `44px` touch target.
- Toasts dismiss automatically after 4.5 seconds, remain manually dismissible, and keep at most the three newest notifications on screen.
- Destructive actions retain a confirmation step before mutation. The toast reports only the final result after persistence succeeds or fails.
- The stack remains inside the narrow viewport with no page-level horizontal overflow. Admin header actions reflow into a two-column mobile layout with `44px` targets.

### 11.12 Admin media upload controls

- Every image field across the admin interface (articles cover, portfolio cover and gallery, service icons, SEO images, and homepage media) provides an upload file button alongside the direct URL input.
- File uploads enforce a strict client and server ceiling of 3 MB (3 * 1024 * 1024 bytes) per file.
- Allowed image types: JPEG, PNG, WebP, GIF, and SVG. Any attempt to upload larger files or non-image types triggers immediate accessible validation feedback before transmission.
- Media controls display an instant image preview with image dimensions, file size indicator, clear action, and fallback when an image URL fails to load.
- Files upload to Supabase Storage bucket `satukelas-media` when cloud storage is active, with seamless local file system fallback under `public/uploads/` during offline development.

### 11.13 Dynamic homepage CMS controls

- The admin interface includes a dedicated Homepage management section (`/admin/homepage`).
- All homepage copy (hero headline, highlight, subtitle, badges, quotes, crew roles, AR spotlight copy, marquee items, and consultation topics) can be updated dynamically.
- Section visibility toggles allow administrators to enable or disable optional sections (such as AR spotlight or marquee ticker) without editing code.
- Homepage imagery (hero book visual, AR scan visual, and social preview assets) supports the universal 3 MB media uploader.
- The public homepage loads content from the database or local server store dynamically with resilient static fallbacks so the page never renders blank if records are empty.


## 12. Content integrity and performance

- Use real CMS data or explicitly labeled placeholders.
- Do not fabricate testimonials, student or teacher identities, school logos, partner logos, project outcomes, ratings, awards, guarantees, production specifications, or customer counts.
- Do not create a testimonial or trust-logo section until verified assets and permission are available.
- Do not claim fixed load times, perfect performance scores, guaranteed conversion, or universal device behavior.
- Performance statements must come from a documented measurement method, environment, date, and result.
- Optimize responsive images, font loading, and noncritical media, then verify with real tests rather than promising an unsupported threshold.
- Keep unavailable content absent instead of filling space with plausible copy.

## 13. Acceptance checklist

A public-route implementation is ready for review only when all items below pass:

- [ ] The palette uses the exact values defined in Section 3.
- [ ] Black and white remain the foundation, with support colors used only for their assigned meaning.
- [ ] ENERGY 2, RHYTHM 2, and MOTION 1 are visible in the implementation.
- [ ] Typography, spacing, grid, borders, and component states follow the tokens.
- [ ] Every public route in Section 11 has its required content hierarchy and states.
- [ ] Every link and control has a real destination or behavior.
- [ ] Loading, empty, error, not-found, and success states appear where applicable.
- [ ] Keyboard navigation, focus, landmarks, labels, alternative text, announcements, and contrast meet WCAG 2.2 AA requirements.
- [ ] The layout reflows without page-level horizontal overflow from `320px` through desktop widths and at 200 percent text zoom.
- [ ] Motion stops or simplifies under `prefers-reduced-motion`.
- [ ] No fabricated statistics, testimonials, identities, logos, claims, or performance guarantees appear.
- [ ] No Admin CMS visual work has been added to this phase.
