# Technical Audit — TeamInfinity → blxnkl1

Date of audit: 2026-11-27
Auditor: implementation agent
Repository: `erfmollaey/teaminfinity` (branch `main`, 11 commits, working tree clean except untracked `.nojekyll`)

This audit was produced by reading the source code, not from previous descriptions of it.

---

## 1. Repository structure (as found)

```
.
├── .github/workflows/deploy.yml      GitHub Pages deploy (build → ./out → upload-pages-artifact)
├── backend/                          FastAPI contact API (SQLAlchemy + Alembic + SMTP)
│   ├── main.py                       POST /api/contact, rate limited, writes to Postgres
│   ├── migrations/                   Alembic environment + initial revision
│   ├── Dockerfile, requirements.txt, alembic.ini, .env (untracked secret file)
├── public/
│   ├── works/{nfinite-art,nsale,persian-grid,cyber-core}.png   template portfolio screenshots
│   ├── CNAME                         teaminfinity.ir
│   ├── upfork-verification.txt       third-party verification token
│   └── *.svg                         create-next-app placeholders (unused)
├── src/
│   ├── app/{layout,page,not-found}.tsx, globals.css, icon.ico
│   └── components/
│       ├── layout/Navbar.tsx
│       ├── sections/{Hero,About,Technologies,Works,Process,Contact}.tsx
│       ├── ui/GlobalCanvas.tsx        Three.js particle system
│       └── {FedeIn,TextFade}.tsx
├── Dockerfile, docker-compose.yml     Postgres + FastAPI + Next.js containers
├── next.config.ts, tailwind.config.ts, postcss.config.{js,mjs}, eslint.config.mjs
└── out/                               committed build output (git-ignored)
```

No `docs/` directory existed. No tests, no test runner, no CI beyond the Pages deploy workflow.

## 2. Framework and dependency versions

| Package | Declared | Installed | Notes |
|---|---|---|---|
| next | 16.1.6 | 16.1.6 | App Router, Turbopack build |
| react / react-dom | 19.2.3 | 19.2.3 | |
| three | ^0.182.0 | 0.182 | |
| @react-three/fiber | ^9.5.0 | 9.5 | |
| @react-three/drei | ^10.7.7 | 10.7 | **imported nowhere** |
| framer-motion | ^12.34.0 | 12.34 | |
| @tsparticles/{engine,react,slim} | ^4.2.1 | 4.2 | used only in the 404 page |
| tailwindcss | ^3.4.17 | 3.4.19 | v3 config (`tailwind.config.ts`) |
| @tailwindcss/postcss | ^4.3.1 | 4.3.1 | **stale duplicate config** |
| typescript | ^5 | 5.x | |
| eslint / eslint-config-next | ^9 / 16.1.6 | | flat config |

Baseline `npm run build`: **success in 7.5 s** (4 static routes). Emitted CSS is Tailwind **v3** output (34.5 kB), so `postcss.config.js` is the config Next actually loads. `postcss.config.mjs` (v4 plugin) and `@tailwindcss/postcss` are dead weight and a cross-environment risk.

## 3. Routing architecture

- `src/app/page.tsx` is the only content route.
- `src/app/not-found.tsx` (a client component using tsParticles).
- `output: 'export'` in `next.config.ts`: **the site is a static export** deployed to GitHub Pages. There is no Node server in production, therefore no API routes, middleware, ISR, or runtime dynamic rendering.
- No `basePath` (correct, `public/CNAME` serves the apex domain `teaminfinity.ir`).
- `trailingSlash` not set; Pages serves `out/404.html` for unknown paths.

## 4. Component architecture

- Root layout mounts `<Navbar />` and `<GlobalCanvas />`; `page.tsx` mounts **both again** → two navbars, two WebGL canvases, two scroll listeners, duplicated particle buffers in memory.
- All sections are client components (`"use client"`), even the ones with no interactivity.
- `FedeIn.tsx` (typo of "FadeIn"), untyped `any` props; `TextFade.tsx` is a word-by-word scroll-linked opacity reveal.
- `Navbar.tsx` is an in-page anchor menu (`#about`, `#technologies`, `#works`, `#process`, `#contact`) with a scroll-to-section handler and a full-screen mobile overlay.
- The footer is inline in `page.tsx`.

## 5. Styling system and design tokens

