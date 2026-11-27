# Design System

Implementation: `src/app/globals.css` (tokens + components), `tailwind.config.ts` (token → utility
mapping). Components never hard-code brand hex values; they consume tokens or division variables.

## 1. Colour tokens

### Dark theme (primary)

| Token | Value | Role |
|---|---|---|
| `--bg` | `#070D0D` | page background |
| `--surface` | `#101C19` | cards, panels |
| `--surface-2` | `#16241F` | elevated controls, glyph tiles |
| `--border` | `rgba(85,230,183,0.14)` | hairlines, card borders |
| `--border-strong` | `rgba(85,230,183,0.28)` | interactive borders |
| `--fg` | `#E9FFF7` | body/heading text |
| `--muted` | `#9DB8AD` | secondary text |
| `--faint` | `#7A9288` | micro labels, meta |
| `--primary` | `#55E6B7` | brand mint, CTAs, links, glow |
| `--secondary` | `#A9FFE0` | hover state of primary |
| `--accent` | `#55B58A` | decorative rules only |
| `--danger` | `#FF8F8F` | error text |
| `--veil` | `rgba(7,13,13,0.90)` | section surface over particles |
| `--header-bg` | `rgba(7,13,13,0.82)` | sticky header |
| `--particle` / `--particle-alt` | `#55E6B7` / `#A9FFE0` | particle shader colours |
| `--particle-blend` / `--particle-opacity` | additive / 0.9 | particle rendering |

### Light theme

| Token | Value | Role |
|---|---|---|
| `--bg` | `#F7FAF8` | near-white paper |
| `--surface` | `#FFFFFF` | cards |
| `--surface-2` | `#EFF5F1` | elevated controls |
| `--border` | `rgba(20,35,28,0.14)` | hairlines |
| `--border-strong` | `rgba(20,35,28,0.30)` | interactive borders |
| `--fg` | `#14231C` | deep-green ink |
| `--muted` | `#4A6157` | secondary text |
| `--faint` | `#5A7166` | micro labels |
| `--primary` | `#174B38` | brand ink, CTAs |
| `--secondary` | `#236B4D` | hover |
| `--accent` | `#55B58A` | decorative only (2.5:1 — never used for text) |
| `--particle` / `--particle-alt` | `#1D5A43` / `#236B4D` | subtle dark-green particles |
| `--particle-blend` / `--particle-opacity` | normal / 0.5 | no neon bloom in light theme |

### Contrast verification (WCAG 2.2 AA, calculated from relative luminance)

| Pair | Ratio | AA normal text (4.5:1) |
|---|---|---|
| Dark `fg` on `bg` | 18.75 | ✅ |
| Dark `muted` on `bg` | 9.23 | ✅ |
| Dark `faint` on `bg` | 5.87 | ✅ |
| Dark `faint` on `surface` | 5.24 | ✅ |
| Dark `primary` on `bg` | 12.48 | ✅ |
| Light `fg` on `bg` | 15.53 | ✅ |
| Light `muted` on `bg` | 6.37 | ✅ |
| Light `faint` on `bg` | 5.01 | ✅ |
| Light `faint` on `surface` | 5.26 | ✅ |
| Light `primary` on `bg` | 9.52 | ✅ |
| Light accent on white | 2.51 | ❌ — restricted to 2px rules, never text |
| `btn-solid` text, dark | 12.48 | ✅ |
| `btn-solid` text, light | 9.52 | ✅ |

`--faint` was darkened from the initial direction (`#6B8079` dark, `#647C70` light) because both
measured below 4.5:1; documented as a required adjustment to the approved palette.

## 2. Typography

| Class | Size | Usage |
|---|---|---|
| `.display` | `clamp(2.5rem, 7vw, 5.25rem)` / 0.94 line-height / −0.035em | hero, division names |
| `.title-lg` | `clamp(1.75rem, 3.6vw, 2.75rem)` / 1.06 | section headings |
| `.body-copy` | 1rem / 1.75 / `--muted` | paragraphs |
| `.eyebrow` | 11px mono / 0.24em / uppercase, prefixed rule | section labels |
| `.mono-label` | 10px mono / 0.16em | indices, dates, meta |
| `.chip` | 10px mono / uppercase, 1px border | status/type/focus tags |

Persian overrides (via `:lang(fa)`): display becomes non-uppercase, line-height 1.3–1.45, tracking 0,
`.eyebrow`/`.mono-label` lose Latin letter-spacing and switch to Vazirmatn. Body line-height 1.95.

## 3. Layout, spacing, radii

- Page container `.page-shell`: max 78rem, inline padding 1.25rem → 2.5rem at `md`.
- Section rhythm `.section`: 5rem block padding, 7rem at `md`, 1px top hairline.
- Grid: 12-column mental model; content uses `sm`/`md`/`lg`/`xl` breakpoints at 640/768/1024/1280.
- Radii: cards 0.75rem, controls 0.5rem, chips 0.3rem, pills 999px, glyph tile 0.5rem.
- Elevation is border + very soft shadow (`--shadow-card`), no heavy drop shadows.
- Hairline dividers (`border-line`) carry the structure instead of boxes-within-boxes.

