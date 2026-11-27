# Risk Assessment

Scoring: likelihood (L) × impact (I) → severity. Mitigations are what this implementation actually does.

| # | Risk | L | I | Severity | Mitigation |
|---|---|---|---|---|---|
| R1 | **Pushing to `main` deploys to production** (workflow triggers on push) | Med | High | **High** | No commit/push performed. Changes left in the working tree for owner review. Documented in `QA_REPORT.md`. |
| R2 | **Fabricated product facts** (status, dates, screenshots, links) | High | High | **High** | All five known names ship as entries with `review: 'draft'`; cards show a "Draft — pending verification" chip and pages carry a notice. No dates, metrics, or links invented. Empty divisions show an explicit empty state. |
| R3 | Static export cannot serve the CMS at runtime | High | Med | Med | CMS is consumed only at build time behind a normalised adapter with a repository fallback; build never depends on network credentials. |
| R4 | Bilingual routing breaks in static export (no middleware) | Med | High | Med | Explicit `(en)` / `(fa)` route groups; `/fa` folder produces real static paths; every internal link goes through one `localeHref()` helper. |
| R5 | Multiple root layouts break the 404 page | Med | Med | Med | `experimental.globalNotFound` + `src/app/global-not-found.tsx` (Next ≥ 15.4), verified by build output containing `404.html`. |
| R6 | Tailwind config ambiguity → unstyled production build | Med | High | Med | Removed the stale Tailwind v4 PostCSS config; v3 is the single pipeline; CSS emission verified in `out/`. |
| R7 | Particle engine hurts mobile performance/battery | High | Med | Med | GPU morph (no per-frame CPU vertex loop) — order-of-magnitude less JS work; adaptive counts (9k/18k/32k tiers); DPR cap; offscreen + tab-hidden pause; reduced-motion off switch; canvas is decorative only. Counts are documented, not benchmarked on-device. |
| R8 | WebGL unavailable (old device, blocked GPU) | Med | Low | Low | `Canvas` wrapped in an error boundary that renders a CSS gradient fallback; all content is plain DOM. |
| R9 | Light theme contrast falls below AA | Med | Med | Med | Light tokens chosen for ≥ 4.5:1 body text (`#14231C` on `#F7FAF8`), primary `#174B38` on near-white, accent reserved for large text/borders; verified with relative-luminance calculations in `DESIGN_SYSTEM.md`. |
| R10 | Theme flash on hydration | Med | Low | Low | Blocking inline script sets `data-theme` before first paint; `color-scheme` and `background` on `html` are tokenised. |
| R11 | Persian typography/layout inconsistencies | Med | Med | Med | Vazirmatn for `[lang="fa"]`; `dir="rtl"` on `<html>`; logical CSS properties (start/end) instead of left/right for layout-sensitive styles; separate numerals handled by locale copy. |
| R12 | Client/server hydration mismatch from `window`/`localStorage` | Med | Low | Low | All browser reads happen inside effects; particle canvas is client-only and mounted after effect; theme state read post-mount. |
| R13 | Duplicate mounts / memory leaks in r3f | Med | Med | Med | Single canvas per page (mounted once in the page view), geometry/material disposed on unmount, listeners removed, observers disconnected. |
| R14 | Existing deployment breaks (CNAME / verification file / base path) | Low | High | Med | `public/CNAME`, `public/upfork-verification.txt`, `public/icon.ico` preserved; no `basePath` introduced; `.nojekyll` kept and now tracked. |
| R15 | Type-checking re-enabled surfaces latent errors | Med | Low | Low | `ignoreBuildErrors` removed; `npx tsc --noEmit` and `next build` run to completion before reporting done. |
| R16 | Dead backend/docker stack confuses future maintenance | High | Low | Low | `backend/` and Docker files left in place (deleting them is destructive and out of scope) but documented as unused by the static site. |
| R17 | Losing the old brand assets accidentally (irreversible) | Low | Med | Low | Old components/screenshots are removed in a **single reviewable working-tree change**; git history retains them; nothing is force-pushed. |
| R18 | SEO regression during route change (old URLs 404, canonical drift) | Med | Med | Med | `metadataBase` from the existing domain, per-page canonical + `hreflang` + `x-default`, sitemap listing every route, `404.html` retained, and old anchor URLs redirect nowhere but remain valid single-page anchors preserved on the home page (`#divisions`). |
| R19 | Font fetch (Google Fonts) fails offline in CI | Low | Med | Med | `next/font/google` is already the existing mechanism (build succeeded locally); if a future build is offline, fonts can be swapped to local files — documented as a follow-up rather than a hidden dependency. |
| R20 | Scope creep into a full CMS/build pipeline the owner did not approve | Med | Low | Low | Directus chosen as *boundary only*; no CMS instance, no new npm dependency, no paid service provisioned. |

## Accepted residual risks

1. Product/project data is unverified by design — the owner must confirm before publishing (R2).
2. Performance figures are structural (particle counts, no CPU morph loop) rather than measured on real devices; no Lighthouse run is claimed (R7).
3. The site has no automated test suite; verification is build + type-check + lint + static-output inspection (documented as a limitation).
