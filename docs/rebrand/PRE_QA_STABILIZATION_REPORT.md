# Pre-QA Stabilization Report — blxnkl1

Date: 2026-11-27
Scope: the three issues named before Phase 10 (particle rendering, scroll-aware
navigation, Persian copy), plus targeted visual checks.
Final status: **READY FOR PHASE 10**, with the limitations in §8.

## 0. Method and an important evidence note

I could not view the supplied screenshots directly (this session has no image
input). Instead I (a) analysed every PNG in `docs/rebrand/evidence/` numerically
with Pillow, (b) served the real static export and drove headless Chrome over the
DevTools Protocol, (c) captured fresh screenshots, and (d) inspected the WebGL
framebuffer, draw calls, console, and computed layout. All claims below are backed
by those measurements, not by compilation alone.

## 1. Particle engine — root cause

The particle system itself was healthy: the geometry contained the full adaptive
count (32,000 on desktop), the shader compiled, the morph advanced to 1, and the
`[ ]` formation was present in the framebuffer once running. The failure was in
**when and how the field became visible**, not in the shader.

Measured facts:

- The field is loaded through `next/dynamic(..., { ssr: false, loading: () => null })`.
  That deferred chunk contains three.js (~232 KB gzip).
- While the chunk loads, `loading` rendered **nothing**, and the hero had no static
  fallback. Sampling the real export at 800 ms and 1500 ms produced **0** particle
  pixels; at 2500 ms the formation appeared. That matches the supplied
  `00-before-particles-invisible.png`, which is a flat hero with no brackets.
- Shape generation also rebuilt static geometry inside the per-point generator:
  `structure()` rebuilt the cube/octahedron edge list for every particle and
  `neural()`/`security()` recomputed node/hex constants per point. At 32,000
  particles × 5 formations this allocated tens of thousands of throwaway arrays
  and blocked the main thread before the first draw.
- Finally, `.hero-fade` began at 55 % of the viewport, so the lower half of the
  bracket was washed toward the page background.

So the field was not "broken"; it was **absent during a multi-second initialisation
window and then heavily dimmed**, which reads as "no particles are visible".

## 2. Particle engine — changes

- **Immediate fallback that cannot be left empty.** New
  `src/components/visual/ParticleFallback.tsx` renders the approved `BrandMark`
  bracket in a fixed layer. `ParticleBackground` renders it *outside* the deferred
  chunk, so it paints before three.js is requested. It fades out only after the
  live scene reports its third drawn frame (`onRendered` → `onFirstFrame`). If the
  canvas never draws (WebGL missing, context failure, thrown error), the bracket
  stays.
- **WebGL-unavailable fallback now shows the brand symbol.** `StaticFallbackLayers`
  (veil + hairlines) is rendered under the persistent bracket, so the hero is
  visually complete with `--disable-webgl`.
- **Faster first paint.** Capability detection and count selection moved into lazy
  `useState` initialisers (safe because the component is `ssr:false`), removing an
  extra render pass.
- **Cheaper buffer generation.** Static geometry in `src/lib/particles/shapes.ts`
  (bracket rectangles, cube/octa edges, grid constants, network nodes, hex centres)
  is hoisted to module scope. The PRNG call order is preserved for every shape, so
  the formations are unchanged; only the redundant work is gone.
- **Visibility.** Hero opacity factor 0.60 → 0.72 (mobile 0.22 → 0.26). `.hero-fade`
  now starts at 70 % instead of 55 %, keeping the lower bracket arms readable.
- **Preserved:** adaptive counts (7k/14k/20k/32k), capped DPR, GPU morph,
  offscreen/tab pause, reduced-motion behaviour, and GPU disposal.

### Verified

- Live `[ ]` formation on the homepage in dark and light themes (ASCII density maps
  from real screenshots; see §6).
- Fallback bracket visible at 400 ms, before the chunk loads.
- WebGL-disabled run shows the bracket + veil + hairlines instead of a blank hero.
- Reduced-motion run renders the bracket (demand-mode canvas draws once).
- Scroll morph at ~20 % changes the formation to the grid shape.
- No shader compile/link errors; no console exceptions; WebGL2 context healthy.

## 3. Scroll-aware active navigation

The existing hook already used a geometry "reading line", but the offset was a
hard-coded 132 px and there was no boundary hysteresis. Changes:

- `src/components/layout/useActiveSection.ts`
  - Measures the live `header` + `.section-nav` height each frame instead of
    trusting a constant, so the line stays correct across breakpoints, the taller
    Persian line box, and the sticky chrome.
  - Adds an 8 px dead zone around the line so resting exactly on a boundary does
    not flicker between two items.
  - Keeps the `IntersectionObserver` as the wake-up signal and the end-of-document
    rule for short final sections. No timers, no click-based state.