## 4. Components

| Component | File | Notes |
|---|---|---|
| BrandMark | `components/brand/BrandMark.tsx` | 6 variants via props |
| SiteHeader | `components/layout/SiteHeader.tsx` | sticky, division disclosure, mobile sheet, theme + language controls |
| SiteFooter | `components/layout/SiteFooter.tsx` | divisions, explore, connect, language |
| ThemeToggle | `components/layout/ThemeToggle.tsx` | writes `data-theme` + localStorage |
| LocaleSwitch | `components/layout/LocaleSwitch.tsx` | same-page locale swap, `hrefLang`, `aria-current` |
| PageHero | `components/ui/PageHero.tsx` | interior page header with accent |
| SectionHeading | `components/ui/SectionHeading.tsx` | eyebrow + h2 + description + action |
| Chips | `components/ui/Chips.tsx` | status, type, draft |
| DivisionCard / ProductCard / ProjectCard / UpdateCard | `components/cards/*` | shared card anatomy |
| ProjectExplorer | `components/projects/ProjectExplorer.tsx` | division/status/type filters, count, empty state |
| ParticleField / ParticleBackground | `components/visual/*` | decorative WebGL field, lazy-loaded |
| Brand assets | `public/favicon.svg`, `public/apple-touch-icon.png`, `public/og.png` | generated |

## 5. States

- Interactive hover: border → `--primary`, text → `--primary`, arrows shift (mirrored in RTL).
- Focus: global `:focus-visible` 2px `--primary` outline with 3px offset; cards also highlight on `:focus-within`.
- Pressed/selected filter: `aria-pressed="true"` → primary fill with background-coloured text.
- Empty states are textual and explicit ("No public project has been verified for this division yet.").
- Draft state: dashed `○ Draft` chip on cards plus an explanatory notice, never silent.

## 6. Motion

- Language: short, eased (`cubic-bezier(0.22, 1, 0.36, 1)`), 300–700ms; no bounce.
- Entrance: `.animate-fade-up` on hero/page headers only (content is visible without JS).
- Particle morph: shader `uMorph` eased over ~660ms; idle drift amplitude 0.055 world units; pointer parallax ≤0.16 rad.
- Reduced motion: all CSS animation/transition durations collapse to ~0ms, the shader time freezes,
  drift is 0, particle count drops to 35%, and scroll-driven shape changes are disabled.

## 7. Theming mechanics

1. `ThemeScript` runs before paint in `<head>`: reads `localStorage["blxnkl1-theme"]`, falls back to
   `prefers-color-scheme`, sets `data-theme` and `color-scheme` on `<html>` (no flash).
2. `.dark`/`.light` token blocks are keyed on `[data-theme]` in `globals.css`.
3. `ThemeToggle` mutates the attribute and persists the choice.
4. Particle canvas observes the attribute (`useResolvedTheme`) and swaps colour/blending/opacity.
5. System preference is the default on a first visit; an explicit choice always wins afterwards.

## 8. RTL rules

- `dir` is set on `<html>` per locale root layout — never on individual sections.
- Layout uses logical utilities/properties (`ps/pe`, `ms/me`, `start/end`, `inset-inline-*`).
- Directional glyphs (`→`, `←`) are mirrored with `rtl:rotate-180`.
- Underlines grow from the correct side via `[dir="rtl"] .link-underline::after`.
- Numerals/dates are formatted with `Intl` for `fa-IR` (Persian digits, Jalali calendar).

## 9. Accessibility rules

- One `h1` per page; sections use `h2`/`h3` in order.
- Skip link to `#main` is the first focusable element.
- Sticky header/nav exposed as `<header>` + `<nav aria-label>`; current page marked with `aria-current="page"`.
- Disclosure menu uses a real `<button>` with `aria-expanded`/`aria-controls`, closes on Escape and outside pointer.
- Mobile sheet closes on Escape, locks page scroll, and is reachable via the same button.
- Filter groups use `role="group"` + `aria-label`; result count is an `aria-live="polite"` region.
- Decorative particle canvas is `aria-hidden` + `role="presentation"` and `pointer-events-none`.
- Colour is never the only signal: statuses and drafts carry text labels.
- Content is available without WebGL, without JS, and without motion.

## 10. Performance rules for visual work

- Particle counts: 7k (<640px), 14k (<1024px), 20k (constrained desktop), 32k (desktop); reduced motion 35% of the tier.
- DPR capped at 1.75; morph computed in the vertex shader, no per-frame JS vertex loop.
- Rendering pauses when the tab is hidden or the page has scrolled past 2.2 viewports.
- three.js is dynamically imported after hydration and never part of the initial JS payload.
