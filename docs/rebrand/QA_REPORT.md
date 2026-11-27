# QA Report

Run on 2026-11-27. Local environment: macOS (darwin), Node v24.22.0, npm 11.19.1, Next.js 16.1.6
(Turbopack). CI (`.github/workflows/deploy.yml`) targets Node 20; the build was not executed on Node 20
in this environment (see Limitations).

## 1. Automated checks

| Command | Result | Evidence |
|---|---|---|
| `npm run build` | ✅ exit 0 | 7.85 s wall clock, 26 static pages generated, 22 HTML routes + 404 |
| `npm run typecheck` (`tsc --noEmit`) | ✅ exit 0 | no diagnostics |
| `npm run lint` (`eslint`) | ✅ exit 0 | no warnings/errors |
| Internal link scan (script over `out/`) | ✅ 0 broken | 25 HTML files, all `href`/`src` targets resolve |
| Old-content scan (grep `out/`, `src/`, `public/`) | ✅ 0 matches | no "CREATIVE STUDIO", "Team Infinity", "Nfinite Art", "Persian Grid", "Infinity™" |

No automated test suite exists in the repository and none was added (see `DECISIONS.md` D13). No
Lighthouse, axe, Playwright, or browser session was run.

## 2. Route matrix (generated output)

| Route (EN) | Route (FA) | Generated | Notes |
|---|---|---|---|
| `/` | `/fa/` | ✅ | hero + 7 sections + footer |
| `/apps` | `/fa/apps/` | ✅ | grid particles, product list, project list |
| `/labs` | `/fa/labs/` | ✅ | neural particles |
| `/games` | `/fa/games/` | ✅ | energy particles, explicit empty states |
| `/sec` | `/fa/sec/` | ✅ | security lattice |
| `/products` | `/fa/products/` | ✅ | draft notice, division counts |
| `/products/fukan` | `/fa/products/fukan/` | ✅ | detail page, draft explanation, no invented links |
| `/products/damyar` | `/fa/products/damyar/` | ✅ | same |
| `/projects` | `/fa/projects/` | ✅ | filters (division, status, type) |
| `/about` | `/fa/about/` | ✅ | philosophy, principles, divisions |
| `/updates` | `/fa/updates/` | ✅ | repository fallback entry, both languages |
| unmatched URLs | — | ✅ `out/404.html` | branded global 404 with links to both locales |

Total: 22 index pages + `/404/` + `/_not-found/` = 24 generated `index.html` files.

## 3. Bilingual verification (static)

- `<html lang="en" dir="ltr">` on EN pages, `<html lang="fa" dir="rtl">` on FA pages — verified in output.
- Full dictionaries in both locales; `fa` is typed as `Dictionary` (the type of `en`), so any missing key
  fails `tsc`. 25 HTML files contain both locales' copy, including division pages, products, projects,
  about and updates — not only the homepage.
- Persian dates are formatted through `Intl` `fa-IR` (Jalali): `۱۳۹۸`-style output confirmed on
  `/fa/updates/` (`۱۴۰۵`), while EN shows `27 Nov 2026`.
- Language switch is path-aware (`swapLocalePath`) and preserves the current page and trailing slash.
- `hreflang` alternates (`en`, `fa`, `x-default`) present on every page; sitemap includes 22 URLs with
  `xhtml:link` alternates.
- Titles: `Blank the First — blxnkl1` / `بلنکِ نخست — blxnkl1`, `blxnkl1 apps`, `Products — blxnkl1`,
  `Fukan — blxnkl1`.

## 4. Theme verification (static)

- Pre-paint `ThemeScript` is present in both root layouts and in `global-not-found`; it writes
  `data-theme` + `color-scheme` before first paint.
- Both token sets are emitted (`[data-theme=light]` verified in the compiled CSS; dark tokens on `:root`).
- Toggle persists to `localStorage["blxnkl1-theme"]`; system preference is the first-visit default.
- Particle colours/blending/opacity are theme-derived (`--particle`, `--particle-blend`,
  `--particle-opacity`), so the light theme uses dark-green points with normal blending instead of glow.
- No flash could be *measured* without a browser; the guarantee is structural (blocking inline script).

## 5. Accessibility review (static/manual)

| Item | Status |
|---|---|
| Skip link to `#main` as first focusable element | ✅ |
| One `h1` per page | ✅ verified per page in output |
| Landmarks (`header`, `nav[aria-label]`, `main`, `footer`) | ✅ |
| `aria-current="page"` on active nav/locale links | ✅ |
| Disclosure menu: `<button aria-expanded aria-controls>`, Escape + outside click close | ✅ |
| Mobile sheet: Escape closes, body scroll locked, state exposed on the trigger | ✅ |
| Filter groups: `role="group"` + `aria-label`, `aria-pressed`, `aria-live` result count | ✅ |
| Decorative canvas hidden from AT (`aria-hidden`, `role="presentation"`, `pointer-events-none`) | ✅ |
| Visible `:focus-visible` outline (2px primary, 3px offset) | ✅ |
| Colour contrast ≥ 4.5:1 for all text tokens (calculated) | ✅ (table in `DESIGN_SYSTEM.md`) |
| Reduced motion honoured (CSS + shader + count reduction + no shape sequencing) | ✅ implemented |
| Content available without JS / WebGL | ✅ static HTML, particle field is decorative |
| Keyboard traversal of filters, menu, toggles | ⚠ not exercised in a real browser (no browser run) |