- `src/components/layout/SiteHeader.tsx`
  - The active division inside the desktop dropdown now carries
    `aria-current="page"` and a "Current page" hint plus an elevated background.
  - Mobile menu division and primary links carry `aria-current` too.
  - Global page state still comes from the pathname; in-page state comes from the
    visible section. They are deliberately separate.

Verified in a real browser at every section on `/` and `/apps/`, in both scroll
directions, and at the document end; the active item always matched the section
whose top had passed the reading line. The division page marks both the page
(`aria-current` on the division link) and its in-page sections.

## 4. Persian localization

The full `fa` dictionary and the localized content fields were rewritten rather
than patched. Details and terminology are in
`docs/rebrand/PERSIAN_LOCALIZATION_REVIEW.md`. Summary:

- Homepage, navigation, division pages, products, projects, about, updates, footer,
  buttons, CTAs, status labels, empty states, error/404 copy, metadata, and
  accessibility labels all reviewed.
- Literal constructions replaced with natural Persian; terminology unified
  (پیش‌نویس، بخش، پژوهش، مخزن کد، …); brand/product names kept in Latin script.
- No capabilities, dates, links, or research results were invented.
- A scan of `out/fa` for common English UI strings returned zero matches.
- **Native-speaker approval is still required** — see the review doc.

## 5. Visual defects fixed (targeted)

- The hero's lower bracket arms were being erased by `.hero-fade`; the gradient
  now starts at 70 % so the symbol reads as a whole.
- The hero had no visual at all during load / without WebGL; the static bracket
  fixes both states without replacing the particle system.
- The active division was only tinted, with no programmatic current-page state;
  it now has `aria-current` and a visible hint.
- RTL bracket placement was verified: the fallback and the live field both mirror
  to the left side under `dir="rtl"`.
- No redesign, no logo change, no new divisions, no new dependencies.

## 6. Browser testing evidence

Served `out/` with a static server and drove headless Chrome via CDP. Screenshots
were analysed numerically (Pillow) because this session cannot display images.

| Check | Result |
|---|---|
| Hero `[ ]` dark, 1440×900, 3 s | Bracket formation present (≈40k greenish px) |
| Hero `[ ]` light, 1440×900 | Present (dark-green points, normal blending) |
| Static fallback, 400 ms | Bracket already visible before three.js loads |
| `--disable-webgl` | Bracket + veil + hairlines; no blank hero |
| Reduced motion | Bracket rendered by the demand-mode canvas |
| Scroll morph @ ~20 % | Formation changes to the grid shape |
| Mobile 390×844 | Field renders; static mark centred behind copy |
| `/fa/` and `/fa/apps/` | `dir="rtl"`, Persian nav/sections, field mirrored left |
| Active section, `/` | Divisions → Products → Projects → Research → About → Updates all correct |
| Active section, `/apps/` | Products → Projects → Other divisions all correct |
| Division page current page | `aria-current="page"` on `blxnkl1 apps` |
| Console | No exceptions; only SwiftShader "GPU stall due to ReadPixels" warnings |

Fresh screenshots are in `docs/rebrand/evidence/` (`after-*.png`). The supplied
`00-before-particles-invisible.png` matches the pre-fallback load window; the
`01`–`04` shots already showed a running field.

## 7. Build and test results

| Command | Result |
|---|---|
| `npm run typecheck` | Pass, no diagnostics |
| `npm run lint` | Pass, 0 errors / 0 warnings |
| `npm run build` | Pass, 26 static pages generated |

No automated test suite exists in the repo; none was added (no new dependencies).

## 8. Remaining limitations

1. **Native Persian editorial approval is still required.** The rewrite is
   build-verified but produced by a non-native editor.
2. **No visual inspection of the supplied PNGs.** They were analysed by pixel
   statistics and regenerated in a real browser; subjective design critique
   (spacing "feel", type rhythm) was not performed by eye.
3. **Headless Chrome is not a real GPU.** Rendering was verified with SwiftShader;
   point-sprite rendering is also confirmed working there, but a final pass on a
   physical device is still advisable.
4. **Slow-network load window.** The static bracket covers it, but the live field
   still needs the three.js chunk. On very slow connections the static mark is what
   the visitor sees until the chunk arrives.
5. **No Lighthouse / Core Web Vitals numbers** were measured; performance claims
   are structural.
6. **No commit, push, or deploy** was performed, per scope.

## 9. Recommendation

All three named issues are addressed and verified in a real browser:

- the particle field renders, forms `[ ]`, morphs on scroll, works in both themes,
  under reduced motion, and has a non-empty fallback when WebGL is unavailable;
- in-page navigation tracks the visible section on the homepage and division
  pages, with the current page and current section represented separately;
- the Persian copy has been rewritten end-to-end and is consistent across routes.

**Final status: READY FOR PHASE 10**, conditional on a native Persian editorial
pass before public release (an editorial sign-off, not a blocker for QA).





