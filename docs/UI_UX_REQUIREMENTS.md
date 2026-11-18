# UI/UX Requirements and Design System

## Satukelas Projects: Contra Wireframe Kit Inspired Public Website

## Optional R2 upload behavior

No visual redesign or new credential form. Existing upload controls, previews, reader URLs, PDF metadata, and success/error states remain. Public image/AR upload success can report `storage: r2`; provider errors or application-capacity rejection must show an error, never false success or disk fallback. Existing file type/size hints remain upper bounds; server-only R2 overrides may lower them. Private reader access remains per-request session/assignment-bound and no-store. Operators set byte limits in the server environment, not a CMS bucket-settings UI; see [R2_INTEGRATION.md](../R2_INTEGRATION.md).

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
- `/yearbooks/login`
- `/ar-demo` (WebAR, detail visual di [AR_DEMO_SPECIFICATION.md](AR_DEMO_SPECIFICATION.md))
- `/admin/login`
- `/admin/*` (Dashboard, AR, Articles, Branding, Concepts, Homepage, Leads, Members, Partners, Portfolio, Services, Settings, Setup Supabase, Testimonials, dan Yearbooks)
- Shared public and admin header, navigation, and sidebar

The Admin CMS at `/admin/*` adheres to the Contra Wireframe and Neo-Brutalist design language. The school, member, and digital-yearbook admin screens use white `#FFFFFF` surfaces, black `#000000` text and 2px borders, primary pink `#FD5392`, and hard black offset shadows. These admin requirements take precedence over the flat public-component defaults below. Contextual Open Peeps guidance remains optional as detailed in docs/CHARACTER_GUIDELINES.md.

## CMS Mitra & Katalog Konsep
- Menu sidebar terpisah `/admin/partners` dan `/admin/concepts`; Homepage menyediakan tautan ke keduanya, bukan salinan editor yang bisa stale.
- Pertahankan font existing, putih `#FFFFFF`, hitam `#000000`, pink aksi utama `#FD5392`, cream `#F8F6EF`, orange status `#F6BF75`; border 2px, hard shadow 4px sesuai admin Neo-Brutalist.
- Struktur: judul + tombol tambah, pencarian/filter, daftar item dengan aksi edit/hapus, form berlabel, dan konfirmasi penghapusan. Fokus keyboard terlihat; tombol minimal 44px, layout satu kolom di mobile dan tanpa overflow.
- State: loading, empty + ajakan tambah, kegagalan + coba lagi, saving disabled, sukses setelah respons persistence. Kesalahan tidak menghapus input atau item sebelumnya.
- Publik membaca katalog konsep tersimpan, bukan konstanta. Mendukung daftar kosong, kategori kosong, galeri, palet warna, video opsional, wardrobe, lokasi dan WhatsApp sesuai konsep terpilih.
- Data dummy harus ditandai di nama/badge/keterangan/caption. Aset ilustrasi mockup tidak dianggap bukti proyek nyata; tidak menambahkan logo sekolah nyata sebagai endorsement.

## 2. Design philosophy

### 2.1 Core idea

The site should feel like a working creative plan made presentable: clear frames, visible hierarchy, deliberate labels, and flexible content modules. The wireframe influence is a finished visual language, not an unfinished prototype.

Use these principles:

1. **Structure is visible.** Borders, columns, dividers, labels, and whitespace explain how content is organized.
2. **Content leads.** Layout follows real service, portfolio, and contact content. Do not add a section only because it is common on landing pages.
3. **One focal point per viewport.** A page may contain several strong elements, but only one should dominate each screenful.
4. **Black and white create order.** Color supports action, state, or category. It does not decorate every component.
5. **Variation stays controlled.** Section composition may shift between split layouts, lists, and editorial grids, while spacing and alignment remain consistent.
6. **The public interface stays flat and direct.** Avoid hard offset shadows, faux stickers, rotated stamps, tape marquees, noisy textures, glows, glass effects, and decorative animation. The scoped Neo-Brutalist admin exceptions in 11.9a–11.9c retain hard black shadows.
7. **Evidence replaces claims.** Show only verified services, projects, partners, customer quotes, numbers, and capabilities.

### 2.2 Experience dials

- **ENERGY 2:** confident headlines, clear blocks, and selective high-color moments without visual shouting.
- **RHYTHM 2:** a consistent grid with a few purposeful changes in composition between sections.
- **MOTION 1:** interaction feedback remains the default. The single exception is the homepage information marquee: one slow, linear, auto-moving strip for approved service information, with pause on hover/focus and a static `prefers-reduced-motion` fallback.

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
- Never use hard offset shadows as a site-wide component treatment. The school/member/yearbook admin screens in 11.9a–11.9c explicitly use `2px solid #000000` borders and hard `4px 4px 0 #000000` shadows on white surfaces; this does not change the public-route defaults.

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

- Limit animation to hover, active, focus, menu opening, dialog opening, filter changes, short state transitions, and the approved homepage information marquee.
- Keep interaction transitions between `120ms` and `180ms` with standard ease-out timing.
- Do not animate every item on page load.
- The homepage information marquee may loop linearly for `28s` using compositor-friendly `translate3d`, two identical visual groups, and gradient edge masks. Pause it on hover and `focus-within`; mark the duplicated group `aria-hidden="true"` so assistive technology reads the information once.
- Do not use other looping pulses, floating objects, promotional ticker marquees, parallax, cursor followers, or scroll-triggered reveal sequences.
- Respect `prefers-reduced-motion`. The homepage marquee must stop, clear its transform, and remove `will-change`; other nonessential transforms use immediate state changes.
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

Do not include decorative promotional tape, decorative capability stamps, fabricated guarantees, unsupported camera or production specifications, fake statistics, unverified school logos, or testimonials without approved source content. The only moving strip permitted is the approved yellow information marquee directly below the hero; it contains factual service information, loops seamlessly for `28s`, pauses on hover/focus, and becomes static under reduced-motion preference.

### 11.2 Services index (`/services`)

Purpose: help visitors compare available services and choose the most relevant next step.

- Open with a clear service proposition and brief selection guidance.
- Present every active service from the data source with title, description, relevant media, and working detail action.
- Use violet only as the stable service-category code, not as a random card background.
- Let featured or complex services receive more space when their content justifies it.
- Render the service collection on the server; the initial HTML contains every service title and detail link. Provide an empty state when no services exist.
- Include a custom-project consultation path for needs that do not match an existing service.

### 11.3 Service detail (`/services/[slug]`)

Purpose: explain one service well enough for a school representative to judge fit and begin a conversation.

- Provide a back link or breadcrumb to `/services`.
- Show the real service title, tagline, description, media, package contents, and available metadata.
- Show price, duration, deliverables, or availability only when supplied by the data source.
- Separate package contents from the consultation action through spacing and a clear divider.
- Keep one primary inquiry action tied to the current service.
- Render on the server with the real service title as H1. Unknown slugs return the 404 page; no client-side loading state.

### 11.4 Portfolio index (`/portfolio`)

Purpose: let visitors inspect relevant work by category and search intent.

- Introduce the archive and explain how to browse it.
- Provide category filters only for categories present in the data.
- If search is available, use a visible label and return an announced result count only when that count is computed from real data.
- Use rose as the portfolio-category code. Use indigo for video, digital, or AR format labels.
- Project modules must show real media, title, school or client name only when approved, category, and a working detail link.
- Render the full archive on the server (every project link present in the initial HTML); filters and search run on the client. Provide empty-filter and empty-collection states.
- Preserve filter and search state while the visitor browses back from a detail page where practical.

### 11.5 Portfolio detail (`/portfolio/[slug]`)

Purpose: present one project as evidence of the studio's work without inventing outcomes.

