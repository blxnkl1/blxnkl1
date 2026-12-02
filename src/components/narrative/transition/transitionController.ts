import type { CinematicBoundary, CinematicTransitionState, TransitionDirection, TransitionPhase, TransitionQuality, TransitionQualityProfile } from "./types";
import { streamScaleFor, streamScaleYFor, viewportAspect } from "./flowStream";
import { clamp, smoothstep } from "../math";
import { qualityProfile } from "./quality";
import {
  ARRIVE_EPS,
  PROGRESS_EPS,
  TRANSITION_COMPLETE,
  TRANSITION_CONVERGE_END,
  TRANSITION_FLOW_END,
  destinationFor,
  targetChapterIdFor,
  type MeasuredBoundary,
} from "./boundary";

/**
 * ONE coordinated, scroll-driven cinematic transition controller.
 *
 * There is no independent particle-transition timer and no independent
 * viewport-scroll animation. Actual viewport scroll progress is the single
 * authoritative source of truth:
 *
 *   normalized progress `p` ∈ [0,1]
 *     p = 0.0              transition start (original particle distribution)
 *     p ∈ [0,   0.3]       particle convergence
 *     p ∈ [0.3, 0.7]       continuous stream + directional particle flow
 *     p ∈ [0.7, 1.0]       particle dispersion
 *     p = 1.0              destination reached → transition complete
 *
 *   `p = clamp((scrollY − startY) · direction / |destY − startY|, 0, 1)`
 *   read from the *actual* `window.scrollY`, never from a commanded value.
 *
 * Responsibilities:
 *   - determine source + destination boundaries (shared `resolveGate` /
 *     `destinationFor`, same logic as the indicator);
 *   - determine navigation direction;
 *   - calculate the actual scroll destination (sticky-aware, live geometry,
 *     clamped to real scroll bounds; `offsetTop` not trusted);
 *   - control the transition lifecycle (idle → converge → flow → disperse → idle);
 *   - derive `p` + phase + particle state from actual viewport position;
 *   - update the particle renderer using `p`;
 *   - complete ONLY when the viewport reaches its destination within tolerance.
 *
 * Pure: no DOM, no rendering, no timers, no scroll writes. The caller owns the
 * single scroll driver + the single animation frame loop. `p` is mutated in
 * place into `CinematicTransitionState` (no per-frame allocation).
 */

const clamp01 = (v: number): number => clamp(v);

export interface CinematicTransitionControllerOptions {
  reducedMotion?: boolean;
  /** Navigation direction (+1 down / -1 up); signs particle flow. */
  direction?: TransitionDirection;
  quality?: TransitionQuality;
  profile?: TransitionQualityProfile;
  aspect?: number;
  /** Channel horizontal scale to fit the visible area. */
  streamScale?: number;
  /** Channel vertical scale (independent; viewport height). */
  streamScaleY?: number;
  /** Normalized `p` where convergence completes (default 0.3). */
  convergeEnd?: number;
  /** Normalized `p` where dispersion begins (default 0.7). */
  flowEnd?: number;
  onPhaseChange?: (phase: TransitionPhase) => void;
  onComplete?: () => void;
}

export class CinematicTransitionController {
  private phase: TransitionPhase = "idle";
  private profile: TransitionQualityProfile;
  private reducedMotion: boolean;
  private readonly onPhaseChange?: (phase: TransitionPhase) => void;
  private readonly onComplete?: () => void;
  private direction: TransitionDirection = 1;
  private readonly convergeEnd: number;
  private readonly flowEnd: number;

  // ---- scroll range (single source of truth for progress) ----
  private startY = 0;
  private destY = 0;
  private distance = 0; // |destY − startY|, > 0
  private scrollY = 0; // last actual viewport position
  private progress = 0; // normalized p ∈ [0,1]
  private targetChapterId: string | null = null;
  private sourceChapterId: string | null = null;
  private boundaryId: string | null = null;
  /** True once the final state is published and awaiting a render ack. */
  private awaitingAck = false;

  private aspect: number;
  private streamScale: number;
  private streamScaleY: number;
  private viewportHeightPx?: number;
  private viewportWidthPx?: number;

