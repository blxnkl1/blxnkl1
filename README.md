# blxnkl1 — Blank the First

The official website of **blxnkl1**, an independent technology group building its own software, research, games, and security products.

- Four divisions: `blxnkl1 apps`, `blxnkl1 labs`, `blxnkl1 games`, `blxnkl1 sec`
- Bilingual: English (`/`) and Persian (`/fa`, RTL)
- Dual theme: dark (default) and light, persisted with no flash of the wrong theme
- Hero identity: a GPU-morphed particle field that forms the `[ ]` brand brackets

## Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router) | `output: "export"` — static HTML, no server |
| UI | React 19 + Tailwind CSS 3 | design tokens are CSS variables (`src/app/globals.css`) |
| 3D | three.js + @react-three/fiber | custom shader, two morph targets on the GPU |
| Motion | Framer Motion | entrance reveals only; honours reduced motion |
| Fonts | Inter (Latin) + Vazirmatn (Persian) | `next/font/google`, `display: swap` |
| Content | Typed repository content + CMS boundary | see `docs/rebrand/DECISIONS.md` |
| Deploy | GitHub Pages | `.github/workflows/deploy.yml` → `./out`, `public/CNAME` |

## Commands

```bash
npm install
npm run dev        # local development
npm run build      # production static export → ./out (type-checked)
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

`npm start` is not applicable: the project is exported statically. Serve `./out` with any static
file server to preview a production build.

## Project structure

```
src/
├── app/
│   ├── (en)/[[...slug]]/page.tsx      English routes (/, /apps, /products/fukan, …)
│   ├── (fa)/fa/[[...slug]]/page.tsx   Persian routes under /fa
│   ├── (en)/layout.tsx                <html lang="en" dir="ltr">
│   ├── (fa)/fa/layout.tsx             <html lang="fa" dir="rtl">
│   ├── global-not-found.tsx           static 404 for both locales
│   ├── sitemap.ts, robots.ts          generated at build time
│   └── globals.css                    design tokens + components
├── components/
│   ├── brand/, layout/, ui/, cards/   presentation
│   ├── home/, views/                  page composition
│   ├── projects/ProjectExplorer.tsx   division/status/type filtering
│   └── visual/                        particle field + per-page shapes
├── content/                           divisions, products, projects, updates, routes
├── i18n/                              locale config, dictionaries (en/fa), text helpers
└── lib/
    ├── particles/shapes.ts            procedural shape generators
    ├── cms/                           provider-agnostic updates adapter
    ├── routes.tsx                     route resolution per locale
    └── seo.ts                         metadata, hreflang, JSON-LD
```

Each locale has **one** catch-all route that resolves segments through
`src/lib/routes.tsx`, so the route table lives in one typed place; both locales share the same
view components.

## Content policy (important)

The catalogue contains the project names the owner nominated (Fukan, Damyar, Tachyon, MCCI,
Tesseract). Their public descriptions, statuses, and links **could not be verified** during the
rebuild, so every entry is marked `review: "draft"`. Drafts render with a visible notice and never
include invented release dates, links, screenshots, or capability claims.

To publish an entry: confirm the facts with the owner, replace the summary, set the real status,
and change `review` to `"verified"` in `src/content/products.ts` or `src/content/projects.ts`.
Divisions without a verified entry show an explicit empty state rather than filler projects.

## Updates feed (CMS)

`/updates` reads through a normalised adapter (`src/lib/cms`). Without CMS environment variables it
uses the repository fallback in `src/content/updates.ts`. To use Directus, set `DIRECTUS_URL` and
`DIRECTUS_TOKEN` at build time — the collection schema and setup steps are documented in
`docs/rebrand/IMPLEMENTATION_STATUS.md`.

## Documentation

All rebrand documentation lives in [`docs/rebrand`](docs/rebrand):
technical audit, current architecture, implementation plan, risk assessment, brand identity,
design system, decisions, implementation status, and QA report.

## License

No license file is present in this repository; all rights reserved by the owner.
