# DESIGN.md — ernestmuzafarov.tech

Single source of truth for the site's look. If `src/style.css` or `src/main.js` drift from this file, this file wins.

## Discovery

- **Artifact:** personal portfolio with embedded, interactive project demos.
- **Audience:** recruiters and hiring managers for AI / automation roles.
- **Primary actions:** open the CV; write on Telegram.
- **Positioning:** technical, early-career, honest — proof over claims.
- **Adjectives:** precise, honest, calm, confident, engineered.
- **Essence:** monochrome technical editorial.
- **Structure: one scene, eight chapters.** 00 intro → 01 vacancy scout → 02 price list import → 03 document import → 04 about → 05 skills → 06 learning → 07 contact. The page scrolls, but panels stay fixed and cross-fade in place (scroll moves the camera, not the content), in the spirit of immersive sites such as Neural Monitor on GetLayers.

## Aesthetic commitment

A black newspaper: near-black page, off-white type, a 12-column grid drawn with 1px rules, sharp corners, mono metadata, huge tight grotesk headlines. No hue anywhere; emphasis is inversion (off-white fill, black text). The page ends on an inverted paper-coloured Contact section.

**Signature move — black chrome that changes shape with the story.** One WebGL scene behind the whole site. 00: a sphere of liquid black chrome boils like a raw feed and settles under the cursor; a click stirs it. 01: every stage of the vacancy scout calms it, until after the sixth (4 matches out of 49) it is a clean mirror. 02: it bursts into 120 brushed-chrome cubes that line up as a price list ([id] [service] [price], three categories). 03: the cubes fold into a page (heading, text, a table block). 04–06: they orbit as a quiet ring (around the portrait in About). 07: they scatter into a network of points joined by thin lines behind the contacts. Everything reflects only a custom black studio with white strip lights, so it stays monochrome.

Inspiration: the "one interactive object" idea of immersive product sites (Artefakt, Prisma, Soda on GetLayers), transposed to a portfolio — the object is the work itself, not decoration. Nothing is copied from those templates.

## Typography

| Role | Face | Use |
| --- | --- | --- |
| Display + text | Schibsted Grotesk 400–800 (a grotesk drawn for newspapers) | Headlines 600–700, tracking −0.05…−0.07em, line-height 0.82–0.95 |
| Metadata | Martian Mono, width 87.5%, 400/500 | 11px uppercase labels, figure captions, buttons, step names |

Scale: name `clamp(56px, 11.6vw, 214px)`; contact `clamp(72px, 15vw, 260px)`; section h2 `clamp(44px, 6.8vw, 116px)`; case title `clamp(36px, 3.7vw, 60px)`; statement `clamp(21px, 2vw, 30px)`; body 15.5–17px; labels 11px.

## Colour

| Token | Value | Role |
| --- | --- | --- |
| `--ink` | `#0a0a0a` | page |
| `--ink-2` / `--ink-3` | `#111` / `#191919` | demo surfaces / pressed step |
| `--paper` | `#edece8` | inverted section, halftone paper, primary fill |
| `--fg` | `#edece8` | text |
| `--fg-2` | `#b5b4af` | body copy |
| `--fg-3` | `#8a8984` | labels, meta |
| `--fg-4` | `#5e5d59` | second line of headings (large text only) |
| `--rule` / `--rule-2` | 13% / 28% off-white | hairlines / stronger rules and borders |

Inside `.contact` the rule tokens flip to ink at the same opacities. Certificate images are grayscale until hovered. Success inside demos is fill + glyph (✓, struck-through text), never hue.

## Shape, depth, spacing

- Radius: `--r: 3px` for buttons, tags, demos; everything else is square.
- Depth: 1px borders and two surface steps only. No shadows, no glows, no blur.
- Grid: 12 columns, 16px gap, gutter `clamp(16px, 4vw, 56px)`, max width 1440px. Sections open with `clamp(110px, 13vw, 200px)` of space.

## Components

- **Button `.btn`:** mono, 44px min height, 1px border; `.btn--solid` is filled. Hover inverts.
- **Section label `.label`:** `NN` + name + a rule that draws in.
- **Case:** sticky side column (number, title, metric, tags) + main column (demo, four-part text, footnote).
- **Demo:** title bar with live step count, a stage whose state is `data-step`, a step bar of buttons (`aria-pressed`). Plays while ≥40% visible, the active step shows a progress line, clicking a step holds it for 12s.
- **Contact link row:** label / value / arrow; hover fills the row with ink from the bottom.
- **Certificate viewer:** native `<dialog>`, tabs for original and English translation, focus returns to the opener.

## Motion

