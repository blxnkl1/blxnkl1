# blxnkl1 — Blank the First

The official website of **blxnkl1**, an independent technology group building its own software,
research, games, and security products. This repository is the project's main brand website.

- Four divisions: `blxnkl1 apps`, `blxnkl1 labs`, `blxnkl1 games`, `blxnkl1 sec`
- Static site export: `npm run build` produces a deployable `out/` directory for any static host

## Features

- **Bilingual**: English at `/`, Persian (`فارسی`) at `/fa`
- **RTL support**: Persian layouts render `dir="rtl"`; English is LTR
- **Light and dark themes**: dark by default, persisted, no flash of the wrong theme
- **Interactive Three.js visual experience**: GPU scene and particle field with custom shaders
- **Responsive layouts**: mobile-first Tailwind CSS, reduced-motion support
- **Static site export**: no server required at runtime (`output: "export"`)
- **Generated SEO**: build-time `sitemap.xml`, `robots.txt`, hreflang, JSON-LD metadata

## Technologies

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3 + CSS-variable design tokens |
| 3D | three.js + `@react-three/fiber` + `@react-three/drei`, custom shaders |
| Fonts | Space Grotesk (Latin) + Vazirmatn (Persian) via `next/font/google` |
| Content | Typed repository content + provider-agnostic CMS adapter (`src/lib/cms`, optional Directus) |

## Requirements

- **Node.js 20** (`.nvmrc`; the GitHub Actions workflow uses Node 20). No `engines` field is pinned in `package.json`.
- **npm** with `package-lock.json` (lockfileVersion 3); use `npm ci` for clean installs. No `packageManager` field is pinned.

```bash
nvm use   # reads .nvmrc
```

## Installation

```bash
npm install          # or: npm ci
npm run dev          # local development → http://localhost:3000
```

Other scripts (see `package.json`):

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
```

## Production Build

```bash
npm run build
```

This type-checks and prerenders every route, generating a fully static site in **`out/`**.
`out/` is generated output (git-ignored), not source; it can be reproduced from the repository
with the command above and consumed directly by any static hosting provider.

Both locales are exported: English entry point `out/index.html`, Persian entry point `out/fa/index.html`
(with `trailingSlash`, routes are emitted as directories with `index.html`).

No server-only features are used (no API routes, no middleware, no ISR); images are unoptimized for
static export. There is no dependency on a running Next.js server. The packaged `npm start`
(`next start`) is **not** applicable to a static export.

### Local preview of the export

Serve `out/` with any static file server (there is no dedicated project script), e.g.:

```bash
npx serve out
# or
npx http-server out
```

## Deployment

Static hosting; no server runtime required. This repository is prepared for **Cloudflare Pages**
(no account, DNS, or domain configuration has been set up or verified here):

| Setting | Value |
|---|---|
| Framework preset | Next.js Static Export |
| Build command | `npm run build` |
| Build output directory | `out` |
| Node.js version | `20` |

Environment variables (`DIRECTUS_URL`, `DIRECTUS_TOKEN`) are optional at build time for the updates
feed; without them the repository fallback content is used.

**Conflict note:** the repository also ships `.github/workflows/deploy.yml`, which publishes `out/`
to **GitHub Pages** (and reads `public/CNAME`). That workflow is unrelated to Cloudflare Pages and
remains untouched. Pick one host — smallest safe adjustment is to leave the workflow in place and
choose either GitHub Pages *or* Cloudflare Pages, not both; on Cloudflare, `public/CNAME` has no
effect and custom domains are configured in the Cloudflare dashboard. Nothing here claims the site
is already deployed.

## Repository Structure

```
src/
├── app/                 App Router
│   ├── (en)/            English root layout, catch-all route
│   ├── (fa)/fa/         Persian root layout (dir="rtl"), catch-all route
│   ├── global-not-found.tsx
│   ├── sitemap.ts       generated at build time
│   ├── robots.ts        generated at build time
│   └── globals.css      design tokens
├── components/
│   ├── brand/ cards/ home/ layout/ projects/ system/ ui/
│   ├── narrative/       interactive Three.js scene
│   ├── views/           shared page views per locale
│   └── visual/          particle field + shapes
├── content/             typed divisions, products, projects, updates, routes
├── i18n/                locale config + en/fa dictionaries
└── lib/                 routes.tsx, seo.ts, theme.ts, fonts.ts, site.ts, particles/, cms/
public/                  static assets (images, favicon, CNAME, …)
scripts/                 build/QA helper scripts
backend/                 separate FastAPI service; not part of the static export
.github/workflows/       deploy.yml (GitHub Pages publishing of out/)
```

Routes are a single typed catch-all per locale resolved through `src/lib/routes.tsx`; both locales
share the same view components.

## Content

Catalogue entries not yet verified with the owner are marked `review: "draft"`, rendered with a
visible notice, and contain no invented dates, links, or capability claims. `/updates` reads through
`src/lib/cms` (repository fallback, or Directus when `DIRECTUS_URL`/`DIRECTUS_TOKEN` are set at
build time).

## License

No license file is present in this repository; all rights reserved by the owner.
