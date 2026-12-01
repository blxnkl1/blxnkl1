/**
 * Cinematic hourglass section transitions.
 *
 * Animation state lives in its own `CinematicTransitionState`, kept entirely
 * separate from ordinary section content. The state machine is framework
 * agnostic; React and the Three.js scene both read/write the same ref.
 */

/** A section boundary that gets a cinematic transition. Ordered, section-specific. */
export interface CinematicBoundary {
  /** Stable id, e.g. `philosophy-divisions`. */
  id: string;
  /** id of the section the user is leaving. */
  from: string;
  /** id of the section the user is entering. */
  to: string;
  /** Optional per-boundary overrides (reusable, configurable). */
  convergeMs?: number;
  flowMs?: number;
  disperseMs?: number;
  /** Force a quality ceiling for this boundary. */
  maxQuality?: TransitionQuality;
}

/** Particle-transition phases. */
export type TransitionPhase = "idle" | "converge" | "flow" | "disperse";

/**
 * Navigation direction through the hourglass.
 * +1 = downward (enter `to`; particles flow down the waist);
 * -1 = upward (return to `from`; particles flow up the waist).
 */
export type TransitionDirection = 1 | -1;

/** Adaptive quality levels (matches requested vocabulary). */
export type TransitionQuality = "high" | "medium" | "low";

/** Resolved, per-transition rendering parameters. */
export interface TransitionQualityProfile {
  quality: TransitionQuality;
  /** Fraction of existing particles drawn during the transition (resting = 1). */
  particleFraction: number;
  /** Flow speed (recycles per second through the waist; signed by direction). */
  flowSpeed: number;
  /** Secondary drift multiplier applied while in hourglass. */
  driftScale: number;
  /** Whether simplified secondary effects are allowed. */
  secondaryEffects: boolean;
  /** 0..1 handed to the shader to simplify calculations on weak hardware. */
  shaderQuality: number;
  convergeMs: number;
  flowMs: number;
  disperseMs: number;
  /** Short subtle variant when reduced motion is requested. */
  reducedMs: number;
}

/** Live transition state read by the scene every frame. */
export interface CinematicTransitionState {
  active: boolean;
  phase: TransitionPhase;
  /** 0..1 progress across the whole transition. */
  progress: number;
  /** 0..1 progress *within the current phase* (drives the coordinated scroll). */
  phaseProgress: number;
  /** 0..1 hourglass blend sent to the shader (`uHourglass`). */
  convergence: number;
  /** Accumulated flow cycles through the waist (`uFlow`); signed by `direction`. */
  flow: number;
  /** Explicit navigation direction (+1 down / -1 up). */
  direction: TransitionDirection;
  quality: TransitionQuality;
  reducedMotion: boolean;
  /** Viewport width / height; portrait adaptation. */
  aspect: number;
  /** Hourglass horizontal scale to fit visible area. */
  hourglassScale: number;
  /** Hourglass vertical scale (independent; taller hourglass, viewport-adapted). */
  hourglassScaleY: number;
  /** Fraction of particles drawn (restored to 1 when inactive). */
  particleFraction: number;
  /** Secondary effects allowed. */
  secondaryEffects: boolean;
  /** 0..1 shader simplification. */
  shaderQuality: number;
  /** Secondary-drift multiplier. */
  driftScale: number;
  /** Smoothed scene FPS measured outside the controller (runtime signal). */
  fps: number;
  boundaryId: string | null;
  /** Monotonic timestamp of last update (performance.now()). */
  updatedAt: number;
}

export function createCinematicTransitionState(): CinematicTransitionState {
  return {
    active: false,
    phase: "idle",
    progress: 0,
    phaseProgress: 0,
    convergence: 0,
    flow: 0,
    direction: 1,
    quality: "high",
    reducedMotion: false,
    aspect: 1.6,
    hourglassScale: 1,
    hourglassScaleY: 1,
    particleFraction: 1,
    secondaryEffects: true,
    shaderQuality: 1,
    driftScale: 1,
    fps: 60,
    boundaryId: null,
    updatedAt: 0,
  };
}
