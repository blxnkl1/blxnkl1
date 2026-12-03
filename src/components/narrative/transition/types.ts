/**
 * Cinematic particle data-flow section transitions.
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
  /**
   * Start the transition at the measured reveal of the target's own visual
   * surface instead of at the source's stage handoff.
   *
   * Needed when the target's surface (Section 05's glass panel) is a hard visual
   * boundary that sits a whole viewport beyond the source's handoff: starting at
   * the handoff means the surface edge enters the viewport in the same frame the
   * transition begins, so it appears alongside — not through — the particle
   * flow. With this flag the gate opens one measured lead earlier, timed so the
   * surface edge appears exactly when convergence completes.
   */
  revealAtSurface?: boolean;
  /** Optional per-boundary overrides (reusable, configurable). */
  convergeMs?: number;
  flowMs?: number;
  disperseMs?: number;
  /** Force a quality ceiling for this boundary. */
  maxQuality?: TransitionQuality;
}

/**
 * Particle-transition phases.
 *
 * `awaiting-ack` is an explicit final-render state: the controller has
 * published the final dispersion state, but the shared state must stay active
 * until the scene renders it and acknowledges the frame. The transition may
 * only return to `idle` after that acknowledgement (or an explicit safe
 * fallback).
 */
export type TransitionPhase = "idle" | "converge" | "flow" | "disperse" | "awaiting-ack";

/**
 * Navigation direction of the particle flow.
 * +1 = downward (enter `to`; particles travel down the channel);
 * -1 = upward (return to `from`; particles travel up the channel).
 */
export type TransitionDirection = 1 | -1;

/**
 * Section-transition lifecycle (interaction model), tracked separately from
 * the particle `TransitionPhase`. Boundary-triggered:
 *
 *   NORMAL       user is interacting with the current section;
 *   READY        a measured section boundary has been reached — the next
 *                intentional directional input can start a transition;
 *   TRANSITIONING the cinematic animation is running; duplicate triggers are
 *                blocked and scroll input is taken control of;
 *   COMPLETED    the next section has become active; readiness for the next
 *                boundary is (re)initialized from fresh measured geometry.
 *
 * On mobile this is the single source of truth for triggering; desktop keeps
 * its existing behavior and stays `NORMAL`.
 */
export type SectionTransitionState = "NORMAL" | "READY" | "TRANSITIONING" | "COMPLETED";

/** Adaptive quality levels (matches requested vocabulary). */
export type TransitionQuality = "high" | "medium" | "low";

/** Resolved, per-transition rendering parameters. */
export interface TransitionQualityProfile {
  quality: TransitionQuality;
  /** Fraction of existing particles drawn during the transition (resting = 1). */
  particleFraction: number;
  /** Flow speed (recycles per second along the channel; signed by direction). */
  flowSpeed: number;
  /** Secondary drift multiplier applied while in the stream. */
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
  /** 0..1 convergence blend of the particle stream (diagnostic). */
  convergence: number;
  /** Accumulated flow cycles through the waist (`uFlow`); signed by `direction`. */
  flow: number;
  /** Explicit navigation direction (+1 down / -1 up). */
  direction: TransitionDirection;
  quality: TransitionQuality;
  reducedMotion: boolean;
  /** Viewport width / height; portrait adaptation. */
  aspect: number;
  /** Channel horizontal scale to fit the visible area (viewport aspect). */
  streamScale: number;
  /** Channel vertical scale (independent; viewport-height adapted). */
  streamScaleY: number;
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
  /**
   * Monotonic token published by the lifecycle when the final dispersion state
   * must be rendered before the transition may reset. 0 = nothing pending.
   */
  finalRenderToken: number;
  /**
   * Token of the last final state that the scene actually consumed while
   * updating its uniforms (written from the render loop, read by the
   * lifecycle). Equality with `finalRenderToken` is the render handshake.
   */
  renderedToken: number;
  /** Progress value the scene consumed in its most recent frame (diagnostic). */
  renderedProgress: number;
  /** Monotonic count of scene frames rendered while a transition was active. */
  renderFrames: number;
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
    streamScale: 1,
    streamScaleY: 1,
    particleFraction: 1,
    secondaryEffects: true,
    shaderQuality: 1,
    driftScale: 1,
    fps: 60,
    boundaryId: null,
    updatedAt: 0,
    finalRenderToken: 0,
    renderedToken: 0,
    renderedProgress: 0,
    renderFrames: 0,
  };
}
