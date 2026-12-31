# Cooper Mapes Site — Visual Standards

A reference for Claude Code (and any developer) to maintain visual consistency across the codebase.

---

## 1. Typography

Two typefaces only. No substitutions. (Changed 2026-11-14 from Anton + Inter.)

### Alfa Slab One — Display
- **Source:** `next/font/google` in `app/layout.tsx` → CSS variable `--font-display`
- **Role:** Carousel titles, nav mobile overlay, "Sent!" confirmation, project h2s. **Page h1s are logo images, not text** (see §9).
- **Weights:** 400 (single weight — the only weight available)
- **Case:** ALWAYS uppercase (`text-transform: uppercase`)
- **Tracking:** `letter-spacing: 0`. Anton's negative tracking makes Alfa's glyphs collide — never use negative tracking here.
- **Line height:** Compressed — `.84` to `1.02` depending on size
- **License note:** SIL OFL with Reserved Font Name "Alfa Slab" — a modified copy of the font must be renamed.

### Piazzolla — Everything Else
- **Source:** `next/font/google` in `app/layout.tsx` → CSS variable `--font-body`. Variable font: do **not** pass a `weight` list (it triggers a Google Fonts "exactly one entry" error).
- **Role:** Body copy, nav links, labels/eyebrows, form fields, buttons, captions, badges, footer
- **Weights:** 400 (regular), 500 (medium), 600 (semibold)
- **Case:** Sentence case for body; UPPERCASE for small UI labels
- **Tracking:** Normal for body; **`letter-spacing: 0.05em`** on every uppercase Piazzolla label, site-wide (Cooper, 2026-12-19). It is in em so it scales with the size: 1px at 20px, 0.9px at 18, 0.8px at 16. One exception: the Payhip purchase button on phones uses 0 so "PURCHASE SCORE & PARTS - $30" fits on one line at 375px (`WorkDetail.tsx`). Alfa Slab One stays at 0.

### Body Size Scale (four sizes only)
Min 14, max 24, even numbers only, max four sizes. Currently:

| Tier | Size | Used for |
|---|---|---|
| Subheader | `22px` | Page intros (Projects, Contact) |
| Default | `20px` | Main paragraphs (About timeline; its Full Bio is 18, phones 18/16), nav links, Home roles line (eyebrow) |
| Secondary | `18px` | Project descriptions, form labels and inputs, not-found body, Home CTA |
| Tertiary | `16px` | Buttons, tag pills, captions, meta, audio player, footer |

Don't introduce sizes outside this scale. Fluid `clamp()` is only for display text and the Home eyebrow.

### Mobile Size Scale (three sizes: 16 / 18 / 20)
Decided 2026-11-16. On mobile (`isMobile`, ≤768px) body text uses only 16 / 18 / 20 — the 22px tier does not exist on mobile. Desktop is unchanged. Set via `isMobile ? … : …` inline, never by deleting the desktop value.

| Tier | Size | Used for (mobile) |
|---|---|---|
| Primary | `20px` | About intro, Projects intro and Contact intro (were 22 — drop to 20), Contact sub-copy |
| Secondary | `18px` | Project descriptions, form labels/inputs, **all primary buttons** (Home CTA, Projects "Try The Tool", Contact "Send Message"), not-found body |
| Tertiary | `16px` | Tag pills, captions, carousel meta, audio player, About Full Bio and timeline months, "(required)", error text, Home eyebrow (fixed 16 on mobile, not fluid) |

**Commission plaque (work pages): `18px`, mobile `14px`**, weight 500, white on `#111111`, attached to the bottom of the cover with no line between them (Cooper, 2026-12-30). Two lines on desktop; more on phones, where the cover is ~220px wide.

**Mobile Projects tag pills: `14px`**, so three fit on one line (Cooper, 2026-12-29).

**Mobile footer exception: `14px`** for the copyright/tagline and the email (still within the 14px minimum). Desktop footer stays 16px.

