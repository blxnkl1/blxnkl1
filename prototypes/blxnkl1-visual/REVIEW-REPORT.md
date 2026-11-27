# blxnkl1 Visual Prototype — Review Report

**Phase:** Visual Prototype & Design Implementation Plan
**Status:** Complete within scope. **Isolated prototype only. No production changes. No deployment. No commit.**

---

## 1. What was created

An isolated, zero-dependency, **non-production** visual prototype + a concrete implementation plan, in:

```
prototypes/blxnkl1-visual/
├── index.html                     Homepage · 6 controlled scenes · hybrid scroll · spatial gallery
├── project.html + project.js      Project detail · natural scroll · no invented facts
├── division.html + division.js    Representative division-specific treatment (any division via ?id=)
├── natural.html                   Long-form · natural document scrolling (hybrid contrast)
├── styles.css                     Design tokens · dark+light · scenes · CSS-3D gallery · a11y · reduced-motion
├── app.js                         Scene controller + state model · keyboard · repeated-input guard · theme · gallery
├── morph.js                       Dependency-free Canvas2D particle shape-morph (scroll-scrubbed, reversible)
├── theme.js                       Theme toggle for standalone pages
├── projects.js                    Data · divisions · projects · content policy · Infinite Toolbox · placeholders
├── assets/favicon.svg             Copied from production (read-only source; not modified)
├── assets/infinite-toolbox-logo.webp  Copied from the real Infinite Toolbox project (not modified)
├── screenshots/                   Captured renders (see §6; not visually inspectable by the agent)
├── DESIGN-IMPLEMENTATION-PLAN.md  Deliverable B · 14 sections · 12 required points + grounding + scope
├── README.md                      How to run + scope
└── REVIEW-REPORT.md               This report (Deliverable C)
```

**Deliverables**
- **A. Visual Prototype** — interactive, reviewable, both themes, responsive, reduced-motion-safe, accessible. 
- **B. Design Implementation Plan** — `DESIGN-IMPLEMENTATION-PLAN.md`, derived from **this prototype + the existing production architecture**, not generic. All 12 required points + grounding + risks + scope.
- **C. Review Report** — this file.

---

## 2. Where the isolated prototype is located

`/Users/erfmollaey/projects/teaminfinity/prototypes/blxnkl1-visual/`

(Repo-relative: `prototypes/blxnkl1-visual/`.) **Separate location; production app untouched.** A fully self-contained copy could be moved anywhere; it references only its own assets.

---

## 3. How to run and inspect

No build step, no dependencies, no network.

**Option A — any static server:**
```bash
cd prototypes/blxnkl1-visual
python3 -m http.server 4321
# open http://localhost:4321/index.html
```
**Option B — VS Code "Live Server", `npx serve`, `npx http-server`, etc.** on this folder.
**Option C — open `index.html` directly** in a browser. *Note:* ES-module scripts + `fetch`-free local data work from `file://` in Chrome/Safari for this prototype, but a local server is recommended for correct MIME + asset loading.

**Pages**
- `index.html` — homepage hybrid scroll. Add `?theme=light` / `?theme=dark`.
- `project.html?slug=infinite-toolbox` — project detail. Other slugs: `fukan`, `damyar`, `tachyon`, `mcci`, `tesseract`. Unknown slug → "not found", nothing invented.
- `division.html?id=apps|labs|games|sec` — division treatment.
- `natural.html` — long-form natural scrolling.

**Try:** wheel / trackpad; `ArrowDown/ArrowUp`, `PageDown/PageUp`, `Home`, `End`; `Tab`; scene rail buttons; scene progress; **Prev/Next**; theme toggle (top-right, `◐`); `prefers-reduced-motion`; mobile width; dark/light. Repeated scroll input is collapsed; reverse scrolling reverses the morph.

