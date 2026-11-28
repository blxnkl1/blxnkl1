# blxnkl1 — Website Brief

**Blank the First.** A scroll-driven 3D website that tells the brand's story as one continuous camera journey.

Companion file: `blxnkl1-prototype-final-review.html` (single-file visual prototype of the hero, philosophy, both card decks, light panels and finale).

---

## 1. Vision

blxnkl1 is an independent, product-driven technology group, not an agency. The site should feel like an **evolving ecosystem that starts from nothing**: empty dark space, a point of light, a form that grows, and then the group's divisions and projects appearing out of it.

- **One idea carries everything: "start from blank."** The first moment is almost empty; each scroll step adds something.
- **The scroll is the story.** There is no page-to-page navigation for the main narrative. The user scrolls, the camera and objects move.
- **Minimal and purposeful.** Few effects, done well. If an effect does not support the narrative, cut it.

### What the visitor should feel
Independent, experimental, technical, curious, ambitious but grounded. Not corporate.

### Primary job of the site
Introduce blxnkl1's identity and showcase its four divisions, its projects and its research, with updates as a living section.

---

## 2. Reference analysis

Based on two screen recordings supplied by the founder plus the reference sites.

| Reference | What to take | What not to copy |
|---|---|---|
| **PeachWeb** (video 1) | The **card deck**: one glowing 3D card rises to centre with a headline on it, then on scroll the stack **fans out sideways in depth**, each card with its own animated visual. Used for **Divisions** and **Projects** only. | Their light/purple gradient styling and no-code builder look. |
| **Apekon** (video 2) | Counter loader (`000 Loading`), dark triangulated 3D hero object, glitch transitions between sections, line-by-line text reveals, **light panel sliding over the dark page**, chapter indicator at the bottom, chrome logo on a mesh landscape as the finale. | Their monochrome palette, sound toggle, and agency-style copy. |
| **SLX Management** | Poster-first loading and a conversational prompt idea (optional future feature). | Their layout. |

---

## 3. Brand tokens

### Colour — master brand (green)
| Name | Hex | Use |
|---|---|---|
| Deep Forest | `#063B27` | Shadow side of 3D forms, deep fills |
| Emerald | `#087A49` | Mid tone, text on light panels |
| Primary Green | `#0DBB70` | Main brand colour, buttons |
| Bright Mint | `#42E69A` | Glow, highlights, progress, particles |
| Soft Mint | `#A2FFD0` | Specular highlights, subtle text accents |

### Supporting
- Dark: `#080C0A` (page background), `#101713`, `#19231D`, `#26342B`
- Light: `#F5F9F6`, `#EAF2EC`, `#DCE9DF`, `#C9DCCF`

### Division accents
The brand file names the hues but not hex values. **These are proposed and should be confirmed:**

| Division | Accent | Proposed hex |
|---|---|---|
| blxnkl1 apps | Mint / Green | `#42E69A` |
| blxnkl1 labs | Electric Blue | `#3D8BFF` |
| blxnkl1 games | Violet / Purple | `#9B6CFF` |
| blxnkl1 sec | Amber / Orange | `#FFA21F` |

Rule: accents distinguish divisions but **green stays dominant**. Accents appear on cards, captions and indicators, never as page backgrounds.

### Typography
- One family: **Space Grotesk** (400 / 500 / 600). Display text is weight 500 with tight tracking (about -0.04em); card titles 600.
- Fluid sizes with `clamp()`, always limited by both width and height so landscape phones do not overflow.
- Self-host the font in production.

### Motion principles
- Motion that **answers scroll** is welcome (camera, deck, blob morphing). Motion that plays on its own is limited to: the loader, the first hero reveal, and ambient blob/particle drift.
- Easing: ease-out cubic for entrances; scroll values smoothed with exponential damping.
- Glitch burst (about 300 ms) on chapter change, color shift and displacement only. Disabled when reduced motion is on.

---

## 4. Experience flow (scroll narrative)

Landscape and portrait are both first-class. See section 6 for layout rules.

