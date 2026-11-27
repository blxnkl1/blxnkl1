# blxnkl1 — Design Implementation Plan

**Phase:** Visual Prototype & Design Implementation Plan
**Scope boundary:** This document and the isolated prototype in `prototypes/blxnkl1-visual/` are exploratory. **Nothing here is authorized to modify production, integrate into the app, or deploy.** Production source is treated as read-only.

---

## 0. Grounding in this repository

Current production stack (read from `package.json`, `next.config.ts`, `docs/rebrand/CURRENT_ARCHITECTURE.md` — **not modified**):

| Concern | Production today | Implication for this plan |
|---|---|---|
| Framework | **Next.js 16.1.6**, App Router, `output: 'export'` (pure static, GitHub Pages) | Keep static export; any scene system must be client-only + statically generatable; no server. |
| UI | **React 19.2.3** | Scene controller can be a client component; no framework migration. |
| Language | **TypeScript 5** (`strict`) | Type the scene state machine + project data. |
| Styling | **Tailwind CSS 3.4** + token CSS in `src/app/globals.css` | Extend tokens; do not replace. |
| Motion | **framer-motion 12.34** | Already present; use for scene content; no new motion lib. |
| 3D / particles | **three 0.182** + **@react-three/fiber 9** + **@react-three/drei 10** | **Reuse `src/components/visual/ParticleField.tsx`.** |
| Other | `@tsparticles/*` (legacy hero; see `ParticleBackground`/`GlobalCanvas` lineage) | Leave as-is; don't expand. |
| Brand | `[ ]` `BrandMark` (`src/components/brand/BrandMark.tsx`, viewBox `0 0 64 56`, stems x=7.5–21 / 43–56.5, full height 3.5–52.5, stroke 6, miter) | **Preserve glyph geometry.** |
| Theme | `data-theme` + `localStorage["blxnkl1-theme"]` + pre-paint `ThemeScript`; dark primary | Reuse; prototype uses a **separate** key `blxnkl1-proto-theme`. |
| Particle shapes | `src/lib/particles/shapes.ts`: `brackets \| structure \| grid \| neural \| energy \| security`; deterministic seeded `mulberry32`; `createShapeBuffer(shape,count)` | Reuse; add scene shapes as new generators. |
| Home shapes | `src/components/visual/shapes.ts`: `HOME_SHAPES`, `HOME_SCROLL_STOPS`; **`ParticleField` already does scroll-driven GPU morph** | The controlled-scene model **extends this**, doesn't replace it. |
| Content | `src/content/*.ts` (`divisions`, `products`, `projects`, types); **draft-by-default**, no invented facts; `DivisionId = apps\|labs\|games\|sec`; statuses locked | Reuse data layer; keep content policy. |
| Routing | `src/app/(en)/[[...slug]]`, `(fa)/fa/...`, `products/[slug]`, `projects/[slug]`, `divisions`, `output:export` | Project detail = real route; keep natural scroll. |
| i18n | en/fa + RTL; not in scope of this visual phase | Keep logical CSS props; morph mirrors for RTL (`rtl` in `ParticleField`). |

**Key finding:** production **already** ships scroll-driven particle shape morphing with a GPU shader, reduced-motion handling, WebGL fallback, theme swap, adaptive particle count, and offscreen pause (`src/components/visual/ParticleField.tsx`, `src/components/visual/shapes.ts`, `src/lib/particles/shapes.ts`, documented in `docs/rebrand/DESIGN_SYSTEM.md` §6/§10). The controlled-scene homepage should **extend `ParticleField`, not migrate rendering technology.** No new libraries are recommended.

### Reference-video grounding & limitation

The supplied reference archive containing four screen recordings **could not be accessed in this environment** (searched repo + `~/projects`, `~/Downloads`, `~/Desktop`, `~/Documents`, `~/Movies`, `~/Pictures`, `~/Public`, `~/Frontend`, `~/show`, `~/Music`, `~/Library/ScreenRecordings`; no `.mp4/.mov/.webm/.mkv/.avi`, no reference archive; no media playback tooling for inspection). **We do not claim to have inspected the original videos.** The prototype implements the **precise behaviors described in the phase brief for Video 2 and Video 3** and production's own morph evidence (`docs/rebrand/evidence/04-morph-scroll.png`, `after-08-morph-scroll.png`). See `REVIEW-REPORT.md` → "Reference fidelity" for what is faithful vs. approximated. **Verify against originals before committing to final art.**

