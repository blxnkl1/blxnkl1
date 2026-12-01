import type { TransitionQuality, TransitionQualityProfile } from "./types";

/**
 * Adaptive quality for cinematic transitions.
 *
 * No duplicated particle systems: one `Galaxy`, one set of buffers; quality
 * only adjusts parameters (particle fraction, flow speed, secondary effects,
 * shader simplification, timing). Quality is resolved once at transition start
 * and never changes mid-transition (no visible sudden pops). Runtime frame
 * rate is a *signal* used to pick the starting level, and to choose a lower
 * level for the *next* transition — never to pop during an active one.
 */

export const TRANSITION_QUALITY_ORDER: readonly TransitionQuality[] = ["high", "medium", "low"];

export const TRANSITION_QUALITY_PROFILES: Record<TransitionQuality, TransitionQualityProfile> = {
  high: {
    quality: "high",
    particleFraction: 1,
    flowSpeed: 0.55,
    driftScale: 1,
    secondaryEffects: true,
    shaderQuality: 1,
    convergeMs: 950,
    flowMs: 780,
    disperseMs: 950,
    reducedMs: 220,
  },
  medium: {
    quality: "medium",
    particleFraction: 0.72,
    flowSpeed: 0.5,
    driftScale: 0.65,
    secondaryEffects: false,
    shaderQuality: 0.6,
    convergeMs: 850,
    flowMs: 680,
    disperseMs: 850,
    reducedMs: 200,
  },
  low: {
    quality: "low",
    particleFraction: 0.45,
    flowSpeed: 0.45,
    driftScale: 0.4,
    secondaryEffects: false,
    shaderQuality: 0.3,
    convergeMs: 700,
    flowMs: 520,
    disperseMs: 700,
    reducedMs: 180,
  },
};

export interface TransitionCapabilityInput {
  viewportWidth: number;
  viewportHeight: number;
  /** navigator.deviceMemory if present. */
  deviceMemory?: number;
  /** navigator.hardwareConcurrency if present. */
  hardwareConcurrency?: number;
  /** matchMedia('(pointer: coarse)'). */
  coarsePointer?: boolean;
  /** Existing scene particle count (honours current density adaptation). */
  particleCount?: number;
  /** Smoothed scene FPS; 0/undefined = unknown. */
  measuredFps?: number;
  /** Max quality ceiling for this boundary. */
  maxQuality?: TransitionQuality;
  reducedMotion?: boolean;
}

function clampIndex(i: number): number {
  return Math.max(0, Math.min(TRANSITION_QUALITY_ORDER.length - 1, i));
}

function indexOf(q: TransitionQuality): number {
  return TRANSITION_QUALITY_ORDER.indexOf(q);
}

/** Cap quality at `ceiling`. */
export function capQuality(quality: TransitionQuality, ceiling?: TransitionQuality): TransitionQuality {
  if (!ceiling) return quality;
  return TRANSITION_QUALITY_ORDER[clampIndex(Math.max(indexOf(quality), indexOf(ceiling)))];
}

/** One step cheaper. */
export function downgrade(quality: TransitionQuality): TransitionQuality {
  return TRANSITION_QUALITY_ORDER[clampIndex(indexOf(quality) + 1)];
}

/**
 * Pick a starting quality from device + runtime signals. Not user-agent
 * detection: capability hints + measured frame rate + viewport. Weak signals
 * bias down; unknown hints default generously but runtime FPS still corrects.
 */
export function resolveTransitionQuality(input: TransitionCapabilityInput): TransitionQuality {
  const memory = input.deviceMemory ?? 8;
  const cores = input.hardwareConcurrency ?? 8;
  const coarse = Boolean(input.coarsePointer);
  const minViewport = Math.min(input.viewportWidth, input.viewportHeight);
  const fps = input.measuredFps ?? 0;

  // Start from a generous baseline.
  let quality: TransitionQuality = "high";

  // Hardware constraints.
  if (memory <= 2 || cores <= 2) quality = "low";
  else if (memory <= 4 || cores <= 4) quality = downgrade(quality);

  // Small / touch viewports: lighter, still recognisable.
  if (coarse) quality = downgrade(quality);
  if (minViewport < 380) quality = downgrade(quality);

  // Very small resting particle count → already constrained scene.
  if (input.particleCount !== undefined && input.particleCount < 12000) quality = downgrade(quality);

  // Runtime performance: sustained low FPS biases down (never up mid-flight).
  if (fps > 0 && fps < 30) quality = downgrade(quality);
  if (fps > 0 && fps < 22) quality = "low";

  // Reduced motion: lightest path, still functional.
  if (input.reducedMotion) quality = "low";

  return capQuality(quality, input.maxQuality);
}

export function qualityProfile(quality: TransitionQuality, overrides?: Partial<Pick<TransitionQualityProfile, "convergeMs" | "flowMs" | "disperseMs">>): TransitionQualityProfile {
  const base = TRANSITION_QUALITY_PROFILES[quality];
  return {
    ...base,
    convergeMs: overrides?.convergeMs ?? base.convergeMs,
    flowMs: overrides?.flowMs ?? base.flowMs,
    disperseMs: overrides?.disperseMs ?? base.disperseMs,
  };
}

/**
 * Runtime FPS sampler. Feed it frame delta ms; read smoothed `fps`.
 * Lightweight, no per-frame allocation. Used as an adaptive signal only.
 */
export class FrameRateSampler {
  private smoothed = 60;
  private readonly alpha: number;

  constructor(alpha = 0.1) {
    this.alpha = alpha;
  }

  sample(deltaMs: number): void {
    // Ignore paused-tab / absurd gaps so they don't poison the estimate.
    if (deltaMs <= 0 || deltaMs > 1000) return;
    const instant = 1000 / deltaMs;
    this.smoothed += (instant - this.smoothed) * this.alpha;
  }

  get fps(): number {
    return this.smoothed;
  }
}
