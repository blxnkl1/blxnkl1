/**
 * Site-wide adaptive render quality.
 *
 * One reusable profile drives every WebGL surface on the site (the narrative
 * Hero scene and the ambient particle fields on interior pages) so the same
 * device gets a consistent budget instead of each canvas inventing its own
 * numbers.
 *
 * Two independent layers:
 *   1. `resolveRenderQuality` picks a starting profile from capability hints
 *      (cores, memory, pointer type, DPR, viewport) and user preferences. It is
 *      never user-agent sniffing and never a naive width-only check.
 *   2. `AdaptiveDensity` corrects that guess from *measured* frame time. A
 *      device that keeps up keeps its full density; one that struggles sheds
 *      particles gradually, with hysteresis, and earns them back when it
 *      recovers. Changes happen at most every few hundred milliseconds and are
 *      paused during cinematic transitions so nothing pops mid-animation.
 */

export type RenderQuality = "high" | "balanced" | "performance" | "minimal";

export const RENDER_QUALITY_ORDER: readonly RenderQuality[] = [
  "high",
  "balanced",
  "performance",
  "minimal",
];

export interface RenderQualitySignals {
  /** Touch-first device (matchMedia pointer: coarse). */
  coarsePointer: boolean;
  /** navigator.deviceMemory when the browser exposes it. */
  deviceMemory?: number;
  /** navigator.hardwareConcurrency when available. */
  hardwareConcurrency?: number;
  devicePixelRatio: number;
  viewportWidth: number;
  viewportHeight: number;
  reducedMotion: boolean;
  webgl: boolean;
}

let webglSupport: boolean | null = null;

/**
 * One-time WebGL probe, shared by every consumer.
 *
 * The probe context is released immediately. iOS Safari caps the number of
 * live WebGL contexts per page; leaking one probe context per probe (and one
 * per consumer) silently drops the OLDEST context — which is the live scene
 * canvas, leaving a frozen or blank backdrop with apparently "missing"
 * animation. One cached probe + explicit release keeps the scene's context.
 */
export function detectWebglSupport(): boolean {
  if (webglSupport !== null) return webglSupport;
  if (typeof document === "undefined") return true;
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2") ?? probe.getContext("webgl");
    webglSupport = Boolean(context);
    if (context) {
      try {
        context.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        /* best effort: the probe canvas is discarded anyway */
      }
    }
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/** Read capability signals once (client-only; returns safe defaults on server). */
export function readRenderQualitySignals(): RenderQualitySignals {
  if (typeof window === "undefined") {
    return {
      coarsePointer: false,
      devicePixelRatio: 1,
      viewportWidth: 1280,
      viewportHeight: 800,
      reducedMotion: false,
      webgl: true,
    };
  }
  const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number };
  return {
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
    deviceMemory: navigatorWithMemory.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    devicePixelRatio: window.devicePixelRatio || 1,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    webgl: detectWebglSupport(),
  };
}

/**
 * Pick a starting quality profile. Weak signals bias down; unknown hints start
 * generously and the runtime still corrects from measured frame time.
 */
export function resolveRenderQuality(signals: RenderQualitySignals): RenderQuality {
  // No WebGL: only the CSS fallback will draw, so the GPU budget is moot.
  if (!signals.webgl) return "minimal";
  // Reduced motion renders static / demand-mode frames, but a smaller field is
  // still cheaper to build and rasterise. Keep enough to preserve the identity.
  if (signals.reducedMotion) return "performance";

  const memory = signals.deviceMemory ?? 8;
  const cores = signals.hardwareConcurrency ?? 8;
  const minViewport = Math.min(signals.viewportWidth, signals.viewportHeight);

  if (memory <= 2 || cores <= 2) return "minimal";

  if (signals.coarsePointer) {
    // Phones and tablets: leave headroom for compositing the page on top of the
    // live canvas. `balanced` keeps the full visual language at a controlled
    // fill-rate; only genuinely constrained touch hardware drops further.
    if (memory <= 4 || cores <= 4 || minViewport < 360) return "performance";
    return "balanced";
  }

  // Small / high-density desktop surfaces (browser zoom, ultrawide scaling).
  if (memory <= 4 || cores <= 4 || minViewport < 480) return "performance";
  if (signals.devicePixelRatio > 2.5) return "balanced";
  return "high";
}

