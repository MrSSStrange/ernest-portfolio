# DESIGN.md — ernestmuzafarov.tech

Single source of truth for the site's look. If `src/theme.css` drifts from this file, this file wins.

## Discovery

- **Artifact:** personal portfolio / brand site with embedded product demos.
- **Audience:** recruiters and hiring managers for AI / automation roles; peers.
- **Primary actions:** open or download the CV; write on Telegram.
- **Positioning:** technical, early-career, honest — proof over claims.
- **Adjectives:** precise, honest, calm, confident, engineered.
- **Essence:** monochrome technical editorial.

## Aesthetic commitment

Black editorial: near-black page, off-white type, hierarchy from size, weight and gray steps only. A strict grid of 1px rules, mono labels for metadata, large mixed-case grotesk headings. No colour accent; emphasis is inversion (off-white fill, black text).

**Signature move:** a 1-bit ordered-dither sphere in the hero (Bayer 4×4, square pixels) whose light follows the cursor and idles in a slow orbit when the cursor is still. Supporting motif: every section label draws its own rule, and headings rise line by line from under a mask.

## Typography

| Role | Face | Notes |
| --- | --- | --- |
| Display + body | Host Grotesk 300–800 (Google Fonts) | Headings 600, tracking −0.045…−0.06em, line-height 0.88–0.95, mixed case |
| Labels, meta, buttons | IBM Plex Mono 400/500 | 11–12px, uppercase, tracking 0.06em |

Scale: hero `clamp(46px, 10.2vw, 184px)`; section h2 `clamp(40px, 6.3vw, 104px)`; contact h2 `clamp(52px, 11.5vw, 210px)`; project h3 `clamp(32px, 3.6vw, 58px)`; body 16–17px; labels 11–12px.

## Colour (tokens in `src/theme.css`)

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#0b0b0b` | page |
| `--card` | `#131313` | surface (cards, dialogs) |
| `--card2` | `#1a1a1a` | raised surface / hover |
| `--fg` / `--g` | `#f2f1ee` | text, primary fill, focus ring |
| `--soft` | `#bdbcb8` | body copy |
| `--dim` | `#8c8c8a` | labels, meta |
| `--mut` | `#626261` | second line of headings, de-emphasis (large text only) |
| `--ln` / `--ln2` | `#ffffff1a` / `#ffffff33` | hairlines / stronger rules and borders |

All legacy colours in `src/*.css` and `src/app.js` were converted to their luminance-equivalent gray; the former green accent maps to `--fg`. Logos and certificate previews are shown in grayscale. Success/failure inside demos is carried by glyphs (✓ ✕) and fill, never by hue.

## Shape, depth, spacing

- Radii: `--r1: 4px` (buttons, tags), `--r2: 10px` (cards, dialogs); 6–8px only for nested media inside cards.
- Depth: 1px borders and surface steps; no drop shadows, no glows.
- Spacing: sections 110–150px vertical; 4% page gutter; content max 1400px.

## Components

- **Buttons (`.pill`):** mono uppercase, 44px min height, 1px border. Primary (`.p`) is filled off-white; hover inverts. Email link keeps its case.
- **Section label (`.k`):** `(NN)` counter + text + rule that scales in (`--kx`).
- **Project card (`.pr`):** demo stage left, text right; tags as mono chips; dt labels in mono.
- **Navigation:** mono links with a 1px underline that grows on hover; mobile menu is a two-column panel.

## Motion (GSAP + ScrollTrigger)

- Easing: `expo.out` for reveals, `power3.inOut` for rules and wipes, `power3.out` for small settles. 0.2–0.35s for hover states.
- Hero: sphere fades in, headline lines rise from masks, meta and the hero rule draw, then intro and buttons settle.
- Sections: label rules draw; h2 lines rise; project demos wipe open top-to-bottom; portrait wipes up.
- Kept from before: word-by-word scrub in About, pinned horizontal "Approach" track, floating preview on focus rows, timeline fill.
- Removed: scroll-speed marquee, flying letters and cursor-repel on the hero, pulsing dots, orbiting/shining logo tiles.
- `prefers-reduced-motion`: GSAP is skipped entirely, canvases render a still frame, transitions are off.

## Accessibility

Visible off-white focus ring; 44px targets; mixed-case headings keep their accessible text (`aria-label` on h1); `--mut` is used only for text ≥40px; reduced motion honoured.

## Slop audit — 2026-11-29

Artifact: portfolio. Positioning: technical, honest. Adjectives: precise, honest, calm, confident, engineered. Aesthetic: monochrome technical editorial. Type: Host Grotesk + IBM Plex Mono. Palette: neutral near-black / off-white, no hue. Signature: cursor-lit 1-bit dither sphere.

- Pass: no Inter/Roboto as primary, no indigo/purple, no gradient text, no glassmorphism, no glows, no marquee, no pulsing status dots, buttons ranked by fill not colour, focus visible, reduced motion respected.
- Known compromises: the theme overrides older stylesheets (`enhancements.css`, `ai-toolkit.css`) instead of replacing them; the AI-toolkit wire pulses still animate (they are small and pause off-screen).

## Changelog

- 2026-11-29 — Black editorial redesign: tokens, type, monochrome conversion, dithered hero, mask reveals.