Display text (Alfa Slab One) keeps its fluid sizes on mobile and is outside the scale. The hidden skip-link is 14px.

### Typographic Roles in Practice

| Element | Font | Size | Weight | Color |
|---|---|---|---|---|
| Page h1 (Projects, Portfolio, About, Contact) | Logo image | em-sized off the h1 font-size, `clamp(44px, 6.5vw, 80px)` | — | — |
| Hero h1 (Home wordmark) | Logo image | `clamp(43.2px, 8.64vw, 115.2px)` | — | — |
| Carousel titles | Alfa Slab One | `clamp(22px, 2.8vw, 32px)` | 400 | `#111111` |
| Eyebrow / section label | Piazzolla | `20px` (mobile `16px`) | 500 | `#111111` (Home roles line; was blue until 2026-12-19) |
| Body copy | Piazzolla | `20px` (About timeline), `18px` (descriptions, About Full Bio) | 400 | `#3A3A3A` (reading grey, see §2 Text) |
| Nav links | Piazzolla | `20px`, `44px` gap | 500 | `#111111` |
| Buttons | Piazzolla | `16px` (Home CTA `18px`) | 600 | `#FFFFFF` |
| Form labels (Contact) | Piazzolla | `18px` | 600 | `#111111` |
| Form inputs | Piazzolla | `18px` | 400 | `#111111` |
| Meta / captions | Piazzolla | `16px` | 500 | `#5A5A5A` (`#9A9A9A` is only 2.83:1 on white — fails AA, don't use for text) |
| Carousel meta labels / values | Piazzolla | `16px` | 500 | `#5A5A5A` / `#111111` |
| Audio player title / name / time | Piazzolla | `16px` | 600 / 500 / 500 | `#111111` / `#5A5A5A` / `#5A5A5A` |

---

## 2. Color Palette

**All greys are neutral (R = G = B).** Decided 2026-12-19 (unslop audit): the old warm-tinted border/divider greys were each replaced with the neutral grey of the same luminance, so contrast is unchanged. Don't add tinted greys back.

### Core
| Token | Hex | Usage |
|---|---|---|
| Primary text | `#111111` | Default body text, headings |
| Background white | `#FFFFFF` | Main page background, card surfaces |
| Background gray | `#EAEAEA` | Alternating section backgrounds, page canvas |
| Background dark | `#020202` | Not currently used as a full-section background (Portfolio is now white, Home's dark before/after panel was removed) — kept as a token for any future dark section |
| Subtle surface | `#FAFAFA` | Table rows, info cards |
| Sidebar surface | `#F6F6F6` | Wizard sidebar, form sidebars |

### Accent
| Token | Hex | Usage |
|---|---|---|
| Accent blue | `#1254D9` | CTAs, bullet squares, progress indicators, links on hover |
| Accent blue hover | `#0E45B5` | Button hover state |
| Accent blue (dark bg) | `#5B7BD6` | Labels and accents on `#020202` backgrounds |

### Text / Muted
**Two text greys only** (Cooper, 2026-12-19). Ask: is it a paragraph people read, or a short supporting line? `#4A4A4A` and `#6A6A6A` were folded in and must not come back.

| Hex | Role | Usage |
|---|---|---|
| `#111111` | Primary | Headings, labels, buttons, form text |
| `#3A3A3A` | Reading | Paragraphs people read: About bio, work-page description and program notes, Projects descriptions, Portfolio work description, 404 message, tag pills |
| `#5A5A5A` | Supporting | Short secondary lines: page intros, captions, meta, audio player name/time, Achievements list, Home availability line, footer text and links, "(required)" |

Not for text (they fail AA on white):

| Hex | Usage |
|---|---|
| `#9A9A9A` | `\|` separators (e.g. perusal header) |
| `#B5B5B5` | Footer `\|` separators; display numerals on gray background |
| `#D4D4D4` | Display numerals on white background |

### Borders / Dividers
| Hex | Context |
|---|---|
| `#E1E1E1` | Main section dividers on white |
| `#DBDBDB` | Card and service block borders |
| `#ECECEC` | Subtle inner row borders, table rows |
| `#CECECE` | Form input borders (default) |
| `#242424` | Dividers on dark (`#020202`) background |
| `#2E2E2E` | Button borders on dark background |

---

## 3. Spacing Scale

**Base unit: 16px. All values snap to this rhythm.**

| Step | Value | Multiplier |
|---|---|---|
| xs | `4px` | × 0.25 |
| sm | `8px` | × 0.5 |
| md- | `12px` | × 0.75 |
| md | `16px` | × 1 |
| lg- | `24px` | × 1.5 |
| lg | `32px` | × 2 |
| xl | `48px` | × 3 |
| 2xl | `64px` | × 4 |
| 3xl | `96px` | × 6 |
| 4xl | `128px` | × 8 |
| 5xl | `192px` | × 12 |
| 6xl | `256px` | × 16 |
| 7xl | `384px` | × 24 |
| 8xl | `512px` | × 32 |

### Usage Guidelines

**Controls**
- Badges: `4px` top/bottom / `12px` left/right
- Carousel nav buttons: `8px` / `16px`
- Nav + service links: `12px` / `24px`
- Form fields: `12px` top/bottom / `16px` left/right
- Primary buttons: `12px` top/bottom / `24px` left/right

**Page Gutters**
- Horizontal: `clamp(24px, 5vw, 64px)` (fluid, never hardcoded)
- Nav height: `96px` fixed

**Section Blocks**
- Vertical section padding: `clamp(48px, 6vw, 96px)` typical; up to `clamp(64px, 7vw, 96px)` for hero-weight sections
- Max content width: `1180px` (standard), `1320px` (portfolio), `560px` (contact form — single centered form, not the wide multi-column layout used elsewhere)
- Hero top padding max: `384px`

---

## 4. Layout & Grid

- **Single-column max-width container** centered with `margin: 0 auto` and horizontal `clamp()` gutters.
- **Two-column flex rows** with `flex-wrap: wrap` and `gap: clamp(40px, 5vw, 72px)` for service and about layouts. Each column uses `flex: 1 1 340px` / `flex: 1 1 380px` so they collapse naturally on mobile.
- **Nav is fixed**, `z-index: 60`, `height: 96px`. All page content has `padding-top: 96px`.
- **Sections alternate** between `#FFFFFF` and `#EAEAEA` backgrounds. Dark sections (`#020202`) are used sparingly for strong contrast moments.
- **No border-radius** on layout elements, service cards, buttons, or badges — sharp rectangular corners throughout. Exceptions: radio inputs (`border-radius: 9999px`, see `globals.css`) and the Portfolio carousel's pagination dots (small circular indicators, not a card/button/badge).

---

## 5. Component Patterns

### Buttons (Primary)
```css
background: #1254D9;
color: #FFFFFF;
border: 1.5px solid #1254D9;
min-height: 52px;             /* Home hero and work-page buttons (2026-12-19); 4px grid */
box-sizing: border-box;
padding: 0 24px;
font-size: 18px;             /* site buttons are 18, mobile too; exception: Home hero and Projects buttons on phones are 16px text, 44px tall (Cooper, 2026-12-29) */
font-weight: 600;
letter-spacing: 0.05em;
text-transform: uppercase;
border-radius: 0; /* sharp corners */
cursor: pointer;
transition: background-color .2s ease, border-color .2s ease, color .2s ease;

/* Hover */
background: #0E45B5;
border-color: #0E45B5;
```

### Eyebrow / Section Labels
```css
font-family: var(--font-body), Georgia, serif;
font-size: 16px;
font-weight: 500;
letter-spacing: 1.4px; /* or 1.6px */
text-transform: uppercase;
color: #1254D9;
```

### Bullet Points (service lists)
A 7×7px square, no border-radius, color `#1254D9`, `margin-top: 8px`, paired with 18px / line-height 1.6 body text.

### Form Inputs
```css
padding: 12px 14px;
border: 1px solid #DBDBDB;
font-size: 18px;
color: #111111;
background: #FFFFFF;
outline: none;
/* Focus (via global :focus-visible, not a custom input rule) */
outline: 2px solid #1254D9;
```
No border-radius. Placeholder color: `#A5A5A5`.

### Pill Badge (exception to no-radius rule)
```css
background: #1254D9;
color: #FFFFFF;
font-size: 16px;
font-weight: 500;
letter-spacing: 1px;
text-transform: uppercase;
padding: 4px 12px;
border-radius: 999px;
```

---

## 6. Motion & Transitions

- **Standard UI transitions:** `0.2s ease` — buttons, nav links, opacity changes
- **Nav background scroll transition:** `0.35s ease`
- **Carousel / entrance animations:** `0.55s cubic-bezier(.22, .61, .36, 1)` — card transforms, title reveals
- **Staggered subtitle reveal:** `opacity 0.4s ease 0.18s, transform 0.4s ease 0.18s`
- **Image/overlay crossfades:** `0.35s ease`

### Page reveals — one shared `<FadeUp>` (`app/components/FadeUp.tsx`)

Every reveal on the site (Home hero stagger, page-title logos, scroll reveals, the Portfolio player)
uses this one component: **24px rise + opacity, 600ms ease.** Do not hand-roll another fade — there
used to be five copies that drifted apart (0.5s vs 0.6s, different observer thresholds). Changes to the
feel of the fade are made in that one file.

- Triggers when the element scrolls into view (IntersectionObserver, threshold 0.1, bottom margin -80px),
  then waits `delay` ms. Hero items are already in view so they start immediately; stagger via `delay`.
- `onMount` starts the fade on page load instead of on scroll (still honors `delay` and the image wait).
  Use it only for content that must arrive with the page but sits too low to pass the threshold. Current
  use: the About page, one single fade on load (Cooper, 2026-12-28), and the Projects page, where the header and
  every row fade on load (Cooper, 2026-12-29). Neither has scroll reveals.
- **Waits for the images inside it to be loaded and decoded** before fading (capped at 1.2s). This is what
  stops hand-made PNG logos and photos popping in half-way through a fade. Image loading runs alongside
  `delay`, so the fade starts at max(delay, image-ready). Put `data-fade-skip` on an `<img>` that should
  not hold the fade (the off-screen carousel covers do this).
- Reduced motion: no transition, no transform (`[data-fade]` rule in `globals.css`); content just appears.
- Not part of this system on purpose: the carousel's caption swap (0.3s, 6px, re-fires on every slide
  change), the waveform's 0.4s "audio ready" brighten, and the mobile menu view-transition (140/220ms).
- **Images inside a fade must be `next/image` with a correct `sizes`.** Raw `<img>` ships the full file
  (the old About portrait was 443KB, the carousel covers 1.3MB). Without `sizes`, Next requests the 3840w
  variant for a 349px slot.
- **Nav and Footer hide until the viewport is measured** (`useIsMobileReady` → `visibility: hidden` while
  `!ready`). The server always renders desktop markup; without this, phones paint the desktop nav/footer
  for ~0.4s (measured on a 6x CPU slowdown) before hydration swaps it. Don't add un-faded chrome that
  branches on `isMobile` without the same guard.

---

## 7. Base Resets

Always include at the top of any stylesheet:
```css
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: var(--font-body), Georgia, serif;
  color: #111111;
  background: #FFFFFF;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
input, select, textarea, button { font-family: inherit; }
::placeholder { color: #A5A5A5; }
```

---

## 8. Dark Section Overrides

Not currently applied anywhere in the live site (Portfolio and Home's dark panel were both converted to light backgrounds). Kept as reference for any future dark section — when inside a `background: #020202` section, override colors as follows:

| Element | Dark-bg value |
|---|---|
| Heading text | `#FFFFFF` |
| Body / meta text | `#9A9A9A` |
| Eyebrow / labels | `#5B7BD6` |
| Dividers | `#242424` |
| Counter / index | `#1254D9` (unchanged) |
| Card surface | `#0E0E0E` |
| Card border | `#242424` |
| Button border (outline) | `#2A3A60` (default), `#5B7BD6` (hover) |

---

## 9. Image & Media Conventions

- All images: `object-fit: cover`, never stretched
- **Page-title logos** (`public/projects-logo.png`, `selected-works-logo.png`, `about-logo.png`, `name-wordmark.png`, `contact-logo.png`): PNGs cropped to the ink bounding box and rendered with `next/image` inside the h1. Height is set in `em` off the h1 font-size so the cap height matches Alfa Slab One (cap height = 0.778em): image height = (image px height ÷ cap-letter px height) × 0.778em. Top/bottom margins in `em` reproduce the old text line box so content below doesn't shift. Set `maxWidth: "none"` on any logo wider than its container — Tailwind preflight's `img { max-width: 100% }` otherwise squashes fixed-height images. Fit caps use `min(clamp(...), calc((100vw - 2 * gutter) / <logo width in em>))` on the h1 font-size so they never overflow on phones.
- Photo panels use `image-slot` web component for drag-and-drop replacement
- Portfolio carousel cards: square (`aspect-ratio: 1/1`), `clamp(220px, 28vw, 340px)` wide (`CoverflowCarousel.tsx`)
- About photos (2026-12-28): a stack flush to the left edge, `min(43vw, 584px)` wide, 16px gaps, running to the footer. Photos grow up to 1.25x taller (sides trimmed) to match the text; below about 1280px the last one sticks instead. If the timeline length changes much, re-tune `PHOTO_COLUMN` in `AboutSection.tsx`
- Nav logo: CM key mark (`/website-logo.png`), `50px` tall desktop / `36px` mobile, inside the fixed `96px` header
- Footer logo: Keynote Music Publishing (`/keynote-publishing-v2.png`), `234px` wide desktop / `180px` mobile. The PNG is the supplied "New Keynote for Website.png" **unedited** (white keyhole — do not make it transparent), cropped to the logo + 2px right pad so it is 3862×918 with 3824×898 of ink. **Rename the file (v3, …) whenever its contents change** — Next's optimized-image URL otherwise stays identical and browsers/CDN keep serving the old picture.
- **Mobile footer** (≤768px): centered copyright, no `|` divider, tagline ("Arranger · Composer · Educator") on its own line; 14px text; spacing 16px top → logo → 12px → divider → 10px → text → 8px → icons/email → 16px bottom (about 20% shorter, Cooper 2026-12-29). The logo is nudged down 3px (`paddingTop: 3` / `marginBottom: 12`) because its ink is top-heavy (visual centroid ~39% down).
- **Mobile Home hero** stretches (`minHeight: calc(100svh - <measured footer height>px + 2px)`) so hero + footer exactly fill the viewport — no black band under the footer. Footer height is measured with a `ResizeObserver`, not hardcoded.
- **Mobile menu overlay**: Projects and About render their logo PNGs (`projects-logo.png`, `about-logo.png`) via a CSS mask colored with `currentColor` (white; blue `#1254D9` when active), `MENU_LOGOS` in `Nav.tsx`. Home, Portfolio and Contact are still Alfa text until matching assets exist (`selected-works-logo` / `contact-logo` say different words). Each row stays 80px tall (1.5em line box).
- Audio player (Portfolio): transparent, no border; unplayed waves `#CECECE`, played waves `#0B3A9A` (player-only color, not a brand token); play button ring/icon `#111111`