**Video 2 (scroll scenes + shape morph) → implemented as:** full-viewport scenes; scroll = input to advance/reverse; coordinated transition; **primary shape morphs/transforms between scenes**; next-scene content appears in coordination; **mouse/scroll indicator**; scene progress `01 / 06`; forward/reverse; direct scene nav; repeated-input handling; **not aggressive scroll hijacking**; keyboard/touch/reduced-motion/focus/screen-reader/mobile support.

**Video 3 (layered spatial project showcase) → implemented as:** layered panels; perspective + depth; varied sizes/positions; controlled rotation/movement; meaningful image compositions; subtle hover/focus; clear titles + division labels; readable path to detail; **spatial gallery, not a flat grid**; mobile reduces depth/rotation + readable selection; keyboard-accessible alternative.

**Distinct blxnkl1 language:** master `[ ]`, green spectrum, dark/light, division accents, mono metadata, "Blank the First", independent technology group. Not a literal copy.

---

## 1. Proposed visual architecture

- **Isolated prototype first.** `prototypes/blxnkl1-visual/` (zero-dependency static HTML/CSS/JS ES modules) proves concepts; production stays untouched. Production port is a later phase.
- **Production target architecture** (recommendation, not applied):
  - **Scene layer** (`src/components/home/Scenes.tsx` + `useScenes` hook): controlled scenes on homepage only.
  - **Morph layer**: reuse `ParticleField`; drive `uMorph`/shape index from scene state instead of raw document scroll; add scene shapes to `src/lib/particles/shapes.ts`.
  - **Gallery layer** (`src/components/projects/SpatialGallery.tsx`): CSS-3D (+ optional r3f) panels; data from `src/content`.
  - **Project detail**: existing `projects/[slug]` / `products/[slug]`, **natural scroll**.
  - **Theme/division**: token CSS; `data-theme`; per-scene `--accent`.
  - **Hybrid scroll**: controlled scenes scoped to homepage container; natural scroll everywhere else + at scene boundaries.
- **Layering (z):** page bg → morph canvas → veil/grid → scene content → header/rail/progress → scroll indicator. Canvas `aria-hidden`, `pointer-events:none`; never gate content. (Mirrors `ParticleField` `-z-10`.)

---

## 2. Homepage scene structure