**Theme key:** `localStorage["blxnkl1-proto-theme"]` (prototype-local; does not touch production's `blxnkl1-theme`).

---

## 4. Existing repository inspection (read-only)

- **Stack identified:** Next.js 16.1.6 + React 19.2.3 + TypeScript 5 + Tailwind 3.4 + framer-motion 12 + three 0.182 + @react-three/fiber 9 + @react-three/drei 10 + @tsparticles; `output:'export'` static; App Router `(en)/(fa)`; i18n en/fa + RTL. **No new library recommended.**
- **Crucial finding:** production **already** implements scroll-driven **GPU particle shape morphing** — `src/components/visual/ParticleField.tsx`, `src/components/visual/shapes.ts` (`HOME_SHAPES`/`HOME_SCROLL_STOPS`), `src/lib/particles/shapes.ts`, `ParticleBackground`, `ParticleFallback`, `BrandMark`, token CSS, `ThemeToggle`/`ThemeScript`, `src/content/*`. The plan **extends** this; **no rendering migration**.
- **Brand** read from `docs/rebrand/BRAND_IDENTITY.md` + `DESIGN_SYSTEM.md`: `[ ]`, green spectrum, dark/light verified AA, division accents, mono metadata, "Blank the First", independent technology group; **glyph geometry protected**.
- **Production evidence** screenshots in `docs/rebrand/evidence/` (incl. `04-morph-scroll.png`, `after-08-morph-scroll.png`) inspected as proof production already morphs.
- **Content policy** mirrored: draft-by-default, no invented facts, locked statuses, `review` state.
- **Infinite Toolbox** real project read from `~/projects/infinite-toolbox/README.md` + its own logo; production does not currently list it; task places it under `blxnkl1 apps`.

---

## 5. Reference-video inspection — **LIMITATION (explicit)**

**The supplied reference archive containing the four screen recordings could not be accessed in this environment.** We did not watch or frame-extract the originals and **do not claim to have inspected them**.

**Search performed** (no `.mp4/.mov/.webm/.mkv/.avi`, no reference archive, no playback tooling): repo; `~/projects`; `~/Downloads`; `~/Desktop`; `~/Documents`; `~/Movies`; `~/Pictures`; `~/Public`; `~/Frontend`; `~/show`; `~/Music`; `~/Library/ScreenRecordings`; `/` shallow; `*reference*`. (`~/Library/ScreenRecordings/*.mov` is a single unrelated local screen capture, not the supplied archive.)

**Consequence:** fidelity is evaluated against the **precise written observations in the phase brief** for **Video 2** and **Video 3** + production's own morph evidence, **not against originals**. **Recommendation:** re-inspect originals in the next phase and adjust timings/art. The prototype is structured so this is low-cost.

---

## 6. Reference-fidelity: what is implemented vs. approximated

### Reference Video 2 — Scroll Experience (scroll scenes + shape morphing)

**Implemented (recognizable):**
- Full-screen visual scenes (`min-height:100svh`), one per major section; clear identity.
- **Scrolling = input to advance/reverse** between scenes; **native scrolling never `preventDefault`-ed**; `proximity` snap.
- **Transition animation between scenes**, not an isolated decoration.
- **Primary visual shape morphs/transforms during the transition** (persistent canvas; `scenePos` scrub; eased; **reversible**; color lerps accent; coordinated with content reveal).
- **Next scene's content appears in coordination** (`is-active`, staggered reveal, per-scene `--progress`/`--enter`, bottom `::after` scrub bar).
- **Mouse/scroll indicator near bottom** (`scroll-indicator`, animated mouse + "Scroll to continue", hides on last scene; **non-essential** `aria-hidden`).
- **Scene progress `01 / 06`**; **forward + reverse**; **direct scene navigation** (rail + buttons); **repeated-input handling** (`transitioning`, `rAF`, hysteresis, snap); **keyboard/touch/reduced-motion/focus/screen-reader/mobile**; **not aggressive scroll hijacking**.

**Approximations / known gaps:**
- **Original video not inspected** (§5). Timings/easing/curve choices are our own, not frame-matched.
- **Canvas2D** in the isolated prototype, not production's **three.js GPU shader**. Concept identical; production reuse recommended. (No migration.)
- **Scrub + `proximity` snap**, not a **locked-stepper**. Locked-stepper offered as documented alternative (plan §3/§13); default chosen for accessibility. 
- Scroll indicator is **non-interactive** (`aria-hidden`); a clickable scroll-to-next is noted as optional production enhancement.
- Scene shape set (`stack`, `toolbox`, `blank` + reused production shapes) is **our** mapping, not copied from reference.

### Reference Video 3 — Project Showcase (layered spatial gallery)

**Implemented (recognizable):**
- **Layered project panels; perspective + depth; varied sizes/positions; controlled rotation + movement.** CSS-3D `translate3d` + `rotateX/Y` + `scale` + `--z`; **not a conventional flat card grid.**
- **Meaningful image compositions**: real logo (Infinite Toolbox), abstract brand-mark/division art, grid texture; **placeholders marked** where no verified screenshot exists.
- **Subtle hover/focus** (`translateZ`, scale, accent border, `@media (hover:hover)`, `:focus-visible`, `:focus-within`); **optional pointer tilt** (≤4°, progressive enhancement, never required).
- **Clear project titles + division labels + accent**; **readable path to detail** (real `<a>` → natural-scroll project page).
- **Immersive without sacrificing usability**; **DOM order linear + keyboard reachable**.
- **Project detail experience**: name, division, short description, previews, **status when known**, **technology when verified**, **valid external links when available**, **nothing invented**.
- **Mobile**: `perspective:none`, single readable column, no overlapping discovery-blocking panels, reduced rotation/depth, keyboard alternative.
- **Infinite Toolbox** as a real project under **`blxnkl1 apps`**, **`1000+ downloads` verbatim**, real summary/tools/logo, repo link **labeled unverified-online**.

**Approximations / known gaps:**
- **Original video not inspected** (§5).
- **CSS-3D**, not a full **three.js 3D scene**. Video-3 fidelity could be raised with an r3f gallery (documented unresolved decision); recommended only with perf+a11y testing.
- Some panels are **draft/placeholder** (real owner-nominated names, unverified details) — **clearly marked**; not every panel has verified art/links. Only **Infinite Toolbox** has verified facts in the prototype.
- Pointer tilt + reveal are enhancements; baseline works without pointer/JS reduced motion.

---

## 7. Required website areas — coverage

1. **Homepage hero + brand introduction** — scene 01 + `[ ]` + "Blank the First" + independent tech group. 
2. **Division introduction + navigation** — scene 02 + `division.html` + division nav + accents. 
3. **Project discovery / spatial gallery** — scene 03 + `project.html`. 
4. **Project detail** — `project.html` (natural scroll). 
5. **Infinite Toolbox presentation** — scene 04 + panel + `project.html?slug=infinite-toolbox`, **`1000+ downloads`**. 
6. **Representative division-specific visual treatment** — scene 05 (labs) + `division.html?id=…`, accent + shape + copy. 
7. **Dark + light theme switching** — `data-theme`, pre-paint, `localStorage`, system default, `?theme=`. 
8. **Responsive desktop + mobile** — breakpoints, snap-on-mobile, gallery collapse, reduced particle count, screenshots at 390 + 1440. 
9. **Four divisions, distinct accents, one brand** — `--div-apps/labs/games/sec`, master green unchanged. 

**Hybrid scroll:** controlled scenes (homepage) + natural scroll (`natural.html`, `project.html`, `division.html`, long-form). 

---

## 8. What is still incomplete

- **Reference originals not inspected** (§5); art/timing not frame-matched. 
- **Prototype ≠ production integration.** No production route, no `src/` change, no real CMS wiring, no i18n/RTL in prototype (production has fa; plan notes RTL compatibility). 
- **Placeholder content** for draft projects (`fukan`, `damyar`, `tachyon`, `mcci`, `tesseract`); only **Infinite Toolbox** verified + **`1000+ downloads` user-provided**. 
- **sec accent** choice (amber per brief vs production cyan) unresolved. 
- **Locked-stepper** mode not built (documented alternative). 
- **CSS-3D vs WebGL gallery** unresolved. 
- **Visual QA not fully automated here** (no browser-automation package, no image inspection by the agent); **screenshots saved but not viewed**; recommend `layoza qa` / Chromium + axe in production phase. 
- **No-JS:** scenes readable; gallery panels are static HTML in prototype; `project.html`/`division.html` render via JS with `<noscript>` note (production static export recommended for no-JS baseline). 
- **Performance measured?** No lab numbers collected in this environment. 

---

## 9. Known technical limitations

- **No image input for the agent:** screenshots were **captured but not visually inspected** by me; verification used **structural DOM checks** + PNG output. **Informing the user as required.** 
- **No reference-video access** (§5). 
- **Prototype renderer (Canvas2D) vs production (three.js):** prototype intentionally dependency-free; production should reuse `ParticleField`. 
- **Headless Chrome noise** (`CVDisplayLinkCreateWithCGDisplay`, `page_load_metrics`, allocator) in screenshot/DOM runs is **environment noise, not page JS errors**; no page-level `uncaught` errors observed in dumped DOM. 
- **No build/lint/typecheck** run on prototype (pure static; `node --check` passed on all JS modules). Production not type-checked here (untouched). 
- **`prefers-reduced-motion`, `prefers-color-scheme`, `hover`, RTL, no-WebGL, no-JS** paths coded but **not exhaustively tested across devices** here. 
- **macOS headless Chrome** used for screenshots; real-device verification pending. 

---

## 10. Recommended next implementation phase

See `DESIGN-IMPLEMENTATION-PLAN.md` §12 (sequence) + §13 (risks/unresolved). Concise:

1. **Re-inspect original Video 2 + Video 3** once the reference archive is available; confirm timings/order; resolve §13 decisions (scene mode, sec accent, scene count, CSS-3D vs r3f, focus restoration, metric provenance). 
2. **Verify content** (real `src/content`; confirm `1000+ downloads`; draft→verified; no invented facts). 
3. **Port scene model** to a typed `useScenes`; **extend `ParticleField`** scene-driven (no migration); scoped homepage. 
4. **Ship independent wins first** (tokens/AA, progress+scroll-hint, gallery, division accents, reduced-motion/no-JS, perf guards). 
5. **A11y + reduced-motion + perf pass; real-browser QA; measure.** 
6. Only then **integrate** behind a flag — **not in this phase.**

---

## 11. Scope protection — explicit confirmation

- ✅ **The production website was NOT modified.** Only new files under `prototypes/blxnkl1-visual/`. No production source, route, component, content, token, config, dependency, CMS, or deployment file touched. Assets were **copied out** (read-only sources unchanged). Pre-existing uncommitted changes in the working tree are **not ours** and untouched. 
- ✅ **Nothing was committed.** No `git add`/`commit`. 
- ✅ **Nothing was pushed.** 
- ✅ **Nothing was deployed or published.** 
- ✅ **No production configuration or package configuration changed.** No new dependencies. 
- ✅ **Prototype is isolated, clearly marked, and not integrated** into the main application. 

*This phase authorizes only an isolated visual prototype + implementation plan.*
