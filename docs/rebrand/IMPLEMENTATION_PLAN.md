# Implementation Plan — blxnkl1 rebrand

Derived from `TECHNICAL_AUDIT.md` and `CURRENT_ARCHITECTURE.md`. The plan keeps the existing stack (Next.js 16 static export, React 19, Tailwind, r3f/three, Framer Motion) and adds no runtime dependency.

## Guiding constraints

1. **Static export must keep working** — every route is prerendered; no server features.
2. **No production deployment** — the deploy workflow fires on push to `main`; this work stays uncommitted.
3. **No fabricated content** — catalogue entries are drafts marked as such until the owner verifies them.
4. **Preserve the particle architecture** — same r3f canvas + `Points` approach, with a shader-based morph replacing the per-frame CPU loop.
5. **Locked brand decisions** are applied as given (name, `[ ]` symbol, neon-green identity, division names, theme colours, languages).

## Phase 1 — Foundations (design + config)

| Change | File(s) |
|---|---|
| Resolve Tailwind config ambiguity: drop the stale v4 PostCSS config, keep Tailwind 3 | `postcss.config.mjs` (delete), `postcss.config.js` |
| Tokenised theme (dark/light) as CSS variables + Tailwind mapping | `src/app/globals.css`, `tailwind.config.ts` |
| Enable build-time type checking | `next.config.ts` |
| Fonts: Inter (Latin) + Vazirmatn (Persian) | locale root layouts |
| Theme bootstrap script (no flash, persisted, system default) | `src/components/system/ThemeScript.tsx` |

## Phase 2 — Content + i18n layer

- `src/content/types.ts` — typed schemas (`Division`, `Product`, `Project`, `Update`, statuses, review state).
- `src/content/divisions.ts`, `products.ts`, `projects.ts`, `updates.ts` (repository fallback), `navigation.ts`.
- `src/i18n/config.ts` — locale list, default locale, direction, path helpers, hreflang maps.
- `src/i18n/dictionaries/{en,fa}.ts` — typed, parity-enforced dictionaries.
- Localised copy lives in content entries (`{ en, fa }`), UI labels in dictionaries.

## Phase 3 — Routing + layout

Locale-aware root layouts (route groups) so `<html lang dir>` is correct per locale:

```
src/app/(en)/layout.tsx                      html lang=en dir=ltr
src/app/(en)/page.tsx  apps  labs  games  sec  products  products/[slug]  projects  about  updates
src/app/(fa)/fa/layout.tsx                   html lang=fa dir=rtl
src/app/(fa)/fa/page.tsx  apps  labs  games  sec  products  products/[slug]  projects  about  updates
src/app/global-not-found.tsx                 static 404.html (experimental.globalNotFound)
```

Pages are thin wrappers around shared, locale-parameterised view components in `src/components/views/`.

Required routes: `/`, `/apps`, `/labs`, `/games`, `/sec`, `/products`, `/products/[slug]`, `/projects`, `/about`, `/updates` and the `/fa` equivalents.

## Phase 4 — Home page

Order: Hero (particle `[ ]`) → Divisions → Featured products → Projects (filterable) → Research & innovation → About blxnkl1 → Updates → Footer.
No client-service CTA, no process section, no contact form.

## Phase 5 — Division pages

One shared `DivisionView` driven by division content (positioning, focus areas, actual products, approved projects, particle shape) with a distinct accent and particle formation per division. Empty states are explicit rather than padded with invented projects (the Games division currently has no verified public entry).

## Phase 6 — Particle engine

- `src/lib/particles/shapes.ts` — deterministic generators: `brackets`, `grid`, `neural`, `energy`, `security`, `structure`.
- `src/components/visual/ParticleField.tsx` — r3f canvas:
  - GPU morph (`aStart`/`aEnd` attributes + `uMorph` uniform) instead of a per-frame CPU loop.
  - Adaptive count from viewport tier + `deviceMemory`/`hardwareConcurrency`.
  - DPR cap, `Points` + soft round point shader, theme-aware colour/blending.
  - Pause when offscreen (IntersectionObserver → `frameloop`), on `visibilitychange`, and when `prefers-reduced-motion`.
  - Pointer parallax limited to ±0.15 rad; scroll-driven shape sequence on the home page.
  - Error boundary + `<noscript>`-safe CSS fallback; geometry/material disposal on unmount.

## Phase 7 — CMS boundary

- `src/lib/cms/types.ts` — normalised `Update` contract (the only shape the UI knows).
- `src/lib/cms/providers/directus.ts` — Directus REST adapter behind env vars.
- `src/lib/cms/providers/local.ts` — repository fallback (ships today).
- `src/lib/cms/index.ts` — chooses provider; `DIRECTUS_URL` unset ⇒ local fallback, build stays green.
- Docs cover the remaining setup steps (collection schema, token, build-time env).

## Phase 8 — SEO / a11y / performance

Per-route metadata with canonical + `hreflang` (`en`, `fa`, `x-default`), Open Graph/Twitter cards with a static brand image, `sitemap.xml`, `robots.txt`, `manifest`, JSON-LD `Organization`, semantic landmarks, skip link, visible focus, AA-checked palette, reduced-motion support, decorative canvas hidden from AT, font `display: swap`, no render-blocking overlays.

## Phase 9 — Migration and removal

Delete: Hero/About/Technologies/Works/Process/Contact studio sections, four template screenshots, unused create-next-app SVGs, tsParticles dependency usage, duplicated canvas/navbar mounts, three-second loading overlay. Keep `public/CNAME`, `public/upfork-verification.txt`, the icon, and the deploy workflow untouched.

## Phase 10 — Verification

`npm run build` (type-checked), `npx tsc --noEmit`, `npm run lint`, static output inspection (routes, hreflang, sitemap, 404), documented in `QA_REPORT.md`. No automated test suite is introduced: the repository has none and adding a runner would be a new dependency outside the request. Content correctness is enforced by TypeScript types instead.

## Out of scope (documented, not performed)

- Production deployment, pushes, or branch operations.
- Verifying the real status/visibility of Fukan, Damyar, Tachyon, MCCI, Tesseract (blocked: no repository/host access).
- Deleting `backend/` (unused after the form removal, but removal is destructive and not required by the brief).
- Rewriting the Docker stack.