- `globals.css` is three Tailwind directives only: no CSS variables, no base styles, no focus styles, no reduced-motion rules.
- `tailwind.config.ts` defines a palette (`infinity.blue/red/gold/magenta/teal/bg/card`) with Persian comments; **most components ignore it** and use hard-coded hex (`#1c39bb`, `#701c1c`, `#ebb40f`, `#00a693`, `#ff5500`, `#020202`, `#050505`).
- No typography scale, no spacing tokens, no dark/light theming: the site is dark-only and hard-codes `bg-[#050505] text-white` on `<body>`.
- Persian text renders with Inter (no Persian typeface), and the document is always `lang="en"` / LTR.

## 6. Three.js / React Three Fiber implementation

`src/components/ui/GlobalCanvas.tsx`:

- One `<Canvas>` fixed full-viewport at `-z-10`, `pointer-events-none`, camera at `[0,0,20]`, fov 45.
- A single `THREE.Points` with `pointsMaterial` (additive blending, `depthWrite: false`, `sizeAttenuation`), `rotation.z` spin, gentle `rotation.y` drift.
- Mounted only after `useEffect` (client-only guard), behind a 3-second "LOADING / Mapping Core Constellations" overlay.

## 7. Particle generation and morphing algorithm

- Particle count: **500,000 desktop / 35,000 mobile**, chosen by `window.innerWidth < 768` in a `useState` initializer.
- Seven `Float32Array(count * 3)` buffers are pre-allocated in `useMemo` (galaxy, infinity, cube, wave, DNA, vortex, Damavand cone) — ~42 MB of Float32 on desktop (500k × 3 × 4 B × 7).
- Morphing is done **on the CPU in `useFrame`**: for every active particle, an eased lerp between a "from" and "to" buffer, written into the live position attribute, then `needsUpdate = true` each frame.
- Shape selection is a scroll-progress ladder with hard-coded thresholds (0.10 / 0.38 / 0.46 / 0.52 / 0.60 / 0.72 / 0.82) driven by `scrollY / (scrollHeight - innerHeight)`, lerped for smoothness.
- `setDrawRange` ramps 45k → 500k during load; particle size switches by scroll band; colors are lerped between six brand colors.

Assessment: the architecture (single r3f canvas + one Points + scroll-driven morph) is sound and worth preserving, but the CPU morph loop over up to 500k vertices per frame is the dominant cost, and the loading gate delays all content for 3 s. The shader-based morph (two attributes + `uMorph` uniform) keeps the same visual language at a fraction of the cost.

## 8. Animation and scroll interactions

- Framer Motion: hero fade-in, section reveals (`whileInView`), a horizontal scroll-hijack "Works" gallery (`400vh` → `x: -60%`), `useScroll` word-by-word text reveal over `500vh` in `About`, and `IntersectionObserver`-driven Process steps.
- Heavy scroll hijacking (500vh + 400vh) makes content hard to reach on mobile and couples layout to a fixed number of sections.

## 9. Responsive behaviour

- Mostly Tailwind `md:` breakpoints. Known issues in code/comments: mobile menu is a full-screen overlay with no focus trap or Escape handling; `Works` disables animation below 768 px via a `resize` listener; particle count depends on a one-time width check (no re-evaluation).
- No `viewport` metadata override; default Next viewport is used.

## 10. Theme implementation

None. Dark-only, hard-coded backgrounds. No `prefers-color-scheme` handling, no persistence, no `color-scheme` declaration.

## 11. SEO and metadata

- `metadata` in `layout.tsx`: title "Infinity™ | Limitless Tech", description "Next-gen Digital Experiences".
- No `metadataBase`, canonical URLs, Open Graph, Twitter cards, `hreflang`, sitemap, robots.txt, or structured data.
- `not-found.tsx` renders 404 content but is a client component (no meaningful metadata).
- Every page shares one title; there is no per-route metadata.

## 12. Deployment and build configuration

- `.github/workflows/deploy.yml`: Node 20, `npm ci`, `npm run build`, upload `./out`, `actions/deploy-pages@v4`. Triggers on push to `main`.
- `next.config.ts`: `output: 'export'`, `images.unoptimized: true`, **`typescript.ignoreBuildErrors: true`** (type errors cannot fail CI).
- `Dockerfile` + `docker-compose.yml` describe a three-container stack (Postgres, FastAPI, Next.js) that the static Pages deployment does not use.
- `.nojekyll` exists in the working tree but is **untracked**; the Pages artifact upload avoids Jekyll processing, so it is not strictly required, but it should be committed for local/other hosts.
- `tsconfig.json` includes non-existent `frontend/.next/types/**` paths.