| # | Chapter | Scene (3D) | Overlay (HTML) | Scroll length |
|---|---|---|---|---|
| 0 | **Loader** | Black screen, wordmark, `000 → 100` counter in Bright Mint. Holds at 99 until assets are ready. Panel lifts away. | — | — |
| 1 | **Introduction** | Empty dark space. A point of light grows into a **triangulated, noise-displaced mint blob** (solid facets with fresnel glow + additive wireframe). Dust particles fade in. | "Start from blank." + one-line intro. | 100 vh |
| 2 | **Philosophy** | Same blob, **morphing personality** per principle: Create (calm), Explore (wandering), Experiment (unstable, spiky), Evolve (refined). | Four principles, one expanded at a time, with a progress rail. | 420 vh (pinned) |
| 3 | **Divisions** | Blob fades out. **PeachWeb-style deck** of 4 cards rises, fans out, then steps one by one to the centre. | Title on the stacked card, then a caption (name, description) per active card. | 520 vh (pinned) |
| 4 | **Featured Projects** | Second deck, same mechanics. Cards: Fukan, Damyar, Tachyonity, Infinite Toolbox, each with its division colour. | Caption with project, division, description. | 520 vh (pinned) |
| 5 | **Research and Exploration** | Light panel slides over the canvas (rounded top). 3D rendering paused while fully covered. | Large title + list of research areas. | auto |
| 6 | **About blxnkl1** | Continues on a slightly different light tone. | Identity statement, mission, long-term direction. | auto |
| 7 | **Updates** | Back to dark. Quiet particles only. | Release and milestone list. | auto |
| 8 | **Finale** | A **chrome-mint ring** (the "blank" circle, also the logo glyph) rises over a **wireframe mint terrain**. | "Start from blank. Build what comes next." + division list. | 230 vh (pinned) |

### Card deck mechanics (Divisions and Projects)
Scroll progress `p` (0 to 1) of the pinned section drives everything:

1. `0.00–0.16` **Rise:** the stack comes up from below the screen; cards are stacked with tiny offsets so the edges peek out.
2. `0.16–0.40` **Fan:** cards spread along x, recede in depth (z), rotate on Y toward the centre.
3. `0.40–0.90` **Step:** a continuous focus index moves 0 → n−1; the card nearest the centre scales up and brightens, others dim. Caption and indicator follow the active card.
4. `0.90–1.00` **Exit:** deck lifts away and fades.

Each card is a rounded plane with a **unique animated shader pattern** in its accent colour plus a baked text label:

| Card | Pattern |
|---|---|
| apps | pulsing dot field |
| labs | contour waves |
| games | orbit rings with moving bodies |
| sec | scan lines with a sweeping beam |
| Fukan | drifting node lattice |
| Damyar | overlapping orbiting circles |
| Tachyonity | fast streaking lines |
| Infinite Toolbox | pulsing tile grid |

### Chrome UI (always present)
- **Top:** wordmark (left), Menu button (right) opening a full-screen section list.
- **Bottom dock:** current chapter (`03 Divisions`), thin progress line, **Reduce motion** toggle. Colours flip automatically on light panels.
- **Glitch burst** on chapter change.

---

## 5. Copy and content

All copy in the prototype comes from the brand description. Items marked *placeholder* need real content.

- **Divisions:** apps (software and applications), labs (research and development), games (game development), sec (information security).
- **Projects:** Fukan (apps), Damyar (apps, personal and family life-management), Tachyonity (labs, technology research initiative), Infinite Toolbox (apps, developer tools, 1000+ downloads).
- **Research rows:** *placeholder*, derived from division descriptions.
- **Updates:** one real milestone (Infinite Toolbox, 1000+ downloads); the rest *placeholder*.
- **Missing:** logo files, contact details, social links, project URLs, screenshots, release dates.

### Content model (production)
Keep content out of components so it can be edited without touching 3D code.

```ts
type Division = { id: 'apps'|'labs'|'games'|'sec'; name: string; summary: string; accent: string; pattern: number };
type Project  = { id: string; name: string; division: Division['id']; summary: string; url?: string; badge?: string; pattern: number };
type Update   = { id: string; label: string; text: string; date?: string };
```

---

## 6. Responsive rules (landscape is not optional)

The site must look intentional in **both** orientations, from small phones to wide desktops.

| Aspect | Landscape (≥ 0.95) | Portrait (< 0.95) |
|---|---|---|
| Hero blob | Right side, ~20% of visible width off-centre | Top centre, smaller |
| Hero / philosophy text | Bottom-left | Bottom, full width |
| Deck | Scale ≈ `min(1.1, visibleWidth/8.4)`, spacing 2.1 units | Card ≈ 62% of visible width, spacing 1.0 unit |
| Caption | Bottom-left, max 27 rem | Bottom, full width |
| Finale ring | Above centre | Slightly smaller |