- Provide a back link or breadcrumb to `/portfolio`.
- Show verified project title, category, description, media, and available metadata.
- Use a clear gallery sequence with accessible image names and controls.
- Display embedded video playback when `video_url` exists, supporting YouTube (standard, short URL, embed, shorts) and Vimeo with responsive 16:9 aspect ratio and accessible frame titles.
- Provide a clean media view toggle between "Foto Galeri" and "Video Showreel" when a video URL is configured, maintaining Neo-brutalist framing (`border-2 border-black rounded-[4px] shadow-[4px_4px_0px_#000]`).
- Display verified school committee feedback (`client_feedback`) when provided, styled as an editorial testimonial card with quotation markup, school context attribution, and Neo-brutalist border/shadow accent (`bg-[#F8F6EF]`, `border-2 border-black`, `shadow-[3px_3px_0px_#000]`). If `client_feedback` is absent or empty, the section remains gracefully hidden without placeholder clutter.
- Display video or AR actions only when a working URL or configured capability exists.
- Do not infer performance results, audience numbers, client satisfaction, or project impact.
- Keep the consultation action secondary to the project content until the closing section.
- Render on the server with the real project title as H1. Unknown slugs return the 404 page; no client-side loading state.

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
  - Clear messaging informing users that yearbook access is restricted to registered students and school members. No public school/member self-registration link or form; accounts are managed by the admin.
  - Email and password fields with persistent labels, clear validation errors, loading state during submission, and visible keyboard focus states (minimum 44px touch targets).
  - Provides a helpful demo credentials card during local/testing mode so reviewers can test multi-school isolation without guessing passwords.
  - Authenticated members visiting `/yearbooks/login` are redirected to `/yearbooks`.
- **School-Scoped Catalog (`/yearbooks`):**
  - Displays authenticated member information: student name, assigned school badge, and a prominent "Keluar / Logout" action.
  - Requires an active member and renders **only** published digital yearbooks explicitly assigned via `member_yearbook_assignments` (matching `school_id` AND assignment). Uploading a PDF never adds a book to a member's assignment list.
  - Yearbooks from other schools, unassigned yearbooks within the same school, and unpublished yearbooks are completely omitted from the DOM, payload, and query responses.
- **Cross-School and Unassigned Denial & Anti-Enumeration (`/yearbooks/[slug]`):**
  - When a logged-in member requests a yearbook slug that is not in their assignment list (even if it belongs to the same school), the server unconditionally renders a standard `notFound()` 404 page.
  - The response must be identical to an invalid/non-existent slug to ensure no timing or state leak reveals whether the requested yearbook exists.
- **Reader Experience:**
  - PDF-only uploads are read cover-to-cover in their original page order. Desktop supports two-page spread with first/last pages shown singly; mobile adapts to single-page with zero horizontal overflow.
  - Preserves the abstraction boundary `YearbookReader -> FlipbookAdapter`; the adapter renders PDF pages with PDF.js canvas and a self-hosted worker, loading/rendering pages lazily rather than mounting all pages at once. Legacy `pages[]` books retain their existing reader fallback.
  - Deterministic controls: previous/next buttons, `ArrowLeft`/`ArrowRight`, `Home`/`End`, page selector dropdown using the actual PDF page count, and `aria-live` page announcements. Fullscreen and zoom remain available as specified in 11.18.
  - Show accessible document/page loading and load-error feedback; failed loads must not silently display demo content. Canvas pages need accessible page labels and controls; do not claim that canvas alone exposes PDF text to assistive technology.
  - Fetch only the protected same-origin PDF proxy, never an external/public/signed PDF URL or a third-party viewer. Each request rechecks admin authorization or active member + same school + explicit assignment + publication; failures use uniform 404 and responses use `private, no-store` and `Vary: Cookie`.
  - Respects `prefers-reduced-motion` with instant page transitions.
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
  - **Dynamic school selector:** School options are populated dynamically from `/api/admin/schools`. Shows explicit loading state (`role="status"`, "Memuat data sekolah..."), empty state ("Belum ada sekolah terdaftar. Tambahkan sekolah terlebih dahulu."), and accessible error state with retry. If school list fails to load, submission is blocked to prevent orphan/invalid member records. When editing an existing member, their current school selection is strictly preserved.
  - **Assignment buku tahunan section:** A checkbox list or multi-select of actual fetched yearbooks filtered by the selected school. Admin explicitly selects books; newly uploaded PDFs are never automatically assigned. New members and school changes start with no selection. Show draft badges, empty state, and explicit load errors; a load error disables saving instead of silently clearing existing assignments. No demo fallback.
  - Validation: email format, password minimum length 6 characters, at least one yearbook assigned (warning but not blocking).
  - Submit triggers server action or API call; success shows `AdminFeedback` toast; error shows accessible error message.