  constructor(options: CinematicTransitionControllerOptions = {}) {
    this.reducedMotion = options.reducedMotion ?? false;
    this.direction = options.direction ?? 1;
    const quality = options.quality ?? "high";
    this.profile = options.profile ?? qualityProfile(quality);
    this.onPhaseChange = options.onPhaseChange;
    this.onComplete = options.onComplete;
    this.convergeEnd = clamp01(options.convergeEnd ?? TRANSITION_CONVERGE_END);
    this.flowEnd = clamp01(options.flowEnd ?? TRANSITION_FLOW_END);
    this.aspect = options.aspect ?? 1.6;
    this.streamScale = options.streamScale ?? streamScaleFor(this.aspect, this.reducedMotion);
    this.streamScaleY = options.streamScaleY ?? streamScaleYFor(this.aspect, this.reducedMotion);
  }

  get isActive(): boolean {
    return this.phase !== "idle";
  }

  get currentPhase(): TransitionPhase {
    return this.phase;
  }

  /** Normalized progress `p` ∈ [0,1] (authoritative, scroll-derived). */
  get currentProgress(): number {
    return this.progress;
  }

  get navigationDirection(): TransitionDirection {
    return this.direction;
  }

  /** Chapter/section that must be active at completion. */
  get targetChapter(): string | null {
    return this.targetChapterId;
  }

  /** Actual scroll destination `destY`. */
  get destinationScrollY(): number {
    return this.destY;
  }

  /** True while the final state is published but not yet rendered. */
  get isAwaitingAck(): boolean {
    return this.awaitingAck;
  }

  /** Scroll `scrollY` at transition start. */
  get startScrollY(): number {
    return this.startY;
  }

  /** Normalized scroll progress for an arbitrary actual `scrollY`. */
  progressAt(scrollY: number): number {
    if (!(this.distance > 0)) return this.phase === "idle" ? 0 : TRANSITION_COMPLETE;
    // Scroll positions are quantized by browsers (mobile especially snaps to
    // whole CSS pixels), while a measured destination can be fractional
    // (e.g. `entry = top + travel * 0.16`). Without this pixel tolerance the
    // normalized progress can sit at 0.9995 forever and completion would only
    // be reached through the watchdog. Arrival is a pixel fact, not an
    // asymptotic one: inside ARRIVE_EPS the progress is complete.
    if (Math.abs(scrollY - this.destY) <= ARRIVE_EPS) return TRANSITION_COMPLETE;
    const raw = ((scrollY - this.startY) * this.direction) / this.distance;
    return clamp01(raw);
  }

  /** Whether `scrollY` has reached `destY` within tolerance. */
  isAtDestination(scrollY: number, tolerancePx: number = ARRIVE_EPS): boolean {
    return Math.abs(scrollY - this.destY) <= tolerancePx;
  }

  /** Whether normalized progress has reached 1. */
  isProgressComplete(scrollY: number): boolean {
    return this.progressAt(scrollY) >= TRANSITION_COMPLETE - PROGRESS_EPS;
  }

  /**
   * Begin a transition. `startY` = actual `window.scrollY`; `destY` =
   * `destinationFor(boundary, direction, maxScroll)`. Returns false if active.
   */
  start(
    boundary: CinematicBoundary | MeasuredBoundary | null,
    overrides?: {
      reducedMotion?: boolean;
      aspect?: number;
      direction?: TransitionDirection;
      startY?: number;
      destY?: number;
      maxScroll?: number;
    },
  ): boolean {
    if (this.isActive) return false;
    if (overrides?.reducedMotion !== undefined) this.reducedMotion = overrides.reducedMotion;
    if (overrides?.aspect !== undefined) this.aspect = overrides.aspect;
    if (overrides?.direction !== undefined) this.direction = overrides.direction;
    this.streamScale = streamScaleFor(this.aspect, this.reducedMotion);
    this.streamScaleY = streamScaleYFor(this.aspect, this.reducedMotion, this.viewportHeightPx, this.viewportWidthPx);
    if (boundary?.convergeMs || boundary?.flowMs || boundary?.disperseMs) {
      this.profile = qualityProfile(this.profile.quality, {
        convergeMs: boundary.convergeMs,
        flowMs: boundary.flowMs,
        disperseMs: boundary.disperseMs,
      });
    }

    const measured = boundary as MeasuredBoundary | null;
    this.boundaryId = boundary?.id ?? null;
    this.sourceChapterId = boundary?.from ?? null;
    this.targetChapterId = boundary ? targetChapterIdFor(boundary, this.direction) : null;

    const maxScroll = overrides?.maxScroll ?? Number.POSITIVE_INFINITY;
    const startY = overrides?.startY ?? 0;
    const destY =
      overrides?.destY ??
      (measured && typeof measured.entry === "number" ? destinationFor(measured, this.direction, maxScroll) : startY);
    this.setScrollRange(startY, destY);

    this.setPhase(this.reducedMotion ? "disperse" : "converge");
    return true;
  }