export interface RenderBudget {
  /** Resting background star field particle count. */
  galaxyCount: number;
  /** Ambient interior-page particle field count at desktop width. */
  fieldCount: number;
  /** Maximum device pixel ratio the WebGL renderer may use. */
  dprCap: number;
  /** Whether MSAA is affordable (only the strongest desktop profile). */
  antialias: boolean;
}

/**
 * Per-profile budgets. `high` is the approved desktop experience and is left
 * exactly as it shipped; cheaper profiles trade particle count and render
 * resolution while `Galaxy` compensates point size so the sky still reads full.
 */
export const RENDER_BUDGETS: Record<RenderQuality, RenderBudget> = {
  high: { galaxyCount: 24_000, fieldCount: 32_000, dprCap: 1.75, antialias: true },
  balanced: { galaxyCount: 24_000, fieldCount: 14_000, dprCap: 1.35, antialias: false },
  performance: { galaxyCount: 16_000, fieldCount: 9_000, dprCap: 1.15, antialias: false },
  minimal: { galaxyCount: 10_000, fieldCount: 5_000, dprCap: 1, antialias: false },
};

/**
 * Resting star-field density for this device.
 *
 * Desktop uses the profile budget directly (the approved 24k at `high`). A
 * touch screen renders the field full-bleed behind the copy rather than as a
 * framed desktop accent, so it carries more points per physical pixel — but
 * capped well below the inverted 60k–100k budget the scene previously handed
 * phones. `AdaptiveDensity` then sheds from this ceiling if the device struggles.
 */
export const TOUCH_GALAXY_MAX = 60_000;
const TOUCH_GALAXY_MULTIPLIER = 2.5;

export function resolveGalaxyDensity(
  signals: RenderQualitySignals,
  quality: RenderQuality,
): number {
  const base = RENDER_BUDGETS[quality].galaxyCount;
  if (!signals.coarsePointer) return base;
  return Math.min(TOUCH_GALAXY_MAX, Math.round(base * TOUCH_GALAXY_MULTIPLIER));
}

/**
 * Point-size compensation for a reduced particle density: fewer points get
 * slightly larger, brighter cores so the formation keeps its perceived mass
 * instead of turning into sparse dust.
 */
export function galaxySizeCompensation(count: number): number {
  if (!(count > 0)) return 1;
  return Math.max(1, Math.min(1.6, Math.sqrt(RENDER_BUDGETS.high.galaxyCount / count)));
}

/**
 * Frame-time driven density controller.
 *
 * `fraction` starts at 1 (full density). Sustained slow frames step it down;
 * sustained headroom steps it back up. Hysteresis + a hold-off prevent
 * oscillation, and the caller must stop feeding samples while an animation
 * owns the frame (no mid-transition density pops).
 */
export class AdaptiveDensity {
  /** Current draw fraction, 1 (full) → 0.35 (floor). */
  fraction = 1;

  private smoothedFps = 60;
  private startedAt = 0;
  private lastChangeAt = 0;
  private holdoffMs: number;
  private readonly minFraction: number;
  private readonly alpha: number;

  constructor(options: { minFraction?: number; holdoffMs?: number; alpha?: number } = {}) {
    this.minFraction = options.minFraction ?? 0.35;
    this.holdoffMs = options.holdoffMs ?? 900;
    this.alpha = options.alpha ?? 0.08;
  }

  /**
   * Feed one rendered frame. Returns the new fraction when a change is
   * warranted, otherwise null. Ignores paused-tab/resume gaps.
   */
  sample(deltaMs: number, now: number): number | null {
    if (deltaMs <= 0 || deltaMs > 120) return null;
    if (this.startedAt === 0) {
      this.startedAt = now;
      return null;
    }
    // Ignore the warm-up window (shader compile, first paints, loader).
    if (now - this.startedAt < 2200) return null;

    const instantFps = 1000 / deltaMs;
    this.smoothedFps += (instantFps - this.smoothedFps) * this.alpha;

    if (now - this.lastChangeAt < this.holdoffMs) return null;

    const current = this.fraction;
    let next = current;

    if (this.smoothedFps < 46) {
      // ~1.5 s of sub-46 fps: shed a slice of the field.
      next = Math.max(this.minFraction, current - 0.15);
    } else if (this.smoothedFps > 57) {
      // Two-ish seconds of comfortable headroom: earn density back slowly.
      next = Math.min(1, current + 0.08);
    }

    if (Math.abs(next - current) < 0.001) return null;

    this.fraction = next;
    this.lastChangeAt = now;
    // Longer hold-off when recovering so quality does not flap.
    this.holdoffMs = next > current ? 2200 : 900;
    return next;
  }
}