- **Delete member confirmation:**
  - Destructive action requires confirmation dialog (Neo-brutalist modal with coral `#F86F64` accent).
  - Confirmation text states that deleting the member will revoke all yearbook access and cannot be undone.
  - On confirmation: member record and all junction assignments are deleted atomically; active sessions invalidated.
- **Empty state:** When no members exist, display a centered message with a CTA button to create the first member.
- **Accessibility:** All form inputs have persistent visible labels, error messages use `role="alert"`, focus is trapped in modals, and interactive elements have `44px` minimum targets.

### 11.9b Admin digital yearbook management (`/admin/yearbooks`)

Purpose: let the admin choose a school, manage schools inline, upload one PDF, preview or replace it, toggle publication, and delete the book. The admin does not compose pages or enter book metadata.

- **Navigation:** A dedicated `Buku Digital` menu item in `AdminSidebar.tsx` navigating to `/admin/yearbooks` with a book/magazine icon.
- **School Context Selector & Inline Management:**
  - At the top of `/admin/yearbooks`, the admin selects the active school context from a dynamic catalog loaded from `/api/admin/schools`.
  - Next to the selector, dedicated actions allow the admin to add (`Tambah Sekolah`), edit (`Edit Sekolah`), or delete (`Hapus Sekolah`) the selected school inline via `SchoolDialog`.
  - Selecting a school renders a canonical summary card (Nama, Kota, Tahun Berdiri, Alamat).
  - If school data is loading or fails to load, explicit loading/error states with retry are shown; if no schools exist, an empty-state card prompts creating a school before PDF uploads can proceed.
- **PDF-only upload form:**
  - Exactly two inputs: `Sekolah Mitra` (bound to the active school context) and `File PDF` (required single file, `.pdf` / `application/pdf`). Submit action: `Unggah PDF`.
  - No title, slug, cohort, year, edition, description, tags, theme color, cover image, image URL, or page editor fields. Do not ask the admin to save a draft before upload or split a PDF into images.
  - Explain limits before selection: maximum 50 MiB and 1,000 pages. Client checks help users, but server signature checks and `pdf-lib` parsing are authoritative; encrypted, corrupt, non-PDF, empty, oversized, and over-page-limit files fail with accessible feedback.
  - Submit multipart `{schoolId, file, yearbookId?}` to admin-only `POST /api/admin/yearbooks/pdf`. While pending, show uploading/validation state and prevent duplicate submissions; retain the form and show an inline error on failure.
  - Title is derived from the filename; year uses a valid 2000–2100 year in the filename or the current year. Page count is parsed from the PDF; school identity is canonical. Display these as read-only list information, not extra form inputs.
  - On success, refresh the list and confirm: `PDF berhasil diunggah. Buku terbit; atur akses anggota di menu Anggota.` A newly uploaded book is published but has no automatic member assignments; provide a link to `/admin/members`.
- **Yearbook list:**
  - Show the automatic title/original PDF filename, school, year, actual page count, publication status, and actions `Pratinjau`, `Ganti PDF`, `Terbitkan` / `Jadikan Draft`, and `Hapus`. Search by title or school; filter by school and publication status.
  - Neo-brutalist styling: `border-2 border-black`, solid shadow `shadow-[4px_4px_0px_0px_#000]`, `rounded-[3px]`, `#F8F6EF` surface. Keep empty, loading, and failure states explicit.
  - Existing `pages[]` books remain readable for compatibility, but no legacy metadata/pages/image editor is exposed.
- **Replace PDF:**
  - Start from an existing row; keep its school fixed and request only the replacement PDF. Send its `yearbookId` and matching `schoolId` through the same upload endpoint.
  - Explain that replacement preserves book ID, slug, member assignments, and current publication status; automatic metadata and the PDF descriptor/page count update from the replacement. It does not grant new access.
  - Use the same validation and pending/error states as creation; a failed replacement must not appear as a successful update.