  /** (Re)set scroll range; keeps `p` continuous if called mid-transition. */
  setScrollRange(startY: number, destY: number): void {
    this.startY = Number.isFinite(startY) ? startY : 0;
    this.destY = Number.isFinite(destY) ? destY : this.startY;
    const d = Math.abs(this.destY - this.startY);
    this.distance = d > 1e-6 ? d : 0;
    this.progress = this.progressAt(this.scrollY);
  }

  /** Recompute destination after resize/layout; keep captured start (no jump). */
  updateDestination(destY: number): void {
    if (!Number.isFinite(destY)) return;
    this.destY = destY;
    const d = Math.abs(this.destY - this.startY);
    this.distance = d > 1e-6 ? d : 0;
  }

  /**
   * Advance from ACTUAL viewport `scrollY`, mutating `state` in place (no
   * allocation). `nowMs` is `performance.now()`. Returns normalized `p`.
   * Does NOT complete on time; completion is checked by the caller against the
   * actual destination + target chapter + particle dispersion.
   */
  updateFromScroll(scrollY: number, state: CinematicTransitionState, nowMs: number): number {
    if (!this.isActive) {
      clearState(state, this.direction);
      return 0;
    }
    // Once the final state is published it must survive untouched until the
    // scene has rendered it; scroll readback no longer rewrites the phase.
    if (this.awaitingAck) return this.progress;
    const y = Number.isFinite(scrollY) ? scrollY : this.scrollY;
    this.scrollY = y;
    const p = this.progressAt(y);
    this.progress = p;

    const reduced = this.reducedMotion;
    // phase + within-phase progress derived from `p`; no per-frame allocation
    let phase: TransitionPhase;
    let phaseProgress: number;
    const convergeEnd = this.convergeEnd;
    const flowEnd = this.flowEnd;
    if (p >= TRANSITION_COMPLETE - PROGRESS_EPS) {
      phase = "disperse";
      phaseProgress = 1;
    } else if (p < convergeEnd) {
      phase = "converge";
      phaseProgress = convergeEnd > 0 ? clamp01(p / convergeEnd) : 1;
    } else if (p < flowEnd) {
      phase = "flow";
      phaseProgress = flowEnd > convergeEnd ? clamp01((p - convergeEnd) / (flowEnd - convergeEnd)) : 1;
    } else {
      phase = "disperse";
      const span = TRANSITION_COMPLETE - flowEnd;
      phaseProgress = span > 0 ? clamp01((p - flowEnd) / span) : 1;
    }
    if (phase !== this.phase) this.setPhase(phase);

    // stream blend + directional flow — pure functions of `p`
    const streamBlend = reduced ? 0 : streamFromProgress(p, this.convergeEnd, this.flowEnd);
    const flow = reduced ? 0 : this.direction * p * FLOW_CYCLES;

    state.active = true;
    state.phase = this.phase;
    state.phaseProgress = phaseProgress;
    state.progress = p;
    state.convergence = streamBlend;
    state.flow = flow;
    state.direction = this.direction;
    state.reducedMotion = reduced;
    state.quality = this.profile.quality;
    state.particleFraction = this.profile.particleFraction;
    state.secondaryEffects = this.profile.secondaryEffects;
    state.shaderQuality = this.profile.shaderQuality;
    state.driftScale = this.profile.driftScale;
    state.streamScale = this.streamScale;
    state.streamScaleY = this.streamScaleY;
    state.aspect = this.aspect;
    state.boundaryId = this.boundaryId;
    state.updatedAt = nowMs;
    return p;
  }

  /** Suggested total scroll-pacing duration (ms); particles still key on `p`. */
  totalDurationMs(): number {
    if (this.reducedMotion) return this.profile.reducedMs;
    return this.profile.convergeMs + this.profile.flowMs + this.profile.disperseMs;
  }

  private setPhase(phase: TransitionPhase): void {
    if (this.phase === phase) return;
    this.phase = phase;
    this.onPhaseChange?.(phase);
  }

