/**
 * Particle data-flow parameters for the cinematic section transition.
 *
 * The transition is a CONTINUOUS ORGANIC CURRENT, not an object:
 *
 *   page-wide Galaxy → organic convergence → vertical data stream
 *                    → organic dispersion → page-wide Galaxy
 *
 * There is no silhouette. There is no pinched waist, no upper/lower bulb and no
 * mirrored pair of masses: a coherent central current opens smoothly into a
 * wider entry region and a wider exit region, carries an irregular, breathing
 * outline and a swaying centreline, and fades out at its open ends, so
 * particles read as flowing *through* it rather than filling a shape.
 *
 * This module is the single source of the tunable numbers + viewport adaptation;
 * the GLSL in `scene/shaders.ts` (`GALAXY_FLOW`) is the one implementation of
 * the per-particle positioning (shader-side, no CPU loop, no extra particle
 * system). Keep the constants below in lock-step with `FS_*` in that shader.
 *
 * Coordinate space matches `Galaxy`'s world: origin at screen centre, Y up.
 */

export const FLOW_STREAM = {
  /** Half-length of the channel (world units, pre-vertical-scale). */
  halfHeight: 2.55,
  /** Half-width of the coherent central current. */
  widthNeck: 0.5,
  /** Half-width where the current opens at the entry / exit regions. */
  widthEnd: 0.94,
  /** Length fraction over which the opening eases into the current (C1). */
  endBlend: 0.4,
  /** Organic width variation along the channel (fraction of the width). */
  widthVariation: 0.12,
  /** Lateral sway of the channel centreline (world units, pre-scale). */
  sway: 0.15,
  /** Lateral turbulence amplitude (world units, pre-scale). */
  turbulence: 0.11,
  /** Depth fraction of the radial offset (volumetric, not a flat plane). */
  depth: 0.62,
  /** Depth plane the channel is drawn on (camera sits at z = 7). */
  planeZ: -1.3,
  /** Fraction of each OPEN end that fades out (hides the flow wrap seam). */
  endFade: 0.1,
  /** Recycles across a full transition; SCROLL-keyed, not time-keyed. */
  flowPerTransition: 1,
  /** Slow continuous travel onset per second (secondary to scroll). */
  creepPerSecond: 0.06,
} as const;

/** Minimum vertical scale (never collapses the channel). */
export const FLOW_SCALE_Y_MIN = 0.72;
/** Maximum vertical scale (never overflows the available viewport height). */
export const FLOW_SCALE_Y_MAX = 1.1;

/**
 * Visible world-space height at the channel plane for the scene camera
 * (z = 7, vertical FOV 40°): 2 · (7 + |planeZ|) · tan(20°). Used to reason about
 * vertical fill; actual px output scales with canvas height (no fixed px size).
 */
export const SCENE_VISIBLE_HEIGHT = 2 * (7 + Math.abs(FLOW_STREAM.planeZ)) * Math.tan(((40 * Math.PI) / 180) / 2);

/**
 * HORIZONTAL scale for the channel.
 *
 * The camera FOV is vertical, so the visible world WIDTH (and therefore how
 * wide a fixed world-space channel appears) shrinks with the aspect ratio. The
 * exponent keeps the stream a similar *fraction* of the screen while leaving
 * portrait slightly wider in relative terms, so mobile never compresses the
 * flow into a hairline. Ultrawide is capped so it does not become a slab.
 */
export function streamScaleFor(aspect: number, reducedMotion: boolean): number {
  const safe = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.6;
  // 1 at the reference landscape aspect; sub-linear so portrait stays readable.
  const scale = Math.min(1.25, Math.max(0.42, Math.pow(safe / 1.6, 0.6)));
  return reducedMotion ? scale * 0.95 : scale;
}

/**
 * VERTICAL scale (independent of the horizontal one): adapts the channel length
 * to the available viewport height/orientation so the flow spans the frame and
 * never clips. Portrait keeps full length (width is already narrowed).
 */
export function streamScaleYFor(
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

  let scaleY = 1;
  // Ultrawide landscape: keep the total length inside a short-ish frame.
  if (effectiveAspect > 2.2) scaleY = 0.98;

  // Short viewports (px height): gently shorten so the ends never clip.
  if (viewportHeightPx !== undefined && viewportHeightPx > 0) {
    const SHORT_VIEWPORT_PX = 480;
    if (viewportHeightPx < SHORT_VIEWPORT_PX) {
      const k = Math.max(0.85, Math.min(1, 0.85 + (viewportHeightPx / SHORT_VIEWPORT_PX) * 0.15));
      scaleY *= k;
    }
  }

  if (reducedMotion) scaleY *= 0.98;
  return Math.max(FLOW_SCALE_Y_MIN, Math.min(FLOW_SCALE_Y_MAX, scaleY));
}

/** Viewport aspect, guarded. */
export function viewportAspect(width: number, height: number): number {
  return Math.max(0.3, Math.min(4, width / Math.max(1, height)));
}