## 13. Tests and CI

- No test framework, no test files, no `test` script. CI runs only build + deploy (and the build skips type checking).

## 14. Accessibility

- No skip link; no visible `:focus-visible` styling anywhere; nav links use `text-white/50` on near-black (≈ 5:1, borderline) and the footer uses `text-white/20` (≈ 1.7:1 — fails WCAG AA).
- Mobile menu button has no `aria-expanded`/`aria-controls`; overlay has no dialog semantics; Escape does not close it.
- Particle canvas is decorative but not hidden from assistive tech; no `prefers-reduced-motion` support.
- Heading order: `h1` appears in the loading overlay and again in the hero; no landmark structure beyond `<main>`.

## 15. Assets, fonts, logos, media

- Font: Inter via `next/font/google` (weights 100–900), variable `--font-inter` (not wired into Tailwind beyond `fontFamily.sans`).
- No `[ ]` logo asset exists — the brand symbol appears only implicitly in the particle infinity shape; the navbar wordmark is text "INFINITY™".
- `public/works/*.png`: four template portfolio screenshots (Nfinite Art, Cyber Sale/Nsale, Persian Grid, Cyber Core) — fictional placeholder portfolio items.
- `public/{file,globe,next,vercel,window}.svg`: create-next-app leftovers, unused.
- `public/CNAME` (teaminfinity.ir) and `public/upfork-verification.txt` (third-party verification token) must be preserved.

## 16. Content inventory and disposition

| Current section | Purpose today | Disposition |
|---|---|---|
| Loading overlay (3 s) | Particle intro gate | **Removed** — blocks content/LCP; particle intro folded into the hero |
| Hero — "CREATIVE STUDIO" | Creative-studio positioning | **Replaced** — `BLANK THE FIRST.` / `Building Beyond the Known.` |
| About — "Persian aesthetics + full-stack" scroll text | Studio ethos | **Replaced** — brand philosophy, four divisions |
| Technologies — stack cards | Client-service capability pitch | **Replaced** — division/technology outlook (no service pitch) |
| Works — 4 template projects with screenshots | Fake portfolio | **Removed** — replaced by real product/project catalogue with filters |
| Process — discovery/design/execution/deploy | Client engagement process | **Removed** — agency acquisition content |
| Contact — form POSTing to `localhost:8000` | Lead capture | **Replaced** — minimal contact channel in footer; form and backend call removed |
| Navbar — 5 anchor links | Single-page portfolio | **Replaced** — division-centric route navigation |
| 404 (tsParticles "?") | Custom 404 | **Redesigned** — brand-consistent, bilingual, static (drops the tsParticles runtime) |
| Footer — "© Infinity™ | Engineered for Infinity" | Minimal | **Replaced** — divisions, products, projects, GitHub, legal, language |

Nothing in the existing site can be preserved as content: every section carries creative-studio positioning or fictional portfolio data.

## 17. Findings that constrain the rebuild

1. **Static export is a hard constraint** (GitHub Pages + CNAME). No server routes, no middleware, no runtime CMS fetch. A CMS can only be consumed at build time, and i18n must be expressed as explicit route folders, not middleware rewriting.
2. **Type checking is disabled in the build** — must be re-enabled to make "CI passes" meaningful.
3. **Tailwind config ambiguity** (v3 `postcss.config.js` vs v4 `postcss.config.mjs`) must be resolved, or styles can silently vanish on another machine.
4. **The particle engine must not block first paint**, and 500k CPU-morphed particles are not acceptable on mid-range mobile.
5. Any Persian route needs `dir="rtl"` on `<html>`, which forces locale-aware root layouts.
6. Deployment must not be triggered: the workflow deploys `main` on push, so changes stay uncommitted/unpushed.

## 18. Not verifiable from this environment

- The real status, public visibility, descriptions, and links of Fukan, Damyar, Tachyon, MCCI, and Tesseract (no access to the owner's repositories, hosting, or private code). Content entries are therefore shipped as clearly-marked drafts pending owner verification; no release dates, download links, screenshots, or metrics are published.
- Production analytics / field performance data (none configured in the repository).