## 6. Performance (build artifacts, not lab scores)

| Metric | Value |
|---|---|
| Initial JS referenced by the home document | 583,157 B raw / **179,162 B gzip** (10 chunks) |
| three.js chunk (deferred, not in initial HTML) | 879,977 B raw / 232,558 B gzip |
| CSS | 27,909 B raw / **7,148 B gzip** |
| Home HTML (includes RSC payload) | 99,050 B raw / 16,248 B gzip |
| Self-hosted font files | 10 × `.woff2` (`display: swap`, `next/font` preload) |
| Build time | 7.85 s |
| Particle count | 7k (<640px) · 14k (<1024px) · 20k (≤4 cores/≤4 GB) · 32k desktop · 35% under reduced motion |
| Particle per-frame CPU work | constant (GPU vertex morph), independent of count |
| Blocking overlays | none (the previous 3 s loading gate was removed) |

Structural improvements over the baseline (measured in code, not on-device): per-frame CPU vertex loop
over up to 500k particles → shader blend; ~42 MB of retained Float32 shape buffers → 2 buffers; WebGL
bundle removed from the initial payload; rendering paused when the tab is hidden or scrolled past 2.2
viewports.

**No Lighthouse/Core Web Vitals figures are claimed** — none were measured in this environment.

## 7. Content verification

- All five catalogue names are `review: "draft"`, rendered with a dashed Draft chip and an explanatory
  notice. No release dates, downloads, repository links, screenshots, metrics, or capability claims are
  published.
- Empty states are explicit for divisions without verified entries (Games has none).
- Research is described as initiatives, never as shipped capability.
- The `/updates` entry is authored content about the platform itself; it contains no product claims.

## 8. Limitations / not run

1. No browser session, screenshots, Lighthouse, axe, or Playwright run (not requested; would be the
   next verification step). Interaction-level behaviour (filters, theme toggle, mobile sheet, WebGL
   rendering, smooth scroll shape transitions) is implemented and type/lint-checked but not exercised.
2. No test on real mobile devices; particle performance is argued structurally, not measured.
3. CI was not executed: the workflow deploys on push to `main`, and nothing was pushed. Local build ran
   on Node 24 while CI pins Node 20 — a mismatch that CI itself will surface on the first run.
4. Persian copy was authored in this change; it is complete and typed, but a native-speaker editorial
   pass is recommended before publishing.
5. `out/404/index.html` duplicates `out/404.html` (Next generates both); harmless, generates an extra
   reachable `/404/` page.
6. `npm start` does not work with `output: "export"` (pre-existing script); serve `./out` instead.
7. Unused packages remain installed (`@tsparticles/*`, `@react-three/drei`, `@tailwindcss/postcss`,
   `framer-motion`). None are imported, so none reach the bundle.

## 9. Defects found during verification (fixed)

| Defect | Impact | Fix |
|---|---|---|
| `ThemeScript` imported `THEME_STORAGE_KEY` from a `"use client"` module | the emitted bootstrap script threw instead of applying the theme (flash/wrong theme on every page) | key moved to the plain module `src/lib/theme.ts`; verified `var k="blxnkl1-theme"` in all pages including 404 |
| `localeHref` omitted the trailing slash for English routes | canonical, hreflang and sitemap URLs did not match GitHub Pages' directory URLs | builder now always appends `/` for non-root routes |
| Product detail page repeated the summary in the hero and the About panel | duplicated content | description moved into the About panel only |
| `--faint` measured 4.65:1 (dark) / 4.29:1 (light) | light-theme micro labels failed WCAG AA | tokens darkened to 5.87:1 / 5.01:1 |
| Persian `<title>` on the home page was English | SEO/localisation defect | title now derived from `meta.brandTitle` |
| `blxnkl1 apps — blxnkl1` duplicated the brand in titles | redundant titles | division and home pages use `{ absolute }` titles |

## 10. Acceptance criteria check

| # | Criterion | Status |
|---|---|---|
| 1 | Old studio identity replaced | ✅ |
| 2 | Master brand represented (`[ ]`, blxnkl1, Blank the First) | ✅ |
| 3 | Four dedicated division pages | ✅ |
| 4 | Products/projects use authentic information | ⚠ names only — facts pending owner verification (by design) |
| 5 | Template portfolio content removed | ✅ |
| 6 | English and Persian fully supported | ✅ (native-speaker review pending) |
| 7 | RTL/LTR correct | ✅ structurally verified |
| 8 | Dark and light themes complete | ✅ (visual pass not performed) |
| 9 | Hero uses recognizable particle `[ ]` geometry | ✅ implemented (not visually verified in a browser) |
| 10 | Division-specific particle formations | ✅ six shapes implemented |
| 11 | Particle performance adaptive | ✅ counts/pausing/reduced motion; no device measurements |
| 12 | Hybrid content architecture works | ✅ repository data + CMS boundary with fallback; no live CMS to test against |
| 13 | SEO and accessibility addressed | ✅ metadata/hreflang/sitemap/robots/JSON-LD, landmarks, focus, contrast |
| 14 | Production build and CI pass | ✅ build/typecheck/lint; ⚠ CI not run |
| 15 | QA documented | ✅ this report |
| 16 | Deployment readiness documented | ✅ `IMPLEMENTATION_STATUS.md` |
| 17 | No production deployment | ✅ uncommitted, unpushed, undeployed |