Additional rules:
- Camera framing is computed from the viewport **aspect ratio**, never from fixed device breakpoints.
- Type sizes use `clamp(min, min(vw, vh), max)` so short landscape screens (height < 520 px) shrink text and hide secondary copy.
- Use `100svh` for pinned stages; avoid layout jumps from mobile browser bars.
- Pixel ratio capped at 1.5 (touch) or 1.75 (desktop).
- Pointer parallax only on devices with a pointer; touch relies on scroll alone.

---

## 7. Technical stack

### Prototype (this delivery)
- Single HTML file, **vanilla JavaScript + Three.js r128** (from cdnjs), custom GLSL shaders, native scroll.
- Purpose: validate look, palette, pacing and the card-deck motion. Not production code.

### Production (recommended)
| Layer | Choice | Why |
|---|---|---|
| Build / framework | **Vite + React 18 + TypeScript** | Fast, simple, matches existing skills. (Alternative: Next.js static export if SEO pages matter more.) |
| Styling | **Tailwind CSS** + CSS variables for tokens | Same tokens as section 3 |
| 3D | **three** + **@react-three/fiber** + **@react-three/drei** | Declarative scenes, helpers |
| Scroll → animation | **GSAP + ScrollTrigger** (scrubbed timelines) | Precise, pinned sections |
| Smooth scrolling | **Lenis** | Inertia scrolling that cooperates with ScrollTrigger |
| Post-processing | **@react-three/postprocessing** (Bloom, subtle chromatic aberration/glitch, noise) | Gives the glow and glitch the prototype only fakes |
| State | **Zustand** | Bridge between scroll and scene (see below) |
| Shaders | Custom GLSL (`vite-plugin-glsl`) | Blob, cards, terrain, ring |
| 3D assets | **Blender → .glb**, compressed with **gltf-transform** (Draco/Meshopt, KTX2 textures) | Small downloads |
| Dev tuning | **leva** (dev only) | Live tweaking of camera, colours |
| Quality | ESLint, Prettier, Vitest (utils), Playwright (smoke + screenshots) | Catch regressions |
| Hosting | Static host with CDN; **self-host all fonts and libraries** | Reliability, especially for users with restricted access to foreign CDNs |

### Scroll → scene bridge
```
Lenis (smooth scroll)
  └─ ScrollTrigger (one trigger per chapter, scrub: true)
       └─ writes progress values to Zustand: { chapter, p[chapter] }
            └─ R3F useFrame() reads the store (no React re-render) and updates
               camera, deck transforms, blob uniforms, ring, terrain
```
Rule: **never drive 3D from React state updates per frame.** Read progress inside `useFrame` from a mutable store.

### Suggested structure
```
src/
  app/            App.tsx, providers, global styles
  content/        divisions.ts, projects.ts, updates.ts
  scroll/         lenis.ts, triggers.ts, store.ts
  three/
    Scene.tsx, CameraRig.tsx
    objects/      Blob.tsx, Dust.tsx, CardDeck.tsx, Ring.tsx, Terrain.tsx
    shaders/      noise.glsl, blob.vert/frag, card.frag, terrain.vert/frag
  ui/             Loader, Header, Dock, Menu, Chapters/*
  lib/            layout.ts (aspect-based framing), math.ts
public/
  fonts/, models/, og/
```

---

## 8. Performance budget

- First meaningful paint (loader visible) under 1 s; interactive scene under 4 s on mid-range mobile over 4G.
- Initial JS (gzipped) target under 250 KB excluding three; total 3D assets under 5 MB.
- 60 fps on desktop, 30+ fps on mid-range mobile. Adaptive quality: drop pixel ratio, particle count and card shader complexity when frame time exceeds budget.
- Use instancing for repeated objects; pause rendering when the canvas is fully covered (light panels) or the tab is hidden.
- Poster/fallback image shown instantly under the loader; canvas replaces it when ready.

---

## 9. Accessibility and resilience

- **Reduce motion** toggle in the dock; also honours `prefers-reduced-motion`. In that mode: no glitch, slowed ambient motion, instant intro.
- All real content exists as **semantic HTML** (headings, lists) so screen readers and search engines read it even though visuals are in WebGL. Deck contents have visually hidden text lists.
- Visible keyboard focus; Menu reachable by keyboard; Escape closes it.
- Colour contrast checked on both dark and light panels (Emerald on `#F5F9F6` passes AA).
- **No-WebGL fallback:** show a notice and a static, readable version of the content.

