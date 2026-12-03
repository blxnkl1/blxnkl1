/**
 * Configuration for the hero organism: adaptive quality tiers, theme palettes,
 * hero framing and trail constants.
 *
 * The organism replaces the hero sphere and keeps its footprint, so the
 * approved copy layout (and the Persian headline clearance) stays untouched.
 */

export type OrganismTier = "ultra" | "high" | "medium" | "low" | "minimum";

/** Ordered best → cheapest. Particle-density targets mirror the reference. */
export const ORGANISM_TIERS: Record<OrganismTier, { count: number; dpr: number }> = {
  ultra: { count: 220_000, dpr: 1.75 },
  high: { count: 150_000, dpr: 1.5 },
  medium: { count: 90_000, dpr: 1.25 },
  low: { count: 45_000, dpr: 1.1 },
  minimum: { count: 20_000, dpr: 1 },
};

export const TIER_ORDER: readonly OrganismTier[] = ["ultra", "high", "medium", "low", "minimum"];

export interface OrganismCapability {
  /** First tier to render; measurements move it from here. */
  start: OrganismTier;
  /** Best tier this device should be promoted to. */
  max: OrganismTier;
  /** Never go below this, so the identity survives on weak hardware. */
  min: OrganismTier;
  /** Capability reasons, surfaced in dev logging only. */
  reason: string;
}

/**
 * Coarse capability probe. It only picks the starting point and the promotion
 * ceiling — the runtime controller below still measures real frame time, so a
 * mis-labelled device converges to the right tier on its own.
 */
export function detectOrganismCapability(): OrganismCapability {
  if (typeof window === "undefined") {
    return { start: "medium", max: "high", min: "minimum", reason: "server" };
  }

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  const dpr = window.devicePixelRatio || 1;
  const viewport = Math.min(window.innerWidth, window.innerHeight);

  if (memory <= 4 || cores <= 4) {
    return { start: "medium", max: "medium", min: "minimum", reason: "constrained hardware" };
  }
  if (coarse) {
    // Touch GPUs have far less fill-rate headroom: start at medium (90k) so the
    // first drawn frame (and the loader hand-off) stays fast. The measured
    // controller may still step down (low/minimum) when frames are slow, but a
    // phone is never promoted past the density it started at — the earlier
    // ceiling of high (150k) let a mid-range Android phone promote itself into
    // the heaviest desktop particle budget while the page composited on top.
    return { start: "medium", max: "medium", min: "minimum", reason: "coarse pointer" };
  }
  if (dpr > 2.25 || viewport < 480) {
    return { start: "high", max: "high", min: "minimum", reason: "high density viewport" };
  }
  return { start: "high", max: "ultra", min: "minimum", reason: "desktop" };
}

/** Floor / ceiling of the measured window, in milliseconds per frame. */
const SLOW_FRAME_MS = 21; // below ~47 FPS: step down
const FAST_FRAME_MS = 15.5; // above ~64 FPS: step up
const WINDOW_FRAMES = 45; // ~0.75 s at 60 FPS
const WARMUP_FRAMES = 90; // ignore shader-compile and loader frames
const DOWN_WINDOWS = 2; // two slow windows (~1.5 s) before dropping
const UP_WINDOWS = 4; // four fast windows (~3 s) before promoting
const DOWN_COOLDOWN_MS = 900;
const UP_COOLDOWN_MS = 3500;

/**
 * Frame-time controller with hysteresis: it only reacts to sustained averages,
 * never to a single spike, and it pauses whenever the organism is not drawing.
 */
export class OrganismQualityController {
  private tier: OrganismTier;
  private readonly max: OrganismTier;
  private readonly min: OrganismTier;
  private warmup = WARMUP_FRAMES;
  private samples = 0;
  private total = 0;
  private slowWindows = 0;
  private fastWindows = 0;
  private lastSwitch = 0;
  private started = 0;

  constructor(capability: OrganismCapability) {
    this.tier = capability.start;
    this.max = capability.max;
    this.min = capability.min;
  }

  get current(): OrganismTier {
    return this.tier;
  }

  /**
   * Discard measurements after the organism leaves the viewport. Resume frames
   * (scroll jumps, canvas wake-up, URL-bar resize) are not performance signals;
   * without this the controller could step the tier down for a frame budget it
   * never actually had to sustain.
   */
  reset(now = 0): void {
    this.started = now;
    this.samples = 0;
    this.total = 0;
    this.slowWindows = 0;
    this.fastWindows = 0;
    this.warmup = Math.max(this.warmup, Math.round(WARMUP_FRAMES / 2));
  }

