# Graph Report - blxnkl1  (2026-12-03)

## Corpus Check
- 113 files · ~56,938 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .ini 1, .mako 1)

## Summary
- 811 nodes · 1899 edges · 39 communities (32 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `99da6fdd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- config.ts
- HeroOrganism.tsx
- Locale
- main.py
- environment
- particles/shapes.ts
- (en)/layout.tsx
- useCinematicSectionTransitions.ts
- steps
- directus.ts
- compilerOptions
- dependencies
- devDependencies
- react
- NarrativeScene.tsx
- generate-brand-assets.py
- boundary.ts
- blxnkl1 — Blank the First
- capture-ui-review.mjs
- env.py
- Galaxy.tsx
- eslint.config.mjs
- scripts
- SectionNav.tsx
- CardDeck.tsx
- handle_contact_form
- tailwindcss
- 9d0752fa5fcb_initial.py
- OrganismQualityController
- global.d.ts
- transitions.ts
- caniuse-lite@^1.0.30001829
- OrganismTrail
- NarrativeScene.tsx
- CinematicTransitionController
- .start
- quality.ts

## God Nodes (most connected - your core abstractions)
1. `Locale` - 53 edges
2. `useCinematicSectionTransitions()` - 44 edges
3. `localeHref()` - 36 edges
4. `CinematicTransitionController` - 31 edges
5. `react` - 30 edges
6. `next` - 28 edges
7. `Dictionary` - 24 edges
8. `getDictionary()` - 20 edges
9. `BrandMark()` - 19 edges
10. `clamp()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `NavItem` --references--> `Dictionary`  [EXTRACTED]
  src/content/navigation.ts → src/i18n/dictionaries/en.ts
- `LabelOptions` --references--> `Locale`  [EXTRACTED]
  src/components/narrative/scene/cardLabel.ts → src/i18n/config.ts
- `PageMetadataOptions` --references--> `Locale`  [EXTRACTED]
  src/lib/seo.ts → src/i18n/config.ts
- `EnglishPage()` --calls--> `resolveRoute()`  [EXTRACTED]
  src/app/(en)/[[...slug]]/page.tsx → src/lib/routes.tsx
- `PersianPage()` --calls--> `resolveRoute()`  [EXTRACTED]
  src/app/(fa)/fa/[[...slug]]/page.tsx → src/lib/routes.tsx

## Import Cycles
- None detected.

## Communities (39 total, 7 thin omitted)

### Community 0 - "config.ts"
Cohesion: 0.06
Nodes (86): dynamic, sitemap(), BrandMark(), DivisionCard(), DivisionCardProps, ProductCard(), ProductCardProps, ProjectCard() (+78 more)

### Community 1 - "HeroOrganism.tsx"
Cohesion: 0.15
Nodes (18): buildOrganismGeometry(), computeOrganismLayout(), detectOrganismCapability(), ORGANISM_PALETTES, ORGANISM_TIERS, OrganismCapability, OrganismLayout, OrganismPalette (+10 more)

### Community 2 - "Locale"
Cohesion: 0.06
Nodes (54): LocaleSwitch(), LocaleSwitchProps, SiteHeader(), SiteHeaderProps, useActivePath(), ThemeToggle(), ThemeToggleProps, NarrativeDock() (+46 more)

### Community 3 - "main.py"
Cohesion: 0.13
Nodes (3): ContactRequest, lifespan(), send_contact_email()

### Community 4 - "environment"
Cohesion: 0.04
Nodes (45): build, container_name, depends_on, environment, ports, restart, context, dockerfile (+37 more)

### Community 5 - "particles/shapes.ts"
Cohesion: 0.07
Nodes (40): ParticleBackgroundProps, StaticFallbackLayers(), CanvasBoundary, chooseParticleCount(), easeOutCubic(), ParticleField(), ParticleFieldProps, ParticleScene() (+32 more)

### Community 6 - "(en)/layout.tsx"
Cohesion: 0.06
Nodes (40): nextConfig, next, dict, EnglishRootLayout(), jsonLd, metadata, viewport, dynamicParams (+32 more)

### Community 7 - "useCinematicSectionTransitions.ts"
Cohesion: 0.08
Nodes (42): resolveGate(), viewportAspect(), DOWNWARD_KEYS, INTERACTIVE_TARGET_SELECTOR, isDownwardKey(), isDownwardSwipe(), isDownwardWheel(), isEditableTarget() (+34 more)

### Community 8 - "steps"
Cohesion: 0.07
Nodes (28): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+20 more)

### Community 9 - "directus.ts"
Cohesion: 0.19
Nodes (13): UpdateEntry, UpdateKind, repositoryUpdates, getUpdatesProvider(), createDirectusProvider(), DirectusUpdateRow, FIELDS, kinds (+5 more)

### Community 10 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 11 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, framer-motion@^12.34.0, next@16.1.6, react@19.2.3, react-dom@19.2.3, @react-three/drei@^10.7.7, @react-three/fiber@^9.5.0, three@^0.182.0 (+9 more)

### Community 12 - "devDependencies"
Cohesion: 0.15
Nodes (18): devDependencies, autoprefixer@^10.4.24, postcss@^8.5.6, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5 (+10 more)