---

## 10. Roadmap

1. **Foundations:** tokens, layout system, loader, header/dock/menu, scroll infrastructure.
2. **Hero + Philosophy:** blob, particles, principle morphing.
3. **Decks:** card geometry, shaders, fan/step choreography, captions.
4. **Content panels:** Research, About, Updates.
5. **Finale:** ring, terrain, outro copy.
6. **Polish:** post-processing, glitch, sound design (optional), real project visuals.
7. **Optimisation + QA:** device matrix (phones portrait/landscape, tablets, laptops, ultrawide), accessibility audit, deploy.

---

## 11. Open decisions

1. Confirm division accent hex values (section 3).
2. Provide the official blxnkl1 logo / wordmark assets. The current prototype uses a temporary geometric bracket glyph, not an approved official logo.
3. Real copy for Research and Updates; project URLs and visuals.
4. Optional: add a conversational prompt input (SLX-style) and/or sound design?
5. Languages: English only, or add Persian (RTL) later? Decide early because it affects typography and layout.
6. Hosting target and domain.

---

## 12. Running the prototype

Open `blxnkl1-prototype.html` in a desktop or mobile browser (internet needed for Three.js from cdnjs and the Google font; it degrades gracefully if either fails). Scroll top to bottom. Try rotating a phone to check landscape.

---

## 13. Prototype revision — visual refinement pass

This revision refines the existing prototype without changing its narrative structure, section order, Divisions / Projects card-deck choreography, or scroll model. The reference video supplied for this pass is the visual target for the hero form.

### Implemented in the HTML prototype
- **Hero form:** replaced the low-detail, near-spherical silhouette with a denser triangulated mesh (higher icosahedron subdivision), multi-scale noise displacement, asymmetry and directional deformation. The form retains its green faceted shading, additive wireframe, ambient dust and scroll-linked morphing. The intent is a more sculptural, irregular, organic mass rather than a smooth sphere or a generic particle cloud.
- **Loader / wordmark treatment:** replaced the circular placeholder glyph with a temporary geometric bracket-and-core mark. The mark draws in and glows on desktop; on small screens it becomes a static lightweight mark. This is a visual placeholder only and must be replaced with official brand assets when supplied. The numeric `000 → 100` loading behavior remains.
- **Project-card visuals:** retained the four-project deck and its timing, but added individual graphic identifiers to the project-card artwork (Fukan `F`, Damyar `D`, Tachyonity `T`, Infinite Toolbox tile-grid motif). These are prototype visual identifiers, **not official project logos**. Existing shader patterns and division accents remain.
- **Glass treatment:** added translucent layered shading, diagonal reflections, inner/outer edge highlights and deeper shadows to the 3D cards; the HTML caption and progress surfaces also use restrained blur, translucency and fine borders. Text contrast remains a priority.
- **Mobile restraint:** the loader mark is static at small widths and the caption glass treatment uses a simpler, more opaque surface to preserve legibility and reduce visual cost.

### Deliberately unchanged
- Divisions and Projects card count, content order, card-deck rise → fan → step → exit choreography, and section scroll lengths.
- Philosophy, Research, About, Updates and Finale content structure.
- Existing dark/light chapter transitions, chapter dock, menu, reduced-motion control, responsive aspect-ratio framing, and the pause-rendering optimization while the light panels cover the 3D canvas.

### Still required before production implementation
- Official blxnkl1 logo files and real project logos / screenshots. Until those are supplied, the temporary glyphs and project marks must remain clearly replaceable assets rather than being treated as final brand artwork.
- Visual QA on real desktop and mobile browsers, especially GPU load from the denser hero mesh and readability of the translucent cards.
- Final decision on framework (Next.js or Vite + React), language support, hosting and the real Research / Updates content.

The prototype is a visual direction and behavior reference, not production-ready application code.


---

## Prototype Revision — Brand Mark, Loader, Interactive Hero & Galaxy Field

**Status:** Updated prototype for owner review  
**Reference:** `blxnkl1-prototype-revised.html` and the owner-provided Apekon interaction video (2026-11-28)