**Reasonable count derived from real content — 6 scenes** (matches brief's `01 / 06`; not arbitrary). Scene count is data-driven.

| # | Scene | Shape | Accent | Content |
|---|---|---|---|---|
| 01 | Hero / brand introduction | `brackets` | apps | `[ ]`, "Blank the First", independent tech group, CTAs |
| 02 | Divisions | `grid` | apps | four divisions + accents + links |
| 03 | Projects — spatial gallery | `stack` | labs | layered panels + enter detail |
| 04 | Infinite Toolbox | `toolbox` | apps | real project, **1000+ downloads** (user-provided) |
| 05 | Division spotlight (representative: **labs**) | `neural` | labs | division-specific treatment |
| 06 | Blank the First / close | `blank` | apps | `[ ]`, calm close, nav back |

**Natural-scroll (not scene-controlled):** project detail, division pages, long-form/docs/research, product pages. **Controlled scenes are scoped to the homepage scenes container only.** Long content inside a scene still scrolls naturally; scene snap uses `proximity`, never `mandatory`. **No global scroll hijack.**

---

## 3. Scene transition lifecycle

Per scene transition, explicit states. Both **forward** and **reverse** are symmetric; **morph progress is scrubbed by scroll**, so it's always reversible.

```
idle
  │  (input: wheel/trackpad · touch · key · button · direct-nav · scroll)
  ▼
scrolling / entering  ── scene k+1 reveal begins; morph scrubs k→k+1 with scroll
  │  (progress reaches snap point OR input ends)
  ▼
settling  ── snap to scene offset; morph eases to target shape; content finishes stagger
  │
  ▼
active (scene k+1; `aria-current`; progress updated; focus restored to scene heading region if navigated)
  │
  ▼
idle
```

- **`transitioning` guard (discrete steps):** for keyboard/button steps, a `transitioning` flag is set for ~600–650ms; repeated triggers during it are **collapsed/ignored**, not queued into extra scenes. (Prototype implements this; scroll-driven scrub itself needs no lock.)
- **Repeated scroll input:** native scrolling is never `preventDefault`-ed; scroll-snap `proximity`; `requestAnimationFrame`-throttled updates; thresholds + active-scene hysteresis prevent skipping. One gesture ≠ multiple scenes; reversing direction scrubs back.
- **Reversible:** scrolling up re-scrubs morph `k+1→k`; `step(-1)`; `ArrowUp/PageUp`; reverse button.
- **Interruptible:** new input during `settling` re-targets current progress; no queued chains.
- **No-JS / reduced-motion:** scenes render stacked + visible; no snap; no morph animation; no smooth scroll.

**Production variant to evaluate:** a stricter *locked-stepper* mode (intercept wheel/touch, one step per gesture, cooldown) closer to Video 2. **Trade-off:** locked-stepper is more faithful to the reference but risks aggressive hijacking + accessibility pitfalls; **recommend shipping scroll-driven scrub + snap first**, add locked-stepper behind a flag, default off. Document both; **unresolved decision** in §13.

---

## 4. Scroll input & state management

**Interaction state model:**

```ts
type ScenePhase = "idle" | "scrolling" | "settling" | "active";
interface SceneState {
  total: number; current: number;          // 0-based
  phase: ScenePhase;
  progress: number;                        // 0..1 within current scene
  direction: 1 | -1 | 0;
  transitioning: boolean;                  // discrete-step guard
  reducedMotion: boolean;
  noJs: boolean;
}
```

- **Inputs:** wheel (`{passive:true}`, no `preventDefault`), trackpad (native), touch (native + snap), keyboard, direct scene-nav buttons, `goToScene(i)`, `step(±1)`.
- **Derivation:** `scenePos = sceneIndex + localProgress`; `localProgress` from scene `getBoundingClientRect()` vs viewport; `current` = scene covering viewport midpoint (with nearest fallback); per-scene `--progress`/`--enter` CSS vars; morph `pos` fed to renderer. `requestAnimationFrame` throttle; `ResizeObserver`.
- **Keyboard (scene scope, never when typing/on a control):** `ArrowDown/PageDown` next, `ArrowUp/PageUp` prev, `Home` first, `End` last, `Tab`/`Shift+Tab` normal focus, `Enter/Space` activate links/buttons, `Esc` close any overlay. Reduced motion → instant.
- **Focus management:** on programmatic `goToScene`, move focus to scene container/heading (`tabindex="-1"`); restore on reverse; scene has `aria-labelledby`; visible `:focus-visible`. Skip-link to `#main`.
- **Screen readers:** scenes are `<section aria-labelledby>`; progress `aria-live="polite"`; `aria-current` on active scene-nav; canvas `aria-hidden`; controls real `<button>/<a>`; visible text never conveyed by color/position only; no info only in morph.
- **Touch:** rely on native touch scroll + snap; no custom drag that blocks scroll; `pointer` events for gallery tilt are progressive enhancement only.
- **Repeated input:** see §3. **Reduced motion:** `matchMedia('(prefers-reduced-motion: reduce)')` → no smooth scroll/snap/drift/morph; snap to integer shape; reveal always-on; static scroll hint; honor live changes. **Focus/visibility:** pause rendering when hidden/offscreen (`visibilitychange`, `IntersectionObserver`, production already does `scrollY < innerHeight*2.2` + `active`).

---

## 5. Shape morphing approach

- **Persistent primary visual** (production `ParticleField`, fixed `-z-10` canvas) whose **shape index is driven by scene `scenePos`**, not raw page scroll.
- **Particles are a set of equal-count procedural buffers**; morph is `mix(position, aEnd, uMorph)` in the **vertex shader** (GPU); per-frame JS constant. Bake current interpolation into `position`, repoint `aEnd`, reset `uMorph` on target change (production pattern).
- **Easing** `easeOutCubic` / `easeInOut`; coordinated with scene content reveal (same `progress`). **Color** lerps current scene accent → next; **additive** on dark, **normal** on light (production). **Idle drift** small; **pointer parallax** ≤ ~0.16 rad; **disabled** in reduced motion.
- **Shapes:** reuse `brackets/structure/grid/neural/energy/security`; add scene shapes `stack`, `toolbox`, `blank`. **Brand `brackets` geometry must match `BrandMark`.** Always return to `brackets`.
- **Prototype note:** the isolated prototype uses a **dependency-free Canvas2D** morph to stay runnable with no build; production should reuse the existing **three.js** `ParticleField`. **No rendering-technology migration.**
- **Fallback:** `StaticBracket` + `StaticFallbackLayers`; `CanvasBoundary`; **no-WebGL + no-JS + reduced-motion** still show content + static `[ ]`. Canvas `aria-hidden`.

---

## 6. Project gallery architecture

- **Spatial, not a grid.** `.gallery` `perspective` + `transform-style: preserve-3d`; `.panel` absolute `translate3d` + `rotateX/Y` + `scale` + `--z`; varied `--w/--h`; layered `z-index`; scene-level reveal; per-panel **subtle hover/focus** `translateZ(+)`, scale, accent border; **optional pointer tilt** (≤4°, progressive enhancement, never required).
- **Panel anatomy:** image/visual composition (real logo where verified; abstract brand-mark/division art otherwise; **placeholder marked**); **division label + accent**; **title**; short description; **status** (when known); **review badge** (verified/draft/placeholder); **`View project →`** link. Real `<a href>`.
- **Data:** `src/content` `CatalogEntry`; **nothing invented**; `review` draft/verified; `status` locked; unknown → clean empty, no fabrication.
- **Infinite Toolbox:** real project, `blxnkl1 apps`, **`1000+ downloads` verbatim (user-provided; not exaggerated; not independently verified)**; real summary/tools from its README; logo; repository link **labeled unverified-online** unless confirmed. (See `projects.js`.)
- **Mobile/reduced-motion:** `perspective:none`; single readable column; no overlap; reduced rotation/depth; selection via links; keyboard alternative; `@media (hover:hover)` gates tilt.
- **Keyboard-accessible alternative:** linear list order in DOM; all panels tabbable; no info only on hover; pointer not required. (Could offer a "list view" toggle in production.)

---

## 7. Project detail navigation

- **Dedicated route, natural scroll** (existing `projects/[slug]` / `products/[slug]`; prototype `project.html?slug=`). **Not** a controlled scene.
- **Content:** name; **division** + accent; short description; **relevant visual previews** (real where verified; placeholder marked); **status when known**; **technology when verified**; **valid external links when available** (real, `rel="noopener noreferrer"`, labeled); **metric verbatim** (Infinite Toolbox `1000+ downloads`); clear **unknown = empty placeholder**, never invented.
- **Navigation:** `← back` to gallery; `aria-labelledby`; `<h1>` once; heading order; `←`/`→` related in same division; link to division page; restore scroll/focus on return. **Natural scrolling**; no scene controller. **No-JS** baseline where feasible (production static export); prototype renders detail from a local data module + `<noscript>`.
- **Prototype vs production:** prototype proves pattern; production maps to real `CatalogEntry` + verified content, no placeholders.

---

## 8. Theme & division accent architecture

- **Themes:** `data-theme="dark|light"` on `<html>`; **pre-paint inline script** (no flash); `localStorage`; `prefers-color-scheme` default; explicit choice wins; `color-scheme`. Prototype uses key `blxnkl1-proto-theme`; production uses `blxnkl1-theme`. **Both themes complete across scenes + gallery + detail.**
- **Token layer:** CSS custom properties. **Master green spectrum** (`#063B27 #087A49 #0DBB70 #42E69A #A2FFD0`, candidates) — production already verified AA palette (`#55E6B7` dark / `#174B38` light etc.); prototype explores spectrum; **adjust contrast/saturation; don't apply every color**; **not blindly replace production tokens.** Dark surfaces `#080C0A/#101713/#19231D/#26342B`; light `#F5F9F6/#EAF2EC/#DCE9DF/#C9DCCF`. Keep production `--bg/--surface/...` names.
- **Master brand unchanged:** `[ ]`, master green; **never recolor/redesign glyph.**
- **Division accents** via `--accent` + `--div-apps/labs/games/sec`; apps mint/green; **labs electric blue; games violet; sec amber/orange (prototype) / cyan (production today)** — **green master stays**; accents only on transitions, particle lighting, panel highlights, CTA accents, nav states, small details. Light-theme accents darkened for AA. **Unresolved:** sec accent (amber per brief vs production cyan `#55E3EE`) — **document, pick one in next phase** (§13). Per-scene `data-division` sets `--accent`; morph reads it.
- **Canvas:** reads computed tokens; additive vs normal blend per theme; reduced opacity; `--particle/--particle-alt`.

---

## 9. Responsive strategy

- **Breakpoints** align production (640/768/1024/1280); scenes `min-height:100svh`; safe areas.
- **Controlled scenes:** still one-viewport scenes on mobile; **snap `proximity`**; shorter reveal; reduced padding; scene rail hidden (progress + scroll hint remain); **native touch scroll not blocked**; **natural scroll for long scene content**.
- **Gallery mobile:** `perspective:none`; single column; no overlap; reduce rotation/depth; readable titles; selection via links; optional "list view". 
- **Morph:** lower particle count on narrow (`<640` ~35%; production tiers 7k/14k/20k/32k; reduced-motion 35%); `narrow` framing; static fallback.
- **Type:** `clamp()`; tighter tracking; no horizontal overflow; `overflow-x:hidden`.
- **Theme + reduced-motion + no-JS + WebGL-off** all degrade cleanly. **RTL** (production fa) via logical props + morph mirror; not in this phase's acceptance but not precluded.
- **Verified targets:** 375 / 768 / 1440 (+ ultrawide) — prototype screenshots at 390 + 1440; **couldn't visually inspect images in this environment** (see REVIEW-REPORT).

---

## 10. Accessibility & reduced motion

- **Semantics:** one `<h1>`; ordered `<h2>`; `<section aria-labelledby>`; `<nav aria-label>`; `<header>/<main>/<footer>`; skip-link; real controls; `aria-current`; `aria-live="polite"` for scene progress; `aria-pressed` toggle; `aria-hidden` for decoration; `focusable=false` on SVG.
- **Keyboard:** full operability; no trap; visible `:focus-visible`; focus order logical; scene stepping keys (§4); no keyboard-only info.
- **Reduced motion** (`prefers-reduced-motion`): no smooth scroll; no snap; no drift; **morph snaps to final shape**; reveal always-on; static scroll hint; canvas render-on-demand + reduced opacity; honor live changes; **information never depends on animation**.
- **Color:** never sole signal (status/text labels); AA contrast both themes (production verified); accent restricted appropriately; `aria` + text.
- **No-JS / no-WebGL:** content visible; static `[ ]`; scenes stacked; natural scroll.
- **Respect:** no auto-advancing; no focus theft; `visibilitychange` pause; reduced particles.

---

## 11. Performance considerations

- **Reuse existing; no new deps.** three.js **dynamically imported, `ssr:false`, after hydration** (`ParticleBackground`); never in critical path. **Static fallback paints first; hand over after real frames** (`onRendered`). 
- **GPU morph** (constant per-frame JS); **no per-particle CPU loop**; `depthTest/Write:false`; `frustumCulled:false` + fixed bounding sphere; `dispose()`. 
- **Adaptive count** (memory/cores/width; reduced-motion 35%); **DPR cap ~1.75/2**; **offscreen/hidden pause**; **demand frameloop** for reduced motion.
- **Scroll:** `passive`, `rAF`, `ResizeObserver`, no layout thrash, no `preventDefault`. **CSS 3D gallery** cheap; `will-change` sparingly; `content-visibility` for long pages. **Images:** `next/image` + `unoptimized` (static export); `loading="lazy"`; WebP; dimensions. **Static export** preserved. **Reduced-motion + fallback** paths keep it light. **Measure** with Lighthouse/lab + real device (not done here).

---

## 12. Recommended implementation sequence

1. **Spike + verify reference videos** once accessible; confirm V2/V3 exact timings/order before final art. (Limitation §0.)
2. **Decide unresolved** (§13): locked-stepper vs scrub; sec accent; scene count; labs spotlight vs other; V3 inspiration level. 
3. **Token + theme** consolidation (no palette change yet); verify AA; keep production tokens.
4. **Scene container + state machine** (`useScenes`); scroll-driven `scenePos`; keyboard/buttons; `aria-current`; progress; scroll hint; reduced-motion; no-JS; **scoped to homepage**.
5. **Extend `ParticleField`** to scene-driven morph + add shapes; accent recolor; fallback. **Reuse, don't migrate.**
6. **Content wiring**: real `src/content`; keep draft policy; **add Infinite Toolbox verified + `1000+ downloads`**; no invented facts.
7. **Spatial gallery** component; responsive collapse; hover/focus; keyboard; **then** project detail route checks.
8. **Division accents + representative division treatment**; light+dark parity.
9. **A11y + reduced-motion + no-JS pass**; keyboard + screen-reader test; contrast re-check.
10. **Performance pass** (counts, DPR, pause, lazy, bundle); measure.
11. **Natural-scroll pages** verify unaffected; long-form.
12. **Docs**: update `docs/rebrand/DESIGN_SYSTEM.md` + `IMPLEMENTATION_PLAN.md` **in production phase** (not this phase).

**Independent (can ship separately, no architecture change):** token/palette tweaks; scroll-hint + progress UI; gallery component; division accent pages; reduced-motion + no-JS fallbacks; performance guards; content additions (verified). 
**Requires architectural change:** homepage scene container + `useScenes`; scene-driven morph wiring (extension, not migration); any **locked-stepper** mode; any **WebGL/3D gallery** upgrade; i18n/RTL interactions. 
**Explicitly NOT recommended / out of scope:** migrating rendering tech (already three.js); abandoning static export; global scroll hijack; new animation library; controlled scenes on non-homepage pages.

---

## 13. Risks, dependencies, unresolved decisions

**Risks**
- **Reference videos inaccessible** (§0): fidelity verified against the brief's written observations + production evidence, **not originals**. *Mitigation:* re-inspect when provided; mark approximations.
- **Scroll hijacking / a11y regressions** in locked-stepper mode. *Mitigation:* default scrub + `proximity` snap; `transitioning` guard; keyboard/touch; reduced-motion; no `preventDefault`.
- **Repeated-input skipping.** *Mitigation:* `rAF`, hysteresis, `transitioning`, snap.
- **Performance** on low-end/mobile. *Mitigation:* §11; reduced counts; pause; fallback; measure.
- **Content honesty.** *Mitigation:* draft/verified; no invented facts; only `1000+ downloads` user-provided.
- **Theme contrast** for new accents (esp. sec amber). *Mitigation:* re-verify AA; production already verified base.
- **Prototype vs production renderer gap** (Canvas2D prototype vs production three.js). *Mitigation:* plan reuses `ParticleField`; prototype proves concept only.
- **Can't visually inspect images in this environment** (no image input) + can't run full browser QA here. *Mitigation:* structural DOM checks + screenshots saved; run `layoza qa` / Chromium a11y in production phase.
- **Glyph protection.** `[ ]` geometry must not change. 
- **Working tree already has uncommitted production changes** (not ours); we add only `prototypes/`. 

**Dependencies:** existing Next/React/TS/Tailwind/framer-motion/three; `src/content`; `ParticleField`/`ParticleBackground`/`shapes`; `BrandMark`; `ThemeToggle`/`ThemeScript`; static-export constraints; `prefers-reduced-motion`; no new runtime dependency proposed. (Prototype itself: none.)

**Unresolved decisions (documented, not silently chosen)**
1. **Scene transition mode:** scroll-driven scrub + `proximity` snap (recommended default) **vs** locked-stepper (Video 2-faithful, higher hijack risk). 
2. **sec accent:** brief suggests **amber/orange**; production uses **cyan `#55E3EE`**; prototype explores amber. Pick in design review.
3. **Scene count:** 6 proposed; revisit against final homepage content.
4. **Scene 5:** labs spotlight vs other representative division; requirement only needs one representative.
5. **Spatial gallery renderer:** **CSS-3D** (prototype, zero-dep, robust) **vs** optional **three.js r3f** upgrade for Video-3 fidelity; decide with perf + a11y testing. 
6. **Project detail:** dedicated natural-scroll route (recommended) vs intercept/overlay; recommend route.
7. **Focus restoration** specifics for scene nav in production (focus-on-enter vs keep). 
8. **Metric provenance:** confirm `1000+ downloads` source for production; shown verbatim only.

---

## 14. Scope reaffirmation

This plan proposes; it does not implement in production. **No production source/config modified. No dependency changes. No commit/push. No deploy.** Prototype is isolated + clearly marked. Unknown facts are placeholders; nothing invented; `1000+ downloads` shown verbatim as user-provided.