- **Preview and publication:**
  - Admin preview uses the protected same-origin PDF proxy `GET /api/yearbooks/[id]/pdf/[filename]`, including for drafts; do not expose public or signed Storage URLs or use a third-party PDF viewer.
  - Publication is toggled from the list, not entered during upload. State clearly that draft status revokes member access on the next request; publishing alone does not assign the book to anyone.
- **Delete yearbook confirmation:**
  - Destructive modal with coral `#F86F64` accent.
  - Warns that deleting the yearbook permanently revokes all member assignments associated with it.
- **Accessibility:** Minimum `44px` touch targets, visible focus states, persistent labels, `role="alert"` for validation feedback, keyboard-accessible dialogs and status announcements.

### 11.9c Dynamic school management modal and lifecycle (`SchoolDialog`)

Purpose: provide full CRUD control over school partner entities directly within the yearbook admin and member management workflows.

- **Dialog Modal UI (`SchoolDialog.tsx`):**
  - Follows Neo-Brutalist design: `border-2 border-black`, hard offset shadow `shadow-[5px_5px_0px_#000]`, `rounded-[3px]`, crisp `#FFFFFF` card surface, high-contrast `#000000` text, and `#FD5392` primary button accent.
  - Header displays contextual action: `Tambah Sekolah Mitra Baru` (mode `create`) or `Edit Data Sekolah Mitra` (mode `edit`).
- **Form Fields & Validation:**
  - `Nama Sekolah`: Required text input, 2–100 characters. Persistent visible label. Placeholder example: `SMA Negeri 1 Surabaya`.
  - `Kota`: Required text input, 2–100 characters, defaulting to `Surabaya`.
  - `Tahun Berdiri`: Optional numeric input, valid integer between 1800–2100. Supports clearing back to empty/null.
  - `Alamat Sekolah`: Optional textarea, up to 500 characters. Supports clearing back to empty/null.
  - `Slug`: Generated deterministically from school name (`school-<slug>`) via pure utility `slugifySchoolName` from `@/lib/schools-shared`. Uniqueness enforced on creation and update; conflicts return HTTP 409 Conflict.
- **Delete School Confirmation & Relational Safety:**
  - Destructive modal with coral `#F86F64` accent requiring explicit confirmation.
  - **Relational Integrity Check:** Deletion is strictly blocked (HTTP 409 Conflict) if the school currently has active digital yearbooks or registered member accounts.
  - Dialog copy explicitly warns: `Sekolah hanya dapat dihapus jika tidak memiliki buku tahunan digital aktif dan tidak memiliki anggota terdaftar.`
  - If rejected by server, an accessible error alert displays the rejection reason without corrupting UI state.
- **Storage, Seed, and Fail-Closed Semantics:**
  - Local dev fallback (`.satukelas-data/schools.json`) initializes from `DEFAULT_SCHOOLS` only on empty first run; deleted default schools are tracked and never resurrected.
  - Cloud fail-closed: Under active Supabase connection, database errors return HTTP 500 rather than falling back to local defaults, preventing silent state desynchronization.
- **Accessibility & Focus Management:**
  - Implements `role="dialog"`, `aria-modal="true"`, focus trap within modal container, and initial focus on first interactive input.
  - Accessible close button with `aria-label="Tutup dialog sekolah"`.
  - Pressing `Escape` closes the dialog unless a mutation is currently in-flight (`aria-busy="true"`).
  - Minimum `44px` interactive touch targets with tactile active press offsets (`active:translate-x-0.5 active:translate-y-0.5`).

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

### 11.14 Multi-image portfolio gallery uploader (`/admin/portfolio`)

- The portfolio editor provides a dedicated gallery manager for `gallery_images[]`.
- Each gallery item displays a thumbnail preview, index number, reordering buttons (move up/down), and an explicit delete action.
- Images can be added via the universal 3 MB file uploader (`/api/admin/upload`) or via direct external image URL input.
- Empty states prompt administrators to add supporting documentation photos (e.g. photobook layout spreads, behind-the-scenes shoots, merchandise closeups).
- Validation ensures valid URL strings and filters out empty inputs prior to persistence.
- Provides a dedicated multiline input for `client_feedback` (Ulasan / Testimoni Panitia Sekolah) enabling administrators to record genuine committee impressions alongside project photos and specifications.

