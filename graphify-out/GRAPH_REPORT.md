# Graph Report - blxnkl1  (2026-12-01)

## Corpus Check
- 113 files · ~59,224 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .ini 1, .mako 1)

## Summary
- 817 nodes · 1880 edges · 57 communities (49 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7252348a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Locale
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
- blxnkl1 — Website Brief
- BrandMark.tsx
- generate-brand-assets.py
- package.json
- blxnkl1 — Blank the First
- capture-ui-review.mjs
- Prototype Revision — Brand Mark, Loader, Interactive Hero & Galaxy Field
- 10. Founder review corrections — 2026-11-28 (authoritative)
- 3. Brand tokens
- eslint.config.mjs
- scripts
- SectionNav.tsx
- 10.7 Follow-up visual corrections — 2026-11-28
- 7. Technical stack
- 13. Prototype revision — visual refinement pass
- tailwindcss
- 1. Vision
- 4. Experience flow (scroll narrative)
- global.d.ts
- SceneCanvas.tsx
- CardDeck.tsx
- react
- OrganismTrail
- OrganismQualityController
- Dictionary
- CinematicTransitionController
- routes.tsx
- seo.ts
- transitionController.ts
- DivisionView.tsx
- config.ts
- env.py
- quality.ts
- BrandMark
- hourglass.ts
- localeHref
- Terrain.tsx
- CinematicTransitionState
- handle_contact_form
- NarrativeScene.tsx
- 9d0752fa5fcb_initial.py
- next.config.ts

## God Nodes (most connected - your core abstractions)
1. `Locale` - 53 edges
2. `useCinematicSectionTransitions()` - 38 edges
3. `localeHref()` - 36 edges
4. `react` - 30 edges
5. `next` - 28 edges
6. `CinematicTransitionController` - 27 edges
7. `BrandMark()` - 26 edges
8. `Dictionary` - 24 edges
9. `clamp()` - 20 edges
10. `getDictionary()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Typography` --references--> `clamp()`  [INFERRED]
  docs/brief.md → src/components/narrative/math.ts
- `LabelOptions` --references--> `Locale`  [EXTRACTED]
  src/components/narrative/scene/cardLabel.ts → src/i18n/config.ts
- `PageMetadataOptions` --references--> `Locale`  [EXTRACTED]
  src/lib/seo.ts → src/i18n/config.ts
- `TerrainProps` --references--> `NarrativeProgressRef`  [EXTRACTED]
  src/components/narrative/scene/Terrain.tsx → src/components/narrative/scroll.ts
- `EnglishPage()` --calls--> `resolveRoute()`  [EXTRACTED]
  src/app/(en)/[[...slug]]/page.tsx → src/lib/routes.tsx

## Import Cycles
- None detected.

## Communities (57 total, 8 thin omitted)

### Community 0 - "Locale"
Cohesion: 0.13
Nodes (23): DivisionCardProps, ProjectCardProps, UpdateCard(), UpdateCardProps, LocaleSwitchProps, FilterKey, FilterState, ProjectExplorerProps (+15 more)

### Community 1 - "HeroOrganism.tsx"
Cohesion: 0.15
Nodes (20): easeOutCubic(), buildOrganismGeometry(), HeroOrganism(), computeOrganismLayout(), detectOrganismCapability(), ORGANISM_PALETTES, ORGANISM_TIERS, OrganismCapability (+12 more)

### Community 2 - "Locale"
Cohesion: 0.07
Nodes (41): ThemeToggle(), ThemeToggleProps, NarrativeDock(), NarrativeDockProps, NarrativeExperience(), NarrativeExperienceProps, SECTION_IDS, NarrativeHeaderProps (+33 more)

### Community 3 - "main.py"
Cohesion: 0.13
Nodes (3): ContactRequest, lifespan(), send_contact_email()

### Community 4 - "environment"
Cohesion: 0.04
Nodes (45): build, container_name, depends_on, environment, ports, restart, context, dockerfile (+37 more)

### Community 5 - "particles/shapes.ts"
Cohesion: 0.07
Nodes (38): ResolvedTheme, ParticleBackgroundProps, StaticFallbackLayers(), CanvasBoundary, chooseParticleCount(), easeOutCubic(), ParticleField(), ParticleFieldProps (+30 more)

### Community 6 - "(en)/layout.tsx"
Cohesion: 0.13
Nodes (17): dict, EnglishRootLayout(), jsonLd, metadata, viewport, dict, jsonLd, metadata (+9 more)

### Community 7 - "useCinematicSectionTransitions.ts"
Cohesion: 0.10
Nodes (36): isBoundarySide(), resolveArmed(), DOWNWARD_KEYS, isDownwardKey(), isDownwardSwipe(), isDownwardWheel(), isEditableTarget(), isUpwardKey() (+28 more)

### Community 8 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+18 more)

### Community 9 - "directus.ts"
Cohesion: 0.18
Nodes (14): UpdateEntry, UpdateKind, repositoryUpdates, getUpdates(), getUpdatesProvider(), createDirectusProvider(), DirectusUpdateRow, FIELDS (+6 more)

### Community 10 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 11 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, next@16.1.6, react@19.2.3, react-dom@19.2.3, @react-three/fiber@^9.5.0, three@^0.182.0, @tsparticles/engine@^4.2.1, @tsparticles/react@^4.2.1 (+7 more)

### Community 12 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, autoprefixer@^10.4.24, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5, autoprefixer (+5 more)

### Community 13 - "blxnkl1 — Website Brief"
Cohesion: 0.18
Nodes (10): 10. Roadmap, 11. Open decisions, 12. Running the prototype, 2. Reference analysis, 5. Copy and content, 6. Responsive rules (landscape is not optional), 8. Performance budget, 9. Accessibility and resilience (+2 more)

### Community 14 - "BrandMark.tsx"
Cohesion: 0.28
Nodes (7): BRACKET_MARK, BRACKET_PATHS, BracketMarkGeometries, bracketOutline(), cache, getBracketMarkGeometries(), shapeFromPoints()

### Community 15 - "generate-brand-assets.py"
Cohesion: 0.31
Nodes (5): build_og(), build_touch_icon(), draw_brackets(), draw_tracked(), load_font()

### Community 16 - "package.json"
Cohesion: 0.20
Nodes (9): framer-motion@^12.34.0, @react-three/drei@^10.7.7, postcss@^8.5.6, name, private, version, framer-motion, postcss (+1 more)

### Community 17 - "blxnkl1 — Blank the First"
Cohesion: 0.22
Nodes (8): blxnkl1 — Blank the First, Commands, Content policy (important), Documentation, License, Project structure, Stack, Updates feed (CMS)

### Community 18 - "capture-ui-review.mjs"
Cohesion: 0.15
Nodes (3): OUT, cases, OUT

### Community 19 - "Prototype Revision — Brand Mark, Loader, Interactive Hero & Galaxy Field"
Cohesion: 0.25
Nodes (8): 1. Brand mark, 2. Loading experience, 3. Hero object — interactive luminous sphere, 4. Ambient particles — galaxy rather than dust, 5. Research and About glass panels, 6. Finale mark, Implementation and acceptance notes, Prototype Revision — Brand Mark, Loader, Interactive Hero & Galaxy Field

### Community 20 - "10. Founder review corrections — 2026-11-28 (authoritative)"
Cohesion: 0.29
Nodes (7): 10.1 Exact brand mark, 10.2 Hero sphere — geometry must read as a sphere, 10.3 Galactic particles — size, legibility and coverage, 10.4 Research and About — distinct glass palettes, 10.5 Research layout, 10.6 Acceptance checks for this revision, 10. Founder review corrections — 2026-11-28 (authoritative)

### Community 21 - "3. Brand tokens"
Cohesion: 0.33
Nodes (6): 3. Brand tokens, Colour — master brand (green), Division accents, Motion principles, Supporting, Typography

### Community 22 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.1.6, eslint, eslint-config-next

### Community 23 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, typecheck

### Community 24 - "SectionNav.tsx"
Cohesion: 0.53
Nodes (4): SectionNav(), SectionNavItem, readingOffset(), useActiveSection()

### Community 25 - "10.7 Follow-up visual corrections — 2026-11-28"
Cohesion: 0.40
Nodes (5): 10.7 Follow-up visual corrections — 2026-11-28, Acceptance checks, Brand bracket spacing, Finale 3D mark, Particle density and visibility

### Community 26 - "7. Technical stack"
Cohesion: 0.40
Nodes (5): 7. Technical stack, Production (recommended), Prototype (this delivery), Scroll → scene bridge, Suggested structure

### Community 27 - "13. Prototype revision — visual refinement pass"
Cohesion: 0.50
Nodes (4): 13. Prototype revision — visual refinement pass, Deliberately unchanged, Implemented in the HTML prototype, Still required before production implementation

### Community 28 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 29 - "1. Vision"
Cohesion: 0.67
Nodes (3): 1. Vision, Primary job of the site, What the visitor should feel

### Community 30 - "4. Experience flow (scroll narrative)"
Cohesion: 0.67
Nodes (3): 4. Experience flow (scroll narrative), Card deck mechanics (Divisions and Projects), Chrome UI (always present)

### Community 34 - "SceneCanvas.tsx"
Cohesion: 0.25
Nodes (10): @react-three/fiber, FinaleMark(), buildGalaxy(), clamp01(), Galaxy(), hourglassFromProgress(), smoothstep01(), SceneContents() (+2 more)

### Community 35 - "CardDeck.tsx"
Cohesion: 0.22
Nodes (14): three, clamp(), damp(), lerp(), smoothstep(), NarrativeLoader(), NarrativeLoaderProps, ACCENT_MAP (+6 more)

### Community 36 - "react"
Cohesion: 0.38
Nodes (7): react, HeroOrganismProps, CardDeckProps, FinaleMarkProps, SceneCanvasProps, SceneInput, NarrativeProgressRef

### Community 39 - "Dictionary"
Cohesion: 0.17
Nodes (16): dynamic, LocaleSwitch(), SiteChromeProps, SiteFooter(), SiteFooterProps, SiteHeader(), SiteHeaderProps, useActivePath() (+8 more)

### Community 40 - "CinematicTransitionController"
Cohesion: 0.14
Nodes (7): hourglassScaleFor(), hourglassScaleYFor(), qualityProfile(), CinematicTransitionController, clamp01(), hourglassFromProgress(), TransitionPhase

### Community 41 - "routes.tsx"
Cohesion: 0.25
Nodes (14): ProjectExplorer(), PageHero(), PageHeroProps, ProductsView(), ProjectsView(), UpdatesView(), divisions, products (+6 more)

### Community 42 - "seo.ts"
Cohesion: 0.14
Nodes (17): dynamicParams, EnglishPage(), generateMetadata(), generateStaticParams(), PageProps, dynamicParams, generateMetadata(), generateStaticParams() (+9 more)

### Community 43 - "transitionController.ts"
Cohesion: 0.18
Nodes (16): ARRIVE_EPS, clampScroll(), destinationFor(), EDGE_EPS, MeasuredBoundary, PROGRESS_EPS, targetChapterIdFor(), TRANSITION_COMPLETE (+8 more)

### Community 44 - "DivisionView.tsx"
Cohesion: 0.33
Nodes (13): ProductCard(), ProductCardProps, ProjectCard(), ReviewChip(), StatusChip(), TypeChip(), DivisionView(), shapeFor() (+5 more)

### Community 45 - "config.ts"
Cohesion: 0.21
Nodes (11): next, dynamic, sitemap(), HomeHero(), NarrativeHeader(), absoluteUrl(), defaultLocale, localeMeta (+3 more)

### Community 46 - "env.py"
Cohesion: 0.16
Nodes (4): do_run_migrations(), run_async_migrations(), run_migrations_offline(), run_migrations_online()

### Community 47 - "quality.ts"
Cohesion: 0.25
Nodes (12): capQuality(), clampIndex(), downgrade(), indexOf(), resolveTransitionQuality(), TRANSITION_QUALITY_ORDER, TRANSITION_QUALITY_PROFILES, TransitionCapabilityInput (+4 more)

### Community 48 - "BrandMark"
Cohesion: 0.31
Nodes (8): GlobalNotFound(), metadata, BrandMark(), BrandMarkProps, AboutView(), ParticleBackground(), ParticleField, StaticBracket()

### Community 49 - "hourglass.ts"
Cohesion: 0.21
Nodes (11): FlowDirection, HOURGLASS, HOURGLASS_SCALE_Y_MAX, HOURGLASS_SCALE_Y_MIN, hourglassPosition(), hourglassRadius(), HourglassSample, pseudoRandom() (+3 more)

### Community 50 - "localeHref"
Cohesion: 0.36
Nodes (10): DivisionCard(), AboutSection(), DivisionsSection(), FeaturedProductsSection(), ProjectsPreviewSection(), ResearchSection(), UpdatesSection(), SectionHeading() (+2 more)

### Community 51 - "Terrain.tsx"
Cohesion: 0.20
Nodes (10): CARD_FRAGMENT, CARD_VERTEX, GALAXY_FRAGMENT, GALAXY_HOURGLASS, GALAXY_VERTEX, SIMPLEX_NOISE, TERRAIN_FRAGMENT, TERRAIN_VERTEX (+2 more)

### Community 52 - "CinematicTransitionState"
Cohesion: 0.22
Nodes (7): NarrativeSceneProps, GalaxyProps, ArmedBoundary, clearState(), CinematicTransitionState, TransitionDirection, CinematicSectionTransitionsApi

### Community 54 - "NarrativeScene.tsx"
Cohesion: 0.43
Nodes (4): NarrativeScene(), SceneBoundary, SceneCanvas, StaticBackdrop()

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `Locale`, `HeroOrganism.tsx`, `Locale`, `CardDeck.tsx`, `SceneCanvas.tsx`, `particles/shapes.ts`, `(en)/layout.tsx`, `Dictionary`, `useCinematicSectionTransitions.ts`, `routes.tsx`, `dependencies`, `package.json`, `BrandMark`, `localeHref`, `Terrain.tsx`, `NarrativeScene.tsx`, `SectionNav.tsx`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `useCinematicSectionTransitions()` (e.g. with `.finish()` and `.isProgressComplete()`) actually correct?**
  _`useCinematicSectionTransitions()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `Locale` be split into smaller, more focused modules?**
  _Cohesion score 0.1330049261083744 - nodes in this community are weakly interconnected._
- **Why does `clamp()` connect `CardDeck.tsx` to `HeroOrganism.tsx`, `Locale`, `SceneCanvas.tsx`, `react`, `useCinematicSectionTransitions.ts`, `CinematicTransitionController`, `transitionController.ts`, `3. Brand tokens`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Should `Locale` be split into smaller, more focused modules?**
  _Cohesion score 0.06868686868686869 - nodes in this community are weakly interconnected._
- **Why does `Typography` connect `3. Brand tokens` to `CardDeck.tsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `main.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1286549707602339 - nodes in this community are weakly interconnected._