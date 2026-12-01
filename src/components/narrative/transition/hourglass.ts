/**
 * Hourglass silhouette + flow math for the cinematic particle transition.
 * Pure, framework-agnostic helpers; the same constants feed the GLSL in
 * `Galaxy` (no duplicated particle system, just shared parameters).
 *
 * Coordinate space matches `Galaxy`'s world: origin at screen centre, Y up,
 * small Z depth. The hourglass is centred + vertical.
 *
 * Shape goals (refinement of the previous sharp two-cone form):
 *  - NO sharp triangular silhouette; NO pointed upper/lower tips.
 *  - Smooth curved bodies (smoothstep widening) rather than linear cones.
 *  - A short, smooth, rounded, tube-like central channel ("throat"): a real
 *    constant-radius passage (`waistHalfWidth > 0`, `throatHalfHeight`) that
 *    connects the two wider regions — not a single pinched vertex.
 *  - Gradual transition upper body → central connection → lower body.
 *  - Soft rounded ends at the top/bottom rims.
 *  - Recognisable hourglass, not two separate circles (throat stays joined,
 *    body radius < rim, single continuous distribution).
 *  - Continuous particle distribution (uniform along the channel + uniform
 *    disc per cross-section + smooth per-particle jitter, no hard slots).
 *
 * VERTICAL EXTENT (taller hourglass, independent of horizontal proportions):
 *  - `halfHeight` sets the vertical span (distance between the upper and lower
 *    particle masses); it is a VERTICAL parameter and does NOT change width.
 *  - Vertical scale (`scaleY`, `hourglassScaleYFor`) is applied INDEPENDENTLY
 *    of horizontal scale (`scale`, `hourglassScaleFor`): increasing height
 *    never widens the central waist or distorts proportions; NOT a uniform
 *    scale of the whole particle system.
 *  - `waistHalfWidth` (central tube radius) and `rimHalfWidth` are horizontal
 *    and unchanged by vertical adjustments.
 *  - Height ADAPTS TO THE VIEWPORT: scale factors derive from viewport aspect
 *    (and reduced motion), are clamped to a safe range, and world-space height
 *    automatically maps to a responsive fraction of canvas pixels at any
 *    viewport size / orientation — never one fixed pixel value.
 *
 * Portrait screens narrow it horizontally and slightly reduce horizontal size
 * so the silhouette stays recognisable on mobile; vertical extent is kept
 * (independent `scaleY`); landscape keeps full width. Both horizontal scaling
 * + vertical scaling + portrait narrowing adapt to aspect ratio.
 */

export const HOURGLASS = {
  /** Half-height of the full formation (world units, pre-scale). Vertical span. */
  halfHeight: 2.4,
  /** Half-width at the wide rim (top/bottom). Horizontal; unchanged by height. */
  rimHalfWidth: 1.55,
  /** Half-width of the smooth cylindrical throat (NOT a point). Central waist. */
  waistHalfWidth: 0.34,
  /** Half-height of the constant-radius central channel (normalised 0..1). */
  throatHalfHeight: 0.2,
  /** Normalised |y| where body has fully widened to rim (< 1, room to round). */
  rimEdge: 0.9,
  /** Soft rounding amount at the very top/bottom rims (0 = flat). */
  endRound: 0.12,
  /** Depth spread (Z), keeps it 3D without fighting readability. */
  depth: 0.22,
  /** Baseline flow speed multiplier (cycles per second through the waist). */
  flowRate: 0.5,
} as const;

/** Minimum vertical scale (never collapses the hourglass). */
export const HOURGLASS_SCALE_Y_MIN = 0.72;
/** Maximum vertical scale (never overflows the available viewport height). */
export const HOURGLASS_SCALE_Y_MAX = 1.1;

/**
 * Visible world-space height at the hourglass plane for the scene camera
 * (z=7, vertical FOV 40°). Used to reason about vertical fill; actual px
 * output auto-scales with canvas height (no fixed pixel height).
 */
export const SCENE_VISIBLE_HEIGHT = 2 * 7 * Math.tan(((40 * Math.PI) / 180) / 2); // ≈ 5.09

/** Numerically safe smoothstep on [0,1], matching GLSL `smoothstep`. */
function smoothstep01(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Smooth body radius for normalised height `a = |y| / halfHeight` in [0,1]
 * (0 = waist, 1 = rim). Symmetric, continuous, C1 at the throat + rim edges.
 * NOT a linear cone → no sharp triangular silhouette, no pointed tips.
 */
export function hourglassRadius(a: number): number {
  const t = smoothstep01(HOURGLASS.throatHalfHeight, HOURGLASS.rimEdge, a);
  const body = HOURGLASS.waistHalfWidth + (HOURGLASS.rimHalfWidth - HOURGLASS.waistHalfWidth) * t;
  const endRound = 1 - HOURGLASS.endRound * smoothstep01(HOURGLASS.rimEdge, 1, a);
  return body * endRound;
}

/** Stable per-particle pseudo-random in [0,1). No per-frame RNG / allocations. */
export function pseudoRandom(seed: number, salt: number): number {
  const x = Math.sin(seed * 12.9898 + salt * 78.233 + salt * salt * 0.137) * 43758.5453;
  return x - Math.floor(x);
}

export interface HourglassSample {
  x: number;
  y: number;
  z: number;
}

/** Navigation direction through the hourglass waist. */
export type FlowDirection = 1 | -1;

/**
 * Hourglass target for particle `index` at `flow` (accumulated cycles).
 * `direction` = +1 downward / -1 upward flow through the smooth central tube.
 * `aspect` = viewport width/height; `scale` fits horizontal width;
 * `scaleY` scales VERTICAL extent independently (defaults to `scale`).
 * `flowSpeed` defaults to HOURGLASS.flowRate.
 *
 * Kept in lock-step with the GLSL `hourglassTarget` in `scene/shaders.ts`.
 */
export function hourglassPosition(
  index: number,
  flow: number,
  aspect: number,
  scale: number,
  flowSpeed: number = HOURGLASS.flowRate,
  direction: FlowDirection = 1,
  scaleY: number = scale,
): HourglassSample {
  const rnd1 = pseudoRandom(index, 1); // vertical slot
  const rnd2 = pseudoRandom(index, 2); // radial
  const rnd3 = pseudoRandom(index, 3); // angle
  const rnd4 = pseudoRandom(index, 4); // slot jitter

  const span = HOURGLASS.halfHeight * 2;
  const v = wrap01(rnd1 + direction * flow * flowSpeed + rnd4 * 0.04);
  const yUnit = 0.5 - v; // +0.5 top … -0.5 bottom
  // VERTICAL extent uses independent scaleY; horizontal width uses scale.
  const y = yUnit * span * scaleY;

  const a = Math.abs(yUnit) * 2; // 0 at waist … 1 at rim
  const width = hourglassRadius(a) * scale;

  const angle = rnd3 * Math.PI * 2;
  const radius = Math.sqrt(rnd2) * width;
  let x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius * HOURGLASS.depth + (pseudoRandom(index, 5) - 0.5) * 0.06 * scale;

  const portrait = aspect < 1;
  x *= portrait ? 0.62 + aspect * 0.3 : 1; // narrow portrait

  return { x, y, z };
}

function wrap01(v: number): number {
  return v - Math.floor(v);
}

/**
 * HORIZONTAL hourglass scale for viewport aspect + reduced-motion.
 * NOTE: applied to X/Z width only; vertical extent uses `hourglassScaleYFor`
 * independently, so adjusting height never widens the central waist.
 */
export function hourglassScaleFor(aspect: number, reducedMotion: boolean): number {
  const portrait = aspect < 1;
  let scale = portrait ? 0.74 : 1;
  if (aspect > 2.2) scale = 0.9; // ultrawide
  if (portrait && aspect < 0.6) scale = 0.66;
  if (reducedMotion) scale *= 0.9;
  return scale;
}

/**
 * VERTICAL hourglass scale for viewport aspect + reduced-motion.
 * Independent of horizontal scale. Adapts the hourglass height to the
 * available viewport (aspect + orientation); clamped to a safe range so the
 * top/bottom stay inside the viewport while the hourglass reads noticeably
 * taller. Portrait keeps full vertical extent (width is already narrowed).
 */
export function hourglassScaleYFor(
  aspect: number,
  reducedMotion: boolean,
  viewportHeightPx?: number,
  viewportWidthPx?: number,
): number {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  // Prefer real viewport pixels for orientation when available; aspect is a fallback.
  const pxAspect =
    viewportWidthPx !== undefined && viewportHeightPx !== undefined && viewportHeightPx > 0
      ? viewportWidthPx / viewportHeightPx
      : safeAspect;
  const effectiveAspect = Number.isFinite(pxAspect) && pxAspect > 0 ? pxAspect : safeAspect;
  const portrait = effectiveAspect < 1;

  let scaleY = 1;
  // Tall/narrow portrait: vertical space is ample; width already narrowed → keep height.
  if (portrait) scaleY = 1.02;
  // Very narrow portrait: keep silhouette inside width-constrained viewport; height stays full.
  if (portrait && effectiveAspect < 0.5) scaleY = 1.0;
  // Ultrawide landscape: keep total height inside a short-ish frame.
  if (effectiveAspect > 2.2) scaleY = 0.98;

  // Short viewports (px height): gently reduce height so top/bottom never clip;
  // tall viewports keep full extent. No fixed pixel height — adapts to available space.
  if (viewportHeightPx !== undefined && viewportHeightPx > 0) {
    const SHORT_VIEWPORT_PX = 480;
    if (viewportHeightPx < SHORT_VIEWPORT_PX) {
      const k = Math.max(0.85, Math.min(1, 0.85 + (viewportHeightPx / SHORT_VIEWPORT_PX) * 0.15));
      scaleY *= k;
    }
  }

  // Reduced motion keeps the short subtle variant; geometry unaffected, but stay conservative.
  if (reducedMotion) scaleY *= 1;
  return Math.max(HOURGLASS_SCALE_Y_MIN, Math.min(HOURGLASS_SCALE_Y_MAX, scaleY));
}

/** Viewport aspect, guarded. */
export function viewportAspect(width: number, height: number): number {
  return Math.max(0.3, Math.min(4, width / Math.max(1, height)));
}