### 11.15 Dynamic service packages & feature list editor (`/admin/services`)

- Full CRUD lifecycle for service offerings: create new service package, edit existing packages, and delete service package with explicit confirmation dialog.
- The service package editor features a dynamic array editor for `features[]`:
  - "+ Tambah Fasilitas" appends a new editable line item.
  - Per-item delete action removes unwanted line items.
  - Numbered indicators maintain visual sequence.
- Full configuration of package attributes: promotional badge (`badge`), short tagline, full description, representative image with 3 MB uploader, and individual SEO metadata. Public presentation omits fixed price figures, prioritizing bespoke consultation tailored to each school's unique cohort size and specifications.

### 11.16 Centralized site settings & content decoupling (`/admin/settings`)

- Site Settings manages global application parameters: studio contact points (WhatsApp number), official social links (Instagram, TikTok, Threads), operational workshop address, and site-wide SEO metadata defaults.
- Homepage Hero copy and banner imagery are strictly decoupled and managed via `/admin/homepage` as the single source of truth.
- Settings UI avoids duplicate ghost inputs (`hero_headline`, `hero_subheadline`) by providing a prominent Neo-brutalist navigation card directing administrators to `/admin/homepage` for hero storytelling controls, preventing conflicting edits.

### 11.17 Scale & interactive creative concept showcase (`/` Homepage section)

- An informative and interactive showcase section on the homepage illustrating Satukelas Projects' operational scale and creative range:
  - **Operational Metrics Counters (Neo-Brutalist cards):**
    - Jumlah Sekolah: 65+ Sekolah Terlayani (SMA, SMK, SMP terkemuka).
    - Jangkauan Kota: 14+ Kota di Jawa Timur & Indonesia (Surabaya, Malang, Sidoarjo, Gresik, Mojokerto, dsb.).
    - Total Yearbook: 140+ Edisi Buku Tahunan Cetak & Flipbook Digital AR.
    - Sesi Konsep: 350+ Sesi Konsep & Visual Kreatif.
  - **Introduction layout (between metrics and concept explorer):**
    - Preserve the title “Jangkauan Nyata, Kreasi Tanpa Batas.” and existing operational/creative copy.
    - Use an asymmetric two-column composition from `md`: white headline field on the left, pink `#FD5392` description/illustration field on the right, divided by a 2px black rule.
    - Stack headline then description on small screens; the approved `presenting` Open Peeps character remains visible at all widths.
    - Display the operational/creative descriptor below the heading, separated by a black rule instead of an eyebrow badge.
    - Provide “Jelajahi konsep angkatan” as a keyboard-accessible anchor to `#home-concept-explorer`, with a minimum 48px target and sticky-header scroll offset.
    - Keep metric interactions, concept filters, gallery, and WhatsApp behavior unchanged.
  - **Interactive Concept Moodboard Explorer (Foto & Video Konsep):**
    - Filterable theme tabs driven by canonical and dynamic categories (`Editorial Studio`, `Cinematic Outdoor`, `Retro & Vintage`, `Creative Pop`).
    - Standardized catalog of 22 curated photoshoot concepts (Canva Slide 3 angkatan themes), each featuring:
      - Left column / Details pane: Concept title, category badge, tagline, narrative philosophy, interactive color palette swatches (with HEX code label and click-to-copy tooltip), wardrobe guidance tags, location/props recommendation, and direct WhatsApp consultation inquiry button pre-filled with concept details.
      - Right column / Media pane: High-resolution curated photoshoot photo gallery with interactive thumbnail selector, image preview modal, and optional video trailer/concept player.
  - Styled with high-contrast Neo-Brutalist aesthetic (`border-2 border-black`, `shadow-[4px_4px_0px_0px_#000]`, accent colors `#FFBD12`, `#FD5392`, `#00C6AE`, `#8766AC`, `#F8F6EF`) and Open Peeps character integration (`CharacterPerson`).

