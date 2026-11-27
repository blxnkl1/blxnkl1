# blxnkl1 Visual Prototype (isolated)

**Non-production. Exploratory. Not integrated. Not deployed.** No production file is modified.

Zero dependencies · no build step · pure static HTML/CSS/JS ES modules.

## Run

```bash
cd prototypes/blxnkl1-visual
python3 -m http.server 4321
# open http://localhost:4321/index.html
```

Or serve this folder with any static server (`npx serve`, `npx http-server`, VS Code Live Server…). `index.html` can also be opened directly, but a server is recommended.

## Pages

- `index.html` — **hybrid homepage**: 6 controlled scenes + scroll-driven `[ ]` shape morph + scroll indicator + `01 / 06` progress + forward/reverse + scene nav + keyboard + touch + reduced-motion + spatial project gallery + Infinite Toolbox + division spotlight + dark/light. `?theme=light|dark`.
- `project.html?slug=infinite-toolbox` — **project detail**, natural scroll. Slugs: `infinite-toolbox`, `fukan`, `damyar`, `tachyon`, `mcci`, `tesseract`. Unknown → not found (nothing invented).
- `division.html?id=apps|labs|games|sec` — representative **division-specific** treatment.
- `natural.html` — **long-form natural scrolling** (hybrid contrast).

## Interact

wheel / trackpad · `ArrowDown/Up` · `PageDown/Up` · `Home/End` · `Tab` · scene rail · Prev/Next · theme `◐`. Repeated scroll input is collapsed; reversing scrolls reverses the morph. `prefers-reduced-motion`, `prefers-color-scheme`, dark+light, mobile, keyboard, no-JS supported.

## Theme

`localStorage["blxnkl1-proto-theme"]` (prototype-local; separate from production `blxnkl1-theme`).

## Files

`index.html` · `project.html`/`project.js` · `division.html`/`division.js` · `natural.html` · `styles.css` · `app.js` · `morph.js` · `theme.js` · `projects.js` · `assets/` · `screenshots/`.

## Docs

- `DESIGN-IMPLEMENTATION-PLAN.md` — proposed visual architecture, scene structure, transition lifecycle, scroll state model, morphing, gallery, detail nav, theme/accents, responsive, a11y + reduced-motion, performance, sequence, risks, **production grounding**, **scope**.
- `REVIEW-REPORT.md` — what was created, location, how to run, reference-fidelity (implemented vs approximated), incomplete, limitations, next phase, **production-untouched + nothing-deployed confirmation**, **reference-video access limitation**.

## Content honesty

Only verified facts are real. Unknowns are **clearly-marked placeholders**. No invented products, descriptions, tech, links, testimonials, or metrics. **Infinite Toolbox · blxnkl1 apps · `1000+ downloads`** shown verbatim (user-provided; not independently verified; not exaggerated). Master `[ ]` + green preserved; division accents complement, never replace.