  /**
   * Publish the final dispersion state and require a render acknowledgement.
   * The shared state deliberately stays `active` with `progress = 1` so the
   * scene consumes (and renders) it before the lifecycle may reset anything.
   */
  requestFinalRender(state: CinematicTransitionState, token: number): void {
    if (!this.isActive || this.awaitingAck) return;
    this.awaitingAck = true;
    this.phase = "awaiting-ack";
    this.progress = TRANSITION_COMPLETE;
    state.active = true;
    state.phase = "awaiting-ack";
    state.progress = TRANSITION_COMPLETE;
    state.phaseProgress = 1;
    state.convergence = 0;
    state.finalRenderToken = token;
  }

  /** Whether the scene has consumed + rendered the published final state. */
  isFinalRenderAcked(state: CinematicTransitionState): boolean {
    return this.awaitingAck && state.finalRenderToken !== 0 && state.renderedToken === state.finalRenderToken;
  }

  /**
   * Complete the transition. Only succeeds once the final frame has been
   * acknowledged; the caller must use the explicit `finish()` fallback if the
   * renderer can never acknowledge. Clears the shared state + notifies.
   */
  complete(state: CinematicTransitionState): boolean {
    if (!this.isActive) return false;
    if (this.awaitingAck && !this.isFinalRenderAcked(state)) return false;
    const direction = this.direction;
    this.awaitingAck = false;
    this.phase = "idle";
    this.progress = 0;
    this.distance = 0;
    this.targetChapterId = null;
    clearState(state, direction);
    this.onComplete?.();
    return true;
  }

  /**
   * Force completion. Always safe + idempotent. This is the SAFE FALLBACK only
   * (watchdog, hidden tab, missing renderer, runtime failure): it does not wait
   * for a render acknowledgement and must not be used on the normal path.
   * Caller must already be at (or have corrected to) the destination.
   */
  finish(state: CinematicTransitionState): void {
    if (!this.isActive) return;
    const direction = this.direction;
    this.awaitingAck = false;
    this.phase = "idle";
    this.progress = 0;
    this.distance = 0;
    this.targetChapterId = null;
    clearState(state, direction);
    this.onComplete?.();
  }

  /** Update viewport aspect mid-transition (resize/orientation); no pop. */
  setAspect(aspect: number, viewportHeightPx?: number, viewportWidthPx?: number): void {
    if (!Number.isFinite(aspect) || aspect <= 0) return;
    this.aspect = aspect;
    if (viewportHeightPx !== undefined && Number.isFinite(viewportHeightPx)) this.viewportHeightPx = viewportHeightPx;
    if (viewportWidthPx !== undefined && Number.isFinite(viewportWidthPx)) this.viewportWidthPx = viewportWidthPx;
    this.streamScale = streamScaleFor(aspect, this.reducedMotion);
    this.streamScaleY = streamScaleYFor(aspect, this.reducedMotion, this.viewportHeightPx, this.viewportWidthPx);
  }

  /** Cancel without invoking `onComplete` (unmount / disable / safe fallback). */
  cancel(state: CinematicTransitionState): void {
    const direction = this.direction;
    this.awaitingAck = false;
    this.phase = "idle";
    this.progress = 0;
    this.distance = 0;
    this.targetChapterId = null;
    clearState(state, direction);
  }

  /** Recompute target chapter after boundary re-measure. */
  refreshTargetChapter(boundary: MeasuredBoundary): void {
    this.targetChapterId = targetChapterIdFor(boundary, this.direction);
  }
}

/** Flow cycles through the channel across a full transition (scroll-keyed). */
export const FLOW_CYCLES = 1;

/** Stream blend ∈ [0,1]: ramp 0→convergeEnd, hold, ramp down flowEnd→1. */
function streamFromProgress(p: number, convergeEnd: number, flowEnd: number): number {
  const inn = smoothstep(0, convergeEnd, p);
  const out = smoothstep(flowEnd, TRANSITION_COMPLETE, p);
  return clamp01(inn * (1 - out));
}

function clearState(state: CinematicTransitionState, direction: TransitionDirection): void {
  state.active = false;
  state.phase = "idle";
  state.progress = 0;
  state.phaseProgress = 0;
  state.convergence = 0;
  state.flow = 0;
  state.direction = direction;
  state.particleFraction = 1;
  state.secondaryEffects = true;
  state.shaderQuality = 1;
  state.driftScale = 1;
  state.streamScale = 1;
  state.streamScaleY = 1;
  state.boundaryId = null;
  state.finalRenderToken = 0;
  state.renderedToken = 0;
  state.renderedProgress = 0;
}

/** Re-export for callers computing aspect. */
export { viewportAspect };