### 11.18a Curated partner list (`/`, `/about`, `/admin/homepage`)

- Use one shared section and one authoritative curated list for both public pages: `homepage_content.content.partners` (row `default`); local development stores it in `.satukelas-data/homepage.json`.
- Homepage placement: after portfolio and before testimonials. About placement: after the crew introduction and before project consultation.
- Separate partners from internal Branding logos and schools/member/yearbook records. Never derive public endorsements from demo or operational data.
- Display confirmed names, optional short descriptions, optional uncropped logos (`object-contain`), and optional HTTP(S) website links. External links use `noopener noreferrer`; names remain visible when logos fail.
- Use the existing white/black foundation, pink `#FD5392` title panel, 2px black dividers, sharp corners, and 4px hard card shadows. Grid: one column on mobile, two from `sm`, four from `lg`. Long names wrap; keyboard focus is visible.
- Public GET `/api/partners` returns only the five partner fields, with `no-store`; loading, empty, and retryable error are explicit. Empty copy: “Daftar mitra belum dipublikasikan.” No fabricated logos or partner names.
- Admin Homepage provides add/edit/remove/reorder; name is required, description/logo/website optional. Save through the authenticated homepage content API only after confirmation; failed saves do not overwrite browser cache.
- Validate duplicate IDs, maximum 100 rows, bounded text, and safe URLs before any write. Homepage saves preserve the independently managed portfolio category catalog and unknown existing content keys.
- No SQL table or RLS change is required: this is an additive JSON property. Missing properties in existing content normalize to an empty list. Do not change hosting environment or copy test records to Supabase for local verification.

### 11.18 Enhanced flipbook reader controls (`/yearbooks/[slug]`)

- Reader controls bar provides intuitive viewing ergonomics for mobile and desktop screens.
- Native Fullscreen Mode:
  - Toggle button triggers the HTML5 Fullscreen API (`requestFullscreen` / `exitFullscreen`).
  - Adapts icon between Maximize and Minimize with proper ARIA accessibility labels (`aria-label`).
- Zoom & Detail Loupe:
  - Zoom toggles (100%, 125%, 150%) allow students to zoom into photo details and small typography within page spreads.
  - Maintains touch/mouse panning or centered scroll container without breaking page flip transitions.



### 11.19 Dynamic concept categories (`/admin/concepts`)

- **Kelola kategori** expands an inline management section; retain the existing black/white, 2px borders, hard shadows, primary pink design. Two-column form/list on desktop stacks on mobile without horizontal overflow.
- Form has labeled ID, name and optional description fields with limits 80/80/500. ID is readonly in edit mode. List shows ID, concept count, default badge, description, Edit and Hapus.
- Disable deletion of defaults and categories in use; show a visible reason. Unused custom deletion requires explicit confirmation and offers cancellation. Never delete related concepts automatically.
- Save/delete provide busy, success, and error announcements. Retain input on failure, disable duplicate submissions, and leave the list unchanged until the server confirms success. A failed initial load provides retry and blocks dependent actions.
- Admin dropdown/filter and public category tabs use the authoritative category catalog, including custom names. Rename updates visible concept labels. Deleting the currently filtered unused category resets the admin filter to Semua Tema.
- Keep all controls keyboard-accessible with visible focus, descriptive accessible names and at least 44px control height in the category manager. The management form is separate from the concept modal.

## 11.20. Public content API consumption

- Layanan, konsep, dan testimoni dapat dibaca tanpa login di `/api/services`, `/api/concepts`, `/api/testimonials`; spesifikasi [PUBLIC_CONTENT_API.md](PUBLIC_CONTENT_API.md). Perubahan API ini tidak meredesain halaman atau mengganti data loader existing.
- Konsumen baru membedakan loading, sukses berisi data, sukses kosong, dan error `503` dengan retry. Jangan mengganti error cloud dengan demo.
- Filter konsep memakai `?include=categories` dan label CMS, termasuk kategori kustom. Harga tidak diekspos; CTA layanan tetap konsultasi.
- Testimoni dummy localhost bukan ulasan terverifikasi atau dasar klaim publik baru. Tangani field opsional/`null` tanpa broken image/label kosong. Request memakai `cache: no-store`, respons `Cache-Control: no-store`.