This revision supersedes the previous prototype-specific visual notes where they conflict with the requirements below. It does not authorize changing the site's information architecture, section order, Divisions or Projects card-deck composition.

### 1. Brand mark

- Use the literal squared-bracket mark `[ ]` as the primary brand symbol.
- Use the existing neon mint brand color (`#42E69A`) with a restrained green glow.
- Remove the former circular/core glyph treatment from the header and loading experience.
- Keep the wordmark `blxnkl1` alongside the mark in the header.

### 2. Loading experience

- The loading screen must not feel empty or place the primary identity in a corner.
- Center a large `[ ]` mark both horizontally and vertically.
- The mark behaves like a neon sign: irregularly flickering between dim and illuminated states.
- Flicker frequency increases as loading progress advances. At completion, the mark becomes steadily and fully illuminated.
- The progress indicator and percentage remain secondary, near the bottom edge.
- Once fully illuminated, dismiss the loading screen with a smooth upward transition while the Hero scene reveals/rises smoothly underneath.
- Respect reduced-motion preferences.

### 3. Hero object — interactive luminous sphere

The supplied reference video is the visual and interaction target for this element.

- Replace the simple organic blob presentation with a highly detailed, near-spherical three-dimensional object.
- Its surface should read as a dense field of luminous nodes and fine triangular connections/facets, with metallic depth and controlled highlights. It should feel like a crafted digital/galactic object, not a low-poly toy, dust cloud, or flat wireframe.
- The object must respond continuously and smoothly to pointer movement on desktop.
- On supported mobile devices, use device orientation/tilt as the primary input so moving/tilting the phone changes the sphere's orientation. Handle browser permission requirements gracefully and retain touch/pointer fallback.
- Keep subtle autonomous rotation and surface movement when there is no input.
- The visual should remain dark, refined, and high contrast, with mint/white luminous details; avoid excessive rainbow/glitch effects.
- Preserve the existing Hero text, section structure, and scroll narrative.

### 4. Ambient particles — galaxy rather than dust

- Increase the number and visual richness of particles throughout the site's 3D background.
- Distribute them as a deep spatial field with a subtle spiral/galactic structure: denser clusters, a soft core, scattered stars, varied size/brightness, and independent twinkle.
- Use slow drift/parallax to create depth. Avoid the appearance of uniformly distributed floating dust.
- Maintain readability behind content and use adaptive density / pixel ratio on mobile and lower-performance devices.

### 5. Research and About glass panels

- Convert the Research content rows/cards and About content blocks into glassmorphism surfaces.
- The glass may use a darker or subtly tinted green shade behind the content, with translucent layered surfaces, soft blur, restrained border highlights, inner reflections, and depth.
- Keep text contrast and accessibility high; the panels must not become opaque flat cards.
- Do not change the content hierarchy or rewrite placeholder copy as factual claims.

### 6. Finale mark

- In the `08 — Start from blank` finale, replace the circular ring object with a dimensional `[ ]` symbol.
- Add restrained geometric / machined details and luminous mint material so it feels like the same brand mark translated into a 3D object.
- Keep the finale's existing composition and timing unless a small adjustment is required for the new mark.

### Implementation and acceptance notes

- Treat the revised HTML prototype as the visual source of truth for implementation.
- Do not replace the selected mark with a different logo concept.
- Do not invent official project logos or project screenshots. Temporary graphic identifiers may be used only until approved assets are supplied.
- Preserve the existing section order, Divisions and Projects structure, project descriptions, and scroll-driven card-deck behavior.
- Test desktop pointer interaction, mobile device-orientation behavior (including permission flow), reduced motion, responsive layouts, and performance.
- The standalone HTML prototype is an interaction/design reference; the production implementation should recreate its behavior with maintainable components and appropriately optimized 3D rendering.


---

## 10. Founder review corrections — 2026-11-28 (authoritative)

The founder reviewed the latest browser screenshots and supplied the original neon logo artwork. The following corrections supersede any conflicting earlier prototype details.

### 10.1 Exact brand mark
- Use the supplied square-bracket mark: two squared, opposing brackets, matching the uploaded reference image. Do not typeset a literal `[ ]` with a font and do not use the earlier rounded/crosshair glyph.
- The same mark must appear consistently in:
  1. the centered loading screen,
  2. the top navigation beside the `blxnkl1` wordmark,
  3. the `08 — Start from blank` finale.
