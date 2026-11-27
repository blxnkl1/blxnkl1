# Decisions Log

Chronological record of decisions made during the rebrand. Locked brand decisions from the brief are
applied as given and are not re-litigated here.

---

### D1 — Keep the static export (no server runtime)

**Context:** Site deploys to GitHub Pages with `public/CNAME` (`teaminfinity.ir`).
**Decision:** Retain `output: "export"`. No API routes, middleware, ISR, or runtime CMS calls.
**Consequences:** locale must be folder-based (`/fa`), the CMS is build-time only, and the contact
form cannot post anywhere — it was removed instead of faking a backend.
**Alternative rejected:** moving to a Node host or Vercel; contradicts the existing deployment and
would be a deployment change the owner did not approve.

### D2 — One Tailwind pipeline (v3), stale v4 config removed

**Context:** Both `postcss.config.js` (Tailwind 3) and `postcss.config.mjs` (`@tailwindcss/postcss` 4)
existed while `globals.css` used v3 directives. Only one can win, and the winner could differ across
environments — a silent "no styles" failure.
**Decision:** Keep Tailwind 3 (`tailwind.config.ts`, `postcss.config.js`), delete `postcss.config.mjs`.
**Consequences:** `@tailwindcss/postcss` remains in devDependencies but is unused (cleanup follow-up).

### D3 — Enable type checking in the build

**Context:** `typescript.ignoreBuildErrors: true` meant CI could never fail on type errors.
**Decision:** Remove the flag. `npm run build`, `npm run typecheck`, `npm run lint` now all gate quality.
**Consequence:** build time increased slightly; both pass at time of writing.

### D4 — Two root layouts + `global-not-found`

**Context:** Persian pages require `<html lang="fa" dir="rtl">`, which is impossible from a single root
layout when locales are static folders.
**Decision:** route groups `(en)` and `(fa)` each provide a root layout; unmatched URLs are handled by
`src/app/global-not-found.tsx` with `experimental.globalNotFound` (supported since Next 15.4).
**Consequences:** 404 is a complete document that imports the stylesheet itself; verified in build output (`out/404.html`).

### D5 — Locale-prefixed routes with a per-locale route resolver

**Context:** Static export cannot rewrite `/apps` to a `[locale]` segment with middleware.
**Decision:** English at `/`, Persian at `/fa`; each locale has one optional catch-all
(`[[...slug]]`) whose segments resolve through `src/lib/routes.tsx` with `dynamicParams = false`.
**Consequences:** the route table lives in one typed place; `generateStaticParams` is driven by
`src/content/routes.ts`; unknown paths 404. Trade-off: route files are generic rather than one folder
per page — documented in the README so future contributors know where to add a route.

### D6 — Theme via `<html data-theme>` + pre-paint script (no provider)

**Context:** Requirement: persistent theme, system default, no flash.
**Decision:** blocking inline `ThemeScript` sets the attribute before paint; components read the
attribute (`useResolvedTheme`); the toggle mutates the attribute and localStorage.
**Consequences:** no context provider, no hydration mismatch, no flash. Trade-off: state lives in the
DOM rather than React.

### D7 — GPU particle morph instead of per-frame CPU morph

**Context:** The original engine lerped up to 500k particles per frame in JS and blocked the page
behind a 3s loading overlay.
**Decision:** preserve the architecture (single r3f canvas, one `THREE.Points`, procedural buffers,
scroll-driven shapes) but blend two position attributes in the vertex shader via `uMorph`; bake the
current interpolation when a new shape arrives so transitions never jump.
**Consequences:** per-frame JS work is constant; adaptive counts (7k–32k); rendering pauses offscreen;
reduced-motion mode; WebGL error boundary; geometry/material disposed on unmount. The 3s overlay was
removed entirely.

### D8 — Lazy-load the WebGL field

**Decision:** `ParticleBackground` wraps `ParticleField` in `next/dynamic({ ssr: false })`.
**Consequence:** the 880 kB three.js chunk (232 kB gzip) is not referenced by the initial HTML.

### D9 — Content model: typed repository content + CMS only for updates

**Context:** Brief asks for hybrid content. Adding a CMS SDK or a database for stable product data
would add operational cost and drift from the static constraint.
**Decision:** divisions/products/projects/brand/nav live in `src/content` as typed data; updates go
through `src/lib/cms` with a normalised `UpdateEntry` contract. Provider selection is env-based:
`DIRECTUS_URL` + `DIRECTUS_TOKEN` ⇒ Directus REST; otherwise the repository fallback ships.
**Consequence:** the build never requires network credentials; `getUpdates` falls back and logs if the
provider fails. Frontend never sees a provider payload.
**CMS choice:** Directus (self-hostable, open source, REST/GraphQL over any SQL DB, no mandatory
subscription, bilingual fields, draft/publish). A service search was run against the Gravity Index;
its CMS catalogue did not return a recommendation that combined self-hosting with the required
workflow, so the listed Directus entry was evaluated directly and adopted as the integration boundary
only — no account, instance, or dependency was provisioned.

### D10 — Content honesty policy (drafts, no invented facts)

**Context:** Fukan, Damyar, Tachyon, MCCI, Tesseract could not be verified from this environment.
**Decision:** publish only names + division; mark every entry `review: "draft"`; show a dashed Draft
chip and a page-level notice; no dates, links, screenshots, metrics, or capability claims. Divisions
without verified entries show an explicit empty state instead of filler.
**Consequence:** the catalogue looks intentionally incomplete until the owner supplies facts — this is
preferred over fabricating a portfolio.

### D11 — Division-to-particle mapping

apps → structured grid · labs → neural network · games → trefoil energy knot · sec → hex security
lattice · about → wireframe structure · hero → `[ ]` brackets. Home sequences
brackets → grid → energy → neural → structure as the visitor scrolls.

### D12 — Contact form removed, FastAPI backend left untouched

The form posted to `http://localhost:8000`, so it never worked in production. The brief removes
client-service contact forms. The `backend/` and Docker stack remain in the repository (removing them
is destructive and out of scope) but are unused by the static site; documented here rather than
silently deleted.

### D13 — No new dependencies; no new test framework

No package was added. The only dependency-adjacent changes are: package metadata renamed to `blxnkl1`,
a `typecheck` script added, and the unused import path of tsParticles/framer-motion dropped from the
bundle (both remain installed but unimported). No test runner was introduced because the repository
has none and adding one is a new dependency the request did not sanction; verification is
build + `tsc` + `eslint` + static-output and link inspection, all documented in `QA_REPORT.md`.

### D14 — Screenshot-free asset generation

OG image and Apple touch icon are generated deterministically by
`scripts/generate-brand-assets.py` from the same tokens as the site, so they are reproducible and
contain no stock imagery or fabricated product screenshots.

### D15 — Nothing is committed or deployed

The deploy workflow publishes on push to `main`. All work is left in the working tree for owner review;
production deployment requires explicit approval.

### D16 — Token adjustments during implementation

`--faint` was darkened in both themes (dark `#6B8079 → #7A9288`, light `#647C70 → #5A7166`) because the
initial values measured 4.65:1 and 4.29:1; the light value failed AA. Both now exceed 4.5:1 on every
surface they are used on. Light-theme division accents were darkened from the neon variants so they
pass text contrast on `#F7FAF8`. Recorded per the "document any necessary adjustments" instruction.