## 11.21. WebAR Interactive Demo (`/ar-demo`)

- **Tujuan Antarmuka:** Menyediakan halaman pengalaman langsung fitur WebAR tanpa instalasi aplikasi native untuk panitia buku tahunan sekolah dan calon klien.
- **Arsitektur Dual-Mode:**
  - **Live Camera Scanner Mode:** Viewfinder interaktif beralaskan canvas Three.js dan tracking MindAR, dilengkapi reticle sudut pemindaian neo-brutalist, indikator status target (Mencari Target vs Target Terlacak), toggle kamera belakang/depan, dan tombol dialog pratinjau kartu target.
  - **3D Interactive Simulator Mode:** Fallback interaktif Three.js bagi pengguna desktop atau tanpa kamera fisik, menghadirkan model 3D buku tahunan dengan interaksi orbit mouse/touch, simulasi tombol trigger pemindaian, dan animasi pemutaran video overlay kenangan di atas halaman buku.
- **Modal Pratinjau Kartu Target (`TargetPreviewModal`):** Dialog modal yang menyajikan kartu foto marker `/ar/card.png` dengan instruksi pemindaian di layar kedua atau cetak fisik, tombol unduh berkas gambar, dan tombol buka tab baru.
- **Desain & Interaksi Contra Satukelas:**
  - Tepi dan batas komponen wajib menggunakan border hitam tegas 2px (`border-2 border-black`).
  - Efek bayangan neo-brutalist keras tanpa blur (`shadow-[4px_4px_0px_0px_#000000]` atau `shadow-[3px_3px_0px_0px_#000000]`).
  - Kode warna aksen: Pink `#FD5392` untuk scanner kamera dan CTA, Indigo `#4150B1` untuk simulator 3D dan badge teknologi WebAR, Kuning `#F6BF75` untuk kartu instruksi tahapan.
- **Kebijakan Audio & Media iOS Safari:**
  - Video dimulai dalam status `muted` dengan `playsinline` agar mematuhi kebijakan autoplay WebKit.
  - Tombol overlay interaktif "Tap to Unmute" muncul otomatis saat marker terdeteksi untuk mengizinkan pengguna menyalakan suara video secara eksplisit.
- **Pembersihan Siklus Hidup (Lifecycle Cleanup):**
  - Menghentikan track kamera WebRTC (`stream.getTracks().forEach(t => t.stop())`) saat unmount atau berpindah tab mode.
  - Melepaskan objek Three.js (mesh, geometry, material, texture) serta canvas WebGL saat navigasi keluar guna mencegah memory leak.
- **Isolasi Viewport & Scoped Styling Scanner (`ArScannerView.module.css`):**
  - Menonaktifkan overlay global MindAR (`uiLoading: 'no'`, `uiScanning: 'no'`, `uiError: 'no'`) untuk mencegah injeksi elemen absolut ke `document.body`.
  - Mengisolasi stacking context video feed dan WebGL canvas dengan `z-index: 0` dan `max-width: none` agar tidak terpotong oleh layout Tailwind global.
  - Menggunakan CSS Container Queries (`@container`) pada `.scanArea` sehingga retikel animasi berpusat presisi dan responsif di seluruh breakpoint tanpa menimpa bilah status atas maupun tombol navigasi bawah.
- **Aksesibilitas (WCAG 2.2 AA):** Seluruh tombol kontrol memiliki label teks atau `aria-label` yang deskriptif, rasio kontras teks memenuhi standar, dan status pemindaian diumumkan secara jelas.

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
- [ ] The scoped Admin CMS screens (Buku Digital PDF at 11.9b, Kelola Anggota at 11.9a, and Kelola Sekolah at 11.9c) conform to the Neo-Brutalist specification with 2px solid black borders, hard offset shadows, white surfaces, #FD5392 accents, dynamic school catalogs, and WCAG 2.2 AA accessibility.