  /**
   * Feed one rendered frame. Returns the next tier when a switch is warranted,
   * otherwise null. `now` is `performance.now()` in milliseconds.
   */
  sample(deltaMs: number, now: number): OrganismTier | null {
    if (this.started === 0) this.started = now;
    // Resumes, tab switches and paused frames are not performance signals.
    if (deltaMs <= 0 || deltaMs > 120) return null;
    if (now - this.started < 2500) return null;
    if (this.warmup > 0) {
      this.warmup -= 1;
      return null;
    }

    this.samples += 1;
    this.total += deltaMs;
    if (this.samples < WINDOW_FRAMES) return null;

    const average = this.total / this.samples;
    this.samples = 0;
    this.total = 0;

    let next: OrganismTier | null = null;

    if (average > SLOW_FRAME_MS) {
      this.slowWindows += 1;
      this.fastWindows = 0;
      if (this.slowWindows >= DOWN_WINDOWS && now - this.lastSwitch > DOWN_COOLDOWN_MS) {
        next = this.step(1);
      }
    } else if (average < FAST_FRAME_MS) {
      this.fastWindows += 1;
      this.slowWindows = 0;
      if (this.fastWindows >= UP_WINDOWS && now - this.lastSwitch > UP_COOLDOWN_MS) {
        next = this.step(-1);
      }
    } else {
      this.slowWindows = 0;
      this.fastWindows = 0;
    }

    if (next) {
      this.tier = next;
      this.lastSwitch = now;
      this.slowWindows = 0;
      this.fastWindows = 0;
      this.warmup = Math.round(WARMUP_FRAMES / 2);
      return next;
    }

    return null;
  }

  /** direction 1 = cheaper, -1 = better. */
  private step(direction: 1 | -1): OrganismTier | null {
    const index = TIER_ORDER.indexOf(this.tier);
    const ceiling = TIER_ORDER.indexOf(this.max);
    const floor = TIER_ORDER.indexOf(this.min);
    const target = index + direction;
    if (target < ceiling || target > floor) return null;
    return TIER_ORDER[target];
  }
}

export interface OrganismLayout {
  /** Local unit → NDC scale on each axis (keeps the body circular). */
  sx: number;
  sy: number;
  /** NDC centre. Matches the sphere's hero slot (opposite the copy in RTL). */
  ox: number;
  oy: number;
  /** Point size in device pixels. */
  px: number;
  /** 0..1 — used to ignore pointer input once the hero has scrolled away. */
  visibility: number;
}

/**
 * The sphere occupied ~0.78 × min(viewport) and sat 40% of the width off-centre
 * on desktop (mirrored for RTL). Portraits stacked it above the copy; the
 * organism keeps that slot so the approved hero typography never has to move.
 */
export function computeOrganismLayout(
  width: number,
  height: number,
  dpr: number,
  rtl: boolean,
  visibility: number,
): OrganismLayout {
  // A transient 0/NaN canvas measurement (URL-bar resize, tab wake-up) must
  // never reach a uniform: it would collapse or smear the body for a frame.
  const safeWidth = Math.max(1, Number.isFinite(width) ? width : 1);
  const safeHeight = Math.max(1, Number.isFinite(height) ? height : 1);
  const safeDpr = Math.max(1, Number.isFinite(dpr) ? dpr : 1);
  const portrait = safeWidth / safeHeight < 0.95;
  const min = Math.min(safeWidth, safeHeight);
  const scale = portrait ? 0.78 : 0.74;
  const pixelRatio = Math.min(safeDpr, 2.5);

  return {
    sx: (scale * min) / safeWidth,
    sy: (scale * min) / safeHeight,
    ox: portrait ? 0 : 0.4 * (rtl ? -1 : 1),
    oy: portrait ? 0.34 : 0,
    px: Math.max(1.6, ((min * pixelRatio) / 700) * 2.9),
    visibility,
  };
}

export interface OrganismPalette {
  shadow: [number, number, number];
  mid: [number, number, number];
  hi: [number, number, number];
  /** 0 = additive neon on black, 1 = opaque emerald on paper. */
  light: number;
  alpha: number;
  /** How dark back-facing points get; light theme needs less punch. */
  backMin: number;
  /** Extra cellular glow; additive-only in the dark theme. */
  glow: number;
  pointSize: number;
}

/**
 * Same hue family as the site tokens: deep forest shadow, emerald body, mint
 * highlights. The dark palette is the reference's; the light palette is a
 * deeper version so the organism stays legible on the near-white surface.
 */
export const ORGANISM_PALETTES: Record<"dark" | "light", OrganismPalette> = {
  dark: {
    shadow: [0.0, 0.22, 0.13],
    mid: [0.05, 0.7, 0.28],
    hi: [0.42, 1.0, 0.58],
    light: 0,
    alpha: 1,
    backMin: 0.45,
    glow: 1,
    pointSize: 1,
  },
  light: {
    shadow: [0.008, 0.075, 0.045],
    mid: [0.02, 0.3, 0.17],
    hi: [0.09, 0.52, 0.29],
    light: 1,
    // Normal blending on paper: >1 saturates overlapping points so the body
    // reads as a dense emerald mass instead of pale confetti.
    alpha: 1.65,
    backMin: 0.5,
    glow: 0.16,
    pointSize: 1.5,
  },
};

/** Touch radius in local units; the body's lip sits around 0.9. */
export const TRAIL_CAPACITY = 24;
export const TRAIL_LIFE = 1.25;
export const TRAIL_STEP = 0.026;
export const TRAIL_MAX_STEP_POINTS = 12;
