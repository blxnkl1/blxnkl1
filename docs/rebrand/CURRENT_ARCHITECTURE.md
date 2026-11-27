# Current Architecture (pre-rebrand baseline)

This document describes the site as it exists on `main` **before** the rebrand work, so the diff can be reviewed against a factual baseline.

## Runtime topology

```
GitHub push (main)
  └─ GitHub Actions (.github/workflows/deploy.yml)
       ├─ npm ci            (Node 20)
       ├─ next build        (output: 'export' → ./out)
       └─ upload-pages-artifact ./out → GitHub Pages (CNAME: teaminfinity.ir)
```

The deployed artifact is **pure static HTML/CSS/JS**. The `Dockerfile` / `docker-compose.yml` / `backend/` FastAPI stack is not part of the live site: the only consumer of the API was `Contact.tsx`, hard-coded to `http://localhost:8000/api/contact`, so the form never worked in production.

## Next.js app tree (baseline)

```
src/app/
├── layout.tsx      html[lang=en] → Navbar + GlobalCanvas + <main>{children}</main>
├── page.tsx        GlobalCanvas + Navbar + Hero · About · Technologies · Works · Process · Contact + footer
├── not-found.tsx   "use client", tsParticles masked by a "?" glyph
├── globals.css     @tailwind base/components/utilities  (nothing else)
└── icon.ico
```

Two defects are structural rather than cosmetic:

1. `layout.tsx` and `page.tsx` both render `Navbar` and `GlobalCanvas` → duplicate mounts.
2. Type checking is disabled at build time (`typescript.ignoreBuildErrors: true`).

## Rendering model

| Concern | Baseline |
|---|---|
| Rendering | Static export; all content components are `"use client"` |
| Data source | Hard-coded arrays inside components (`Works`, `Technologies`, `Process`) |
| Language | English only; `<html lang="en">`; Persian words used decoratively in comments only |
| Direction | LTR only |
| Theme | Dark only; colours hard-coded per component |
| Fonts | Inter (100–900) via `next/font/google`; default Tailwind fallback for everything else |
| CSS | Tailwind 3 with an unenforced palette in `tailwind.config.ts` + ad-hoc hex values |
| Images | `next/image` with `unoptimized` (static export), four PNG "portfolio" screenshots |
| Animation | Framer Motion (scroll hijack, reveals) + r3f/three particle morph |

## Particle pipeline (baseline)

```
GlobalCanvas (client, mounted after effect)
└── <Canvas camera=[0,0,20] fov=45>
    └── Scene
        ├── useState(isMobile)          → count 35k vs 500k
        ├── useMemo                      → 7 × Float32Array(count×3) shape buffers
        ├── useEffect(scroll)            → scroll progress ref (0..1)
        ├── useFrame
        │     ├── lerp scroll → pick from/to buffer by threshold ladder
        │     ├── per-particle eased lerp (CPU, up to 500k/frame)
        │     ├── setDrawRange(load ramp)
        │     ├── material colour lerp + size by band
        │     └── group rotation drift
        └── <points> + bufferGeometry + pointsMaterial(additive)
```

Shape generators (all procedural, in-memory): galaxy spiral, infinity curve, cube, wave plane, DNA double helix, vortex, Mount Damavand cone.

Performance profile (from code, not measured in lab): 500k × (7 buffered shapes) ≈ 42 MB retained GPU/JS memory; per-frame JS work proportional to active particle count; 3 s overlay before the hero is interactive; no offscreen pause, no reduced-motion path, no WebGL failure fallback.

## Content and IA (baseline)

Single page, in-page anchors: Hero (creative studio), About, Technologies, Works (4 fictional projects), Process (agency delivery phases), Contact (lead form). No routes for divisions, products, projects, about, or updates.

## Deployment constraints that follow

- All future routes must be statically generatable (`generateStaticParams` or fixed segments).
- Locale must be encoded in the folder structure (`/fa/...`), because `output: 'export'` has no middleware to rewrite paths.
- A CMS can only be queried at **build time**; every page must also render with a repository fallback.
- GitHub Pages serves `out/404.html`; with multiple root layouts a `global-not-found` entry is required (Next ≥ 15.4).
- Pushing to `main` deploys to production — the rebrand must remain uncommitted until the owner approves.