- Match the artwork's pale neon mint core (`#A2FFD0`) with a restrained green glow. Preserve the square corners, stroke proportions, and generous gap between brackets.
- The navigation wordmark and Menu control must remain legible over every chapter, including Research and About. Use a high-contrast light foreground and a restrained dark/translucent control surface where necessary.

### 10.2 Hero sphere — geometry must read as a sphere
- The Hero object must clearly read as a near-perfect, detailed sphere. The previous irregular mound/blob silhouette is not acceptable.
- Use a high-resolution triangulated spherical base, with dense fine triangular edges and luminous surface nodes. Keep displacement subtle and controlled; do not distort the silhouette into an amorphous mass.
- The sphere should have visible depth, facets, metallic shading, a soft luminous rim and many small surface points. The reference is a detailed interactive digital sphere, not a low-poly toy.
- Maintain smooth mouse response on desktop and device-tilt response on supported mobile devices.

### 10.3 Galactic particles — size, legibility and coverage
- Keep the increased particle count, but make individual particles substantially smaller and less visually dominant. Most should read as tiny stars; only a very small minority may be slightly brighter.
- Particles must never obscure headings, body copy, project labels, controls or cards. Reduce point size, brightness and opacity as needed behind text.
- The field must span the full composition and remain present through all major scroll chapters; do not leave large sections or viewport regions visually empty.
- Use a layered spatial distribution (subtle spiral arms, distant halo, sparse foreground stars), not large glowing dust motes. Preserve depth and gentle twinkle/parallax.

### 10.4 Research and About — distinct glass palettes
- Research and About must use visibly different tinted glass palettes:
  - Research: deep forest / emerald green glass.
  - About: cool blue / slate glass.
- Keep both surfaces translucent with blur, subtle highlights and readable light text.
- The fixed top navigation must not inherit dark text when these dark-tinted panels are visible.

### 10.5 Research layout
- Display all five Research topics in one vertical column, matching the earlier single-column layout.
- Each row should remain compact: smaller title and description typography, restrained padding, and a clear title/description hierarchy.
- Do not turn the five topics into a two-column card grid. On mobile, retain a single column and allow text to wrap naturally.

### 10.6 Acceptance checks for this revision
- Compare the loading, navbar and finale marks side-by-side with the supplied logo image.
- Confirm the Hero silhouette remains spherical at rest and during pointer/device tilt; inspect at desktop and mobile sizes.
- Verify particles remain small, legible and distributed across the entire scroll experience without obscuring content.
- Confirm Research is green-tinted, About is blue/slate-tinted, and navbar controls remain readable over both.
- Confirm exactly five Research topics appear in one vertical column.
- Run JavaScript syntax checks, responsive checks, reduced-motion checks and a real-browser WebGL smoke test before treating the prototype as final.


---

## 10.7 Follow-up visual corrections — 2026-11-28

This subsection supersedes any conflicting details in earlier prototype notes.

### Brand bracket spacing
- The two brackets must be clearly separated, with a generous visible central gap.
- Never use a font-rendered `[ ]` approximation. Use the shared SVG mark in Loading and Navbar.
- The finale must use the same recognizable two-bracket silhouette in 3D.

### Particle density and visibility
- Touch/mobile devices: target 100,000 GPU point particles in one batched `THREE.Points` draw call.
- Desktop: use a lighter 24,000-particle field.
- Particle size must be visibly larger than the previous near-invisible revision, while remaining star-like rather than dust-like.
- Keep the field distributed across the complete visual composition. Use subtle spiral arms and a halo, with restrained opacity behind text.
- Validate on representative mobile hardware. If 100,000 points causes frame drops or thermal issues, use a measured adaptive fallback while preserving the visual density.

### Finale 3D mark
- Build two independent, clearly separated squared brackets (`[     ]`) from 3D geometry.
- Remove inner vertical rails or any central elements that make the mark look like bars, a ring, or a filled glyph.
- Keep the mark generally front-facing during the finale animation. Only allow subtle perspective movement; do not rotate it edge-on.
- Match the spacing and proportions of the shared SVG logo.

### Acceptance checks
- Verify the SVG mark has a clearly visible central gap in Loading and Navbar.
- Verify the 3D finale mark is unmistakably two separate brackets at the actual finale camera angle and scale.
- Verify mobile renders 100,000 points in a single batched points object, with visible but controlled star sizes.
- Measure mobile frame rate and GPU load; document any adaptive fallback.