No libraries. IntersectionObserver adds `.is-in`; CSS does the rest.

- Easing: `cubic-bezier(.16,1,.3,1)` for reveals, `cubic-bezier(.65,0,.35,1)` for rules and the scan. Durations 0.18 / 0.45 / 0.9 / 1.25s.
- Headlines rise line by line out of masks; labels draw their rule; blocks fade up 18px.
- Reading-progress hairline uses CSS scroll-driven animation where supported (hidden elsewhere).
- Canvases run only while on screen and the tab is visible.
- `prefers-reduced-motion`: no transitions, no autoplay (demos show their last step, still clickable), the field draws a still frame that still answers the cursor, the portrait appears fully developed.

## Build

`build.py` fills `src/index.html` from `src/profile.json` and `src/certificates.json`, copies `style.css`, `main.js`, three images and the CV into `dist/`. `deploy_github.py` publishes `dist/` to `gh-pages`. Regenerate the CV PDF with `build_cv.py` whenever the profile changes.

## Slop audit — 2026-11-29

Artifact: portfolio. Positioning: technical, honest. Adjectives: precise, honest, calm, confident, engineered. Aesthetic: monochrome technical editorial. Type: Schibsted Grotesk + Martian Mono. Palette: neutral ink / paper, no hue. Signature: Fig. 01 noise → structure field.

- Pass: no Inter/Roboto, no purple, no gradients, no glass, no glows, no marquee, no pulsing dots, no card grid of icons, buttons ranked by fill, tabular numerals in tables, square targets ≥44px, focus visible, reduced motion honoured, demos are real interactions rather than decoration.
- Watch: `--fg-4` is below 4.5:1 and is reserved for headline second lines (≥44px).

## 3D notes

- `src/stack.js` (ES module) + `src/vendor/three.js` (three.js r187, tree-shaken and minified with esbuild; 135 KB gzipped).
- The sphere is an `IcosahedronGeometry(1.5, 72)` with `MeshPhysicalMaterial` (metalness 1, roughness .09); `onBeforeCompile` injects 3D simplex noise displacement and recomputes normals by finite differences. Noise amplitude per stage: .42 → .33 → .25 → .16 → .08 → .012.
- One fixed full-viewport canvas behind `main`; the object is placed by measuring `.hero__stage` and `.xl__stage` every frame and interpolating between them.
- Renders only while the hero or the pinned section is on screen and the tab is visible. Pixel ratio capped at 1.75.
- Reduced motion: no idle sway or smoothing; frames render only on scroll, resize and pointer input.
- No WebGL: `.no-webgl` hides the stages and shows the layer list as a plain section.

## Research behind this version

GetLayers library (26 template descriptions read in full, 566 library entries counted, 8 recorded in frames: Artefakt, Soda, Prisma, Neural Monitor, Kimi, Relay and others). The recurring recipe: a loading ritual; one live hero object that answers the cursor; one continuous movement through the page; a person at the centre with a "now" card and numbers; history that draws itself (timelines, routes, charts); a background that reacts to the cursor. Techniques are transposed, nothing is copied.

## Chapter map (v3)

00 intro: loader counts 000→100, then the portrait prints itself — light Bayer dots on black; the cursor burns through to the grayscale photograph, which slowly prints back; "Now" card with three numbers. 01 scout: chrome sphere rises in and calms stage by stage. 02 price list / 03 documents: cubes form a table / a page; before→after bars draw themselves. 04 path: a timeline 2022 → Nov 2026 whose line fills as you scroll, beside a turning helix of cubes. 05 skills / 06 learning: a ring. 07 contact: a network. Background: a 44px lattice whose squares light under the cursor, plus an x/y readout.

## Changelog

- 2026-11-29 — v3: loader, portrait print with cursor reveal, "Now" card, path timeline with helix, before/after bars, cursor lattice and coordinates.

- 2026-11-29 — Whole site turned into one scene with eight fixed, cross-fading chapters; chrome sphere → cubes (table, page, ring) → network; project details and demos moved into dialogs; chapter HUD on the right.

- 2026-11-29 — The layer stack read as flat boards; replaced by liquid black chrome that calms stage by stage. Leader lines removed.
- 2026-11-29 — Fig. 01 noise field replaced by the 3D scout stack; new pinned Fig. 02 "the scout, exploded"; decode effect on mono labels.

- 2026-11-29 — Rebuilt from scratch: new structure, Schibsted Grotesk + Martian Mono, dependency-free JS, noise→structure hero, interactive step demos, halftone portrait, inverted contact.
- 2026-11-29 — (superseded) Black editorial theme layered over the GSAP site.