### Community 13 - "react"
Cohesion: 0.25
Nodes (16): react, clamp(), damp(), easeOutCubic(), lerp(), smoothstep(), NarrativeLoader(), NarrativeLoaderProps (+8 more)

### Community 14 - "NarrativeScene.tsx"
Cohesion: 0.25
Nodes (8): BRACKET_MARK, BRACKET_PATHS, BracketMarkGeometries, bracketOutline(), cache, getBracketMarkGeometries(), shapeFromPoints(), BrandMarkProps

### Community 15 - "generate-brand-assets.py"
Cohesion: 0.31
Nodes (5): build_og(), build_touch_icon(), draw_brackets(), draw_tracked(), load_font()

### Community 16 - "boundary.ts"
Cohesion: 0.09
Nodes (27): boundary, list, ARRIVE_EPS, BoundaryGate, BoundaryGeometryEnv, clampScroll(), CONTENT_ENTRY_PROGRESS, destinationAnchor() (+19 more)

### Community 17 - "blxnkl1 — Blank the First"
Cohesion: 0.17
Nodes (11): blxnkl1 — Blank the First, Content, Deployment, Features, Installation, License, Local preview of the export, Production Build (+3 more)

### Community 18 - "capture-ui-review.mjs"
Cohesion: 0.15
Nodes (3): OUT, cases, OUT

### Community 19 - "env.py"
Cohesion: 0.16
Nodes (4): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online()

### Community 21 - "Galaxy.tsx"
Cohesion: 0.21
Nodes (9): buildGalaxy(), clamp01(), Galaxy(), smoothstep01(), streamFromProgress(), GALAXY_FRAGMENT, GALAXY_VERTEX, FrameRateSampler (+1 more)

### Community 22 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.1.6, eslint, eslint-config-next

### Community 23 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, typecheck

### Community 24 - "SectionNav.tsx"
Cohesion: 0.53
Nodes (4): SectionNav(), SectionNavItem, readingOffset(), useActiveSection()

### Community 25 - "CardDeck.tsx"
Cohesion: 0.14
Nodes (20): @react-three/fiber, three, HeroOrganismProps, CardDeckProps, LIGHT_ACCENTS, createCardLabelTexture(), LabelOptions, wrapLines() (+12 more)

### Community 28 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 34 - "transitions.ts"
Cohesion: 0.33
Nodes (3): CINEMATIC_BOUNDARY_IDS, CinematicBoundary, UseCinematicSectionTransitionsOptions

### Community 35 - "caniuse-lite@^1.0.30001829"
Cohesion: 0.33
Nodes (4): caniuse-lite@^1.0.30001829, @tsparticles/engine@^4.2.1, caniuse-lite, @tsparticles/engine

### Community 37 - "NarrativeScene.tsx"
Cohesion: 0.21
Nodes (8): NarrativeScene(), NarrativeSceneProps, SceneBoundary, SceneCanvas, StaticBackdrop(), isMobileViewport(), MOBILE_BREAKPOINT_PX, NarrativeProgress

### Community 40 - "CinematicTransitionController"
Cohesion: 0.10
Nodes (13): GalaxyProps, CinematicTransitionController, CinematicTransitionControllerOptions, clamp01(), clearState(), streamFromProgress(), CinematicTransitionState, SectionTransitionState (+5 more)

### Community 43 - ".start"
Cohesion: 0.25
Nodes (7): FLOW_SCALE_Y_MAX, FLOW_SCALE_Y_MIN, FLOW_STREAM, SCENE_VISIBLE_HEIGHT, streamScaleFor(), streamScaleYFor(), qualityProfile()

### Community 47 - "quality.ts"
Cohesion: 0.36
Nodes (9): capQuality(), clampIndex(), downgrade(), indexOf(), resolveTransitionQuality(), TRANSITION_QUALITY_ORDER, TRANSITION_QUALITY_PROFILES, TransitionCapabilityInput (+1 more)

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `config.ts`, `HeroOrganism.tsx`, `Locale`, `NarrativeScene.tsx`, `(en)/layout.tsx`, `useCinematicSectionTransitions.ts`, `particles/shapes.ts`, `dependencies`, `devDependencies`, `Galaxy.tsx`, `SectionNav.tsx`, `CardDeck.tsx`?**
  _High betweenness centrality (0.174) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `useCinematicSectionTransitions()` (e.g. with `.complete()` and `.finish()`) actually correct?**
  _`useCinematicSectionTransitions()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `config.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.062384275744195986 - nodes in this community are weakly interconnected._
- **Why does `next` connect `(en)/layout.tsx` to `config.ts`, `Locale`, `NarrativeScene.tsx`, `dependencies`, `devDependencies`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Locale` be split into smaller, more focused modules?**
  _Cohesion score 0.06196291270918137 - nodes in this community are weakly interconnected._
- **Why does `Locale` connect `Locale` to `config.ts`, `NarrativeScene.tsx`, `(en)/layout.tsx`, `react`, `CardDeck.tsx`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `main.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1286549707602339 - nodes in this community are weakly interconnected._