"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { MutableRefObject } from "react";
import type { CinematicBoundary, CinematicTransitionState, SectionTransitionState, TransitionDirection } from "./types";
import { createCinematicTransitionState } from "./types";
import { CinematicTransitionController } from "./transitionController";
import { resolveTransitionQuality, qualityProfile } from "./quality";
import { viewportAspect } from "./flowStream";
import { isCinematicBoundary } from "./transitions";
import { clamp } from "../math";
import { isMobileViewport } from "../scroll";
import {
  TOUCH_INTENT_DISTANCE,
  isDownwardKey,
  isDownwardSwipe,
  isDownwardWheel,
  isEditableTarget,
  isInteractiveTarget,
  isScrollableTouchTarget,
  isUpwardKey,
  isUpwardSwipe,
  isUpwardWheel,
} from "./gesture";
import {
  ARRIVE_EPS,
  PROGRESS_EPS,
  destinationFor,
  isDestinationReachable,
  measureBoundary,
  resolveGate,
  type BoundaryGate,
  type MeasuredBoundary,
} from "./boundary";

/**
 * Internal lifecycle snapshot. `boundaryId`/`canGoDown`/`canGoUp` are only
 * meaningful in `READY`/`TRANSITIONING`; `COMPLETED` is transient — readiness
 * is recomputed from fresh measured geometry immediately afterwards.
 */
interface MobileTransitionLifecycle {
  state: SectionTransitionState;
  boundaryId: string | null;
  canGoDown: boolean;
  canGoUp: boolean;
}

const NORMAL_LIFECYCLE: MobileTransitionLifecycle = { state: "NORMAL", boundaryId: null, canGoDown: false, canGoUp: false };

/** Beyond controller watchdog (wall clock). */
const WATCHDOG_MARGIN_MS = 3000;
/**
 * How long the lifecycle waits for the scene to acknowledge the published
 * final frame before falling back. This is a safety net only — it is never
 * treated as proof that a frame was rendered.
 */
const RENDER_ACK_TIMEOUT_MS = 1500;
const SCROLL_KEYS = new Set([
  "ArrowDown",
  "PageDown",
  "ArrowUp",
  "PageUp",
  " ",
  "Spacebar",
  "Space",
  "Home",
  "End",
  "Escape",
]);

export interface UseCinematicSectionTransitionsOptions {
  boundaries: readonly CinematicBoundary[];
  /** Combined app + system reduced-motion. */
  reducedMotion: boolean;
  /** Don't trigger (e.g. menu open / not ready). */
  disabled?: boolean;
  /** Existing scene particle count (adaptive signal). */
  particleCount?: number;
  /** Called when transitioning state changes. */
  onTransitioningChange?: (transitioning: boolean) => void;
}

export interface CinematicSectionTransitionsApi {
  transitionRef: MutableRefObject<CinematicTransitionState>;
  activeBoundaryId: string | null;
  transitioning: boolean;
  /** Explicit direction of the active transition. */
  activeDirection: TransitionDirection | null;
  /**
   * Section-transition lifecycle. On mobile this reflects the boundary-triggered
   * state machine (NORMAL → READY → TRANSITIONING → COMPLETED → NORMAL/READY);
   * desktop stays NORMAL (existing behavior unchanged).
   */
  transitionState: SectionTransitionState;
  trigger: (id: string, direction?: TransitionDirection) => void;
  measure: () => void;
}

/** Single controlled-scroll plan. `scrollY` actual viewport is authoritative. */
interface ScrollPlan {
  /** scrollY at trigger (captured start). */
  fromY: number;
  /** exact calculated destination. */
  destY: number;
  /** performance.now() at start. */
  startedAtMs: number;
  /** scroll-pacing duration (ms); particles key on actual scroll `p`, not this. */
  durationMs: number;
  /** last commanded scroll (debug; actual scrollY wins). */
  commandedY: number;
}

function resetTransitionState(state: CinematicTransitionState): void {
  state.active = false;
  state.phase = "idle";
  state.progress = 0;
  state.phaseProgress = 0;
  state.convergence = 0;
  state.flow = 0;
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

function scrollMax(): number {
  if (typeof document === "undefined") return 0;
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function clampScroll(v: number, max: number): number {
  return Math.max(0, Math.min(max, v));
}

/** smoothstep on [0,1], matching GLSL. */
function smoothstep01(t: number): number {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

function readScrollY(): number {
  if (typeof window === "undefined") return 0;
  const y = window.scrollY;
  return Number.isFinite(y) ? y : 0;
}

/** A section's document-space top, captured during a measurement pass. */
interface SectionTop {
  id: string;
  top: number;
}

/**
 * Active section from cached tops using the SAME midpoint rule as
 * `NarrativeExperience`. Reading it from the measurement cache — instead of
 * `querySelectorAll` + a rect per section on every frame — keeps finalization
 * free of forced layout during the last stretch of every transition.
 */
function chapterFromTops(
  tops: readonly SectionTop[],
  scrollY: number,
  viewport: number,
): string | null {
  let current: string | null = null;
  const midpoint = scrollY + viewport * 0.5;
  for (const section of tops) {
    if (midpoint >= section.top) current = section.id;
  }
  return current;
}

/**
 * Reusable scroll + scene wiring for cinematic particle data-flow transitions.
 *
 * ARCHITECTURE — ONE coordinated transition controller + ONE scroll driver:
 *
 *   actual `window.scrollY`  →  normalized scroll progress `p` (0..1)
 *                              →  controller phase (converge/flow/disperse)
 *                              →  particle shader uniforms (via `transitionRef`)
 *
 *   - actual viewport scroll progress is the SINGLE authoritative source;
 *   - ONE controlled scroll mechanism moves the page (one rAF + `window.scrollTo`,
 *     `scroll-behavior:auto`, scroll anchoring off, scroll input swallowed;
 *     no concurrent `scrollTo` / `scrollIntoView` / CSS-smooth / native smooth);
 *   - normal browser scrolling is kept outside active transitions;
 *   - no independent particle-transition timer; no second animation loop;
 *   - particles can neither finish before nor stall after the viewport;
 *   - trigger + controller share `resolveGate` + `destinationFor` on the
 *     measured handoff/entry geometry;
 *   - completion is deterministic (`tryFinalize`): viewport at `destY` within
 *     tolerance AND target chapter active AND particle dispersion final AND
 *     scroll input restored AND idle; plus a reliable watchdog + safe fallback;
 *   - original scrolling configuration is restored; scroll is never left locked.
 */
/**
 * Boundary-triggered model: readiness comes from ACTUAL measured section
 * geometry (`handoff` + section size/viewport; `EDGE_EPS` inside `resolveGate`
 * absorbs sub-pixel rounding), never from an accumulated scroll distance,
 * gesture magnitude, or velocity threshold. No open-margin; no empty
 * intermediate region is required. Identical on mobile and desktop (0).
 */
function gateOpenMargin(): number {
  return 0;
}

export function useCinematicSectionTransitions(options: UseCinematicSectionTransitionsOptions): CinematicSectionTransitionsApi {
  const { boundaries, reducedMotion, disabled, particleCount, onTransitioningChange } = options;

  const transitionRef = useRef<CinematicTransitionState>(createCinematicTransitionState());
  const boundariesRef = useRef<MeasuredBoundary[]>([]);
  /** Section tops published by the latest measurement pass (no per-frame DOM reads). */
  const sectionTopsRef = useRef<SectionTop[]>([]);
  const sourcesRef = useRef<readonly CinematicBoundary[]>(boundaries);

  const activeRef = useRef(false);
  const controllerRef = useRef<CinematicTransitionController | null>(null);
  const rafRef = useRef(0);
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ackWatchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Monotonic final-frame token (survives individual transitions). */
  const finalTokenRef = useRef(0);
  const generationRef = useRef(0);
  const lockedRef = useRef(false);
  const savedScrollBehaviorRef = useRef("");
  const savedOverflowAnchorRef = useRef("");

  // single controlled scroll plan
  const scrollPlanRef = useRef<ScrollPlan | null>(null);
  const activeBoundaryRef = useRef<MeasuredBoundary | null>(null);
  const directionRef = useRef<TransitionDirection>(1);
  const resizeRafRef = useRef(0);

  // reduced motion (app prop + live system listener combined)
  const systemReduced = useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, reducedMotionServerSnapshot);
  const reduced = reducedMotion || systemReduced;
  const reducedRef = useRef(reduced);

  const disabledRef = useRef(Boolean(disabled));
  const particleCountRef = useRef<number | undefined>(particleCount);
  const onTransitioningChangeRef = useRef(onTransitioningChange);

  const [activeBoundaryId, setActiveBoundaryId] = useState<string | null>(null);
  const [activeDirection, setActiveDirection] = useState<TransitionDirection | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  // ---- explicit section-transition state machine (mobile boundary-triggered) ----
  /** Current lifecycle state; single source of truth for mobile triggering. */
  const lifecycleRef = useRef<MobileTransitionLifecycle>(NORMAL_LIFECYCLE);
  const [transitionState, setTransitionState] = useState<SectionTransitionState>("NORMAL");

  // ---- stable scroll lock (idempotent): single scroll driver, kill competitors ----
  const lockScroll = useCallback(() => {
    if (typeof document === "undefined" || lockedRef.current) return;
    const root = document.documentElement;
    savedScrollBehaviorRef.current = root.style.scrollBehavior;
    savedOverflowAnchorRef.current = root.style.overflowAnchor;
    // disable native smooth scrolling + scroll anchoring while WE drive scroll
    root.style.scrollBehavior = "auto";
    root.style.overflowAnchor = "none";
    // cancel any in-flight native (smooth) scroll at the current position
    try {
      window.scrollTo(0, readScrollY());
    } catch {
      /* ignore */
    }
    lockedRef.current = true;
  }, []);

  const unlockScroll = useCallback(() => {
    if (typeof document === "undefined" || !lockedRef.current) return;
    const root = document.documentElement;
    // restore original scrolling configuration
    root.style.scrollBehavior = savedScrollBehaviorRef.current || "";
    root.style.overflowAnchor = savedOverflowAnchorRef.current || "";
    lockedRef.current = false;
  }, []);

  const cancelFrame = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current) clearTimeout(watchdogRef.current);
    watchdogRef.current = null;
  }, []);

  const clearAckWatchdog = useCallback(() => {
    if (ackWatchdogRef.current) clearTimeout(ackWatchdogRef.current);
    ackWatchdogRef.current = null;
  }, []);

  /** Defer + wrap consumer callback so it can't break restoration / re-enter. */
  const notify = useCallback((value: boolean) => {
    const cb = onTransitioningChangeRef.current;
    if (!cb) return;
    queueMicrotask(() => {
      try {
        cb(value);
      } catch {
        /* consumer errors never affect scroll restoration */
      }
    });
  }, []);

  /**
   * Recompute measured boundaries from the live DOM. Every anchor is measured
   * fresh (section + pinned stage geometry) so a boundary is never navigated
   * with stale coordinates; a measurement that fails is simply absent from the
   * gate, which degrades to ordinary scrolling.
   */
  const measure = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const viewport = Math.max(1, window.innerHeight);
    const env = { scrollY: readScrollY(), viewportHeight: viewport, maxScroll: scrollMax() };
    const measured: MeasuredBoundary[] = [];

    for (const boundary of sourcesRef.current) {
      // Only enabled boundaries (single source of truth) are ever measured.
      if (!isCinematicBoundary(boundary.id)) continue;
      const result = measureBoundary(boundary, env);
      if (result) measured.push(result);
    }

    measured.sort((a, b) => a.handoff - b.handoff);
    boundariesRef.current = measured;

    // Publish section tops from the same measurement so completion checks never
    // need to read the DOM per frame.
    const tops = new Map<string, number>();
    for (const boundary of measured) {
      tops.set(boundary.from, boundary.fromTop);
      tops.set(boundary.to, boundary.toTop);
    }
    sectionTopsRef.current = Array.from(tops, ([id, top]) => ({ id, top })).sort((a, b) => a.top - b.top);
  }, []);

  /** Write lifecycle ref + mirror the (stable) state for consumers. */
  const setLifecycle = useCallback((next: MobileTransitionLifecycle) => {
    lifecycleRef.current = next;
    setTransitionState((current) => (current === next.state ? current : next.state));
  }, []);

  /**
   * Recompute the explicit transition state from ACTUAL scroll position +
   * measured section geometry. Mobile-only; desktop stays `NORMAL`.
   *
   *   active transition         → TRANSITIONING
   *   measured boundary reached → READY (+ which directions are travelable)
   *   otherwise                 → NORMAL
   *
   * Readiness uses the same `resolveGate` as triggering (no arbitrary
   * scroll-delta; no accumulated distance; no velocity). Safe to call on any
   * scroll / resize / layout / completion event; idempotent.
   */
  const updateMobileLifecycle = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!isMobileViewport()) {
      if (lifecycleRef.current.state !== "NORMAL") setLifecycle(NORMAL_LIFECYCLE);
      return;
    }
    if (activeRef.current) {
      setLifecycle({
        state: "TRANSITIONING",
        boundaryId: activeBoundaryRef.current?.id ?? lifecycleRef.current.boundaryId,
        canGoDown: false,
        canGoUp: false,
      });
      return;
    }
    const gate = resolveGate(boundariesRef.current, readScrollY(), gateOpenMargin());
    if (gate) {
      setLifecycle({ state: "READY", boundaryId: gate.id, canGoDown: gate.canGoDown, canGoUp: gate.canGoUp });
    } else {
      setLifecycle(NORMAL_LIFECYCLE);
    }
  }, [setLifecycle]);

  /** Recompute a live boundary's stops (resize / layout) without losing identity. */
  const refreshBoundary = useCallback(
    (id: string): MeasuredBoundary | null => {
      measure();
      return boundariesRef.current.find((b) => b.id === id) ?? null;
    },
    [measure],
  );

  /** Exact final scroll to destination (under scroll-lock); verify + correct. */
  const snapToDestination = useCallback((target: number) => {
    if (typeof window === "undefined") return;
    const clamped = clampScroll(target, scrollMax());
    try {
      window.scrollTo(0, clamped);
      // verify against the actually-applied scroll; correct any drift
      if (Math.abs(readScrollY() - clamped) > 1) window.scrollTo(0, clamped);
    } catch {
      /* scroll restoration must not throw */
    }
  }, []);

  /** Exact scroll destination for a boundary + direction (measured geometry). */
  const destinationForBoundary = useCallback((boundary: MeasuredBoundary, direction: TransitionDirection): number => {
    return destinationFor(boundary, direction, scrollMax());
  }, []);

  /** Single shared, idempotent release. `complete` scrolls to the adjacent section. */
  const release = useCallback(
    (complete: boolean) => {
      // Idempotent: a completion / cancellation / failure path may be reached
      // more than once; only the first invocation performs restoration.
      if (!activeRef.current && !controllerRef.current && !lockedRef.current) return;
      const boundary = activeBoundaryRef.current;
      const direction = directionRef.current;
      generationRef.current += 1; // invalidate any in-flight frames
      cancelFrame();
      clearWatchdog();
      clearAckWatchdog();
      scrollPlanRef.current = null;
      activeRef.current = false;
      controllerRef.current = null;
      activeBoundaryRef.current = null;

      try {
        if (complete && boundary && typeof window !== "undefined") {
          // Completion is confirmed against the destination BEFORE release; a
          // final correction is only applied when the viewport is genuinely
          // off (layout shift / clamped write), never as a blanket snap.
          const fresh = refreshBoundary(boundary.id) ?? boundary;
          const dest = destinationForBoundary(fresh, direction);
          if (Math.abs(readScrollY() - dest) > ARRIVE_EPS) snapToDestination(dest);
        }
      } catch {
        /* scroll restoration must not throw */
      }

      // restore ordinary particle distribution regardless of how we ended
      resetTransitionState(transitionRef.current);

      unlockScroll(); // restore scrolling + original scroll-behavior FIRST
      setActiveBoundaryId(null);
      setActiveDirection(null);
      setTransitioning(false);
      try {
        measure();
      } catch {
        /* measurement can't block cleanup */
      }
      // State machine: TRANSITIONING → COMPLETED → re-initialize readiness
      // for the next section from fresh measured geometry (scroll is already
      // restored at the destination above). Never left stuck in TRANSITIONING.
      if (isMobileViewport()) {
        setLifecycle({ state: "COMPLETED", boundaryId: null, canGoDown: false, canGoUp: false });
        try {
          updateMobileLifecycle();
        } catch {
          setLifecycle(NORMAL_LIFECYCLE);
        }
      }
      notify(false); // consumer callback LAST + deferred + wrapped
    },
    [
      cancelFrame,
      clearAckWatchdog,
      clearWatchdog,
      destinationForBoundary,
      measure,
      notify,
      refreshBoundary,
      setLifecycle,
      snapToDestination,
      unlockScroll,
      updateMobileLifecycle,
    ],
  );

  const endTransition = useCallback(() => release(true), [release]);

  /**
   * Explicit SAFE FALLBACK: place the viewport at the measured destination,
   * drop the (possibly unavailable) render acknowledgement, clear the particle
   * state and restore scrolling. Used by watchdogs, hidden-tab recovery,
   * unmount and any runtime failure — never as proof that a frame rendered.
   */
  const finishFallback = useCallback(() => {
    const controller = controllerRef.current;
    if (!activeRef.current || !controller) {
      release(true);
      return;
    }
    try {
      const plan = scrollPlanRef.current;
      if (plan) snapToDestination(plan.destY);
      controller.finish(transitionRef.current); // → onComplete → release(true)
    } catch {
      release(true); // never strand the viewport / scroll lock
    }
  }, [release, snapToDestination]);

  /** Arm the render-ack safety net (never treated as successful rendering). */
  const armAckWatchdog = useCallback(() => {
    clearAckWatchdog();
    ackWatchdogRef.current = setTimeout(() => {
      ackWatchdogRef.current = null;
      const controller = controllerRef.current;
      if (!activeRef.current || !controller) return;
      finishFallback();
    }, RENDER_ACK_TIMEOUT_MS);
  }, [clearAckWatchdog, finishFallback]);

  /**
   * Deterministic finalization, run from the single scroll-driver rAF.
   *
   * Publish phase — complete ONLY when ALL hold against the ACTUAL viewport:
   *   1. viewport at `destY` within tolerance;
   *   2. normalized progress from `window.scrollY` is 1;
   *   3. particle state consumed for that progress is final (p == 1);
   *   4. target chapter active.
   * Then the final state is PUBLISHED (never cleared) and the transition enters
   * `awaiting-ack`; the renderer must acknowledge before completion.
   *
   * Ack phase — the renderer has consumed + rendered the published final frame:
   * state is cleared and `onComplete` runs. A drifted viewport is corrected once
   * before completion (Invariant B) — no blanket snap.
   *
   * `force` = explicit safe fallback (watchdog / visibility / failure).
   */
  const tryFinalize = useCallback(
    (controller: CinematicTransitionController, force = false): boolean => {
      if (!activeRef.current || controllerRef.current !== controller) return false;
      const plan = scrollPlanRef.current;
      const boundary = activeBoundaryRef.current;
      if (!plan || !boundary || typeof window === "undefined") return false;

      const state = transitionRef.current;

      // ---- awaiting the scene's final-frame acknowledgement ----
      if (controller.isAwaitingAck) {
        if (force) {
          finishFallback();
          return true;
        }
        if (!controller.isFinalRenderAcked(state)) return false; // keep waiting

        // Invariant B: only complete with the viewport at the destination.
        const actualY = readScrollY();
        if (Math.abs(actualY - plan.destY) > ARRIVE_EPS) {
          snapToDestination(plan.destY);
          const corrected = readScrollY();
          if (Math.abs(corrected - plan.destY) > ARRIVE_EPS) return false;
        }
        // complete() clears state + onComplete → release(true)
        return controller.complete(state);
      }

      try {
        // Geometry is measured at trigger and re-measured on resize; scroll does
        // not change document-space anchors, so re-reading the DOM here every
        // frame only forced layout. Reuse the boundary and the plan destination
        // (kept current by the resize handler); completion re-measures + corrects
        // in `release(true)` if anything drifted.
        controller.refreshTargetChapter(boundary);
        const destY = plan.destY;

        if (force) {
          finishFallback();
          return true;
        }

        let actualY = readScrollY();
        // Correct only when the viewport is genuinely off the destination
        // (delayed / dropped scroll write, layout shift) and verify the result.
        if (Math.abs(actualY - destY) > ARRIVE_EPS) {
          snapToDestination(destY);
          actualY = readScrollY();
        }

        // Progress + particle state derive from the ACTUAL viewport only.
        controller.updateFromScroll(actualY, state, performance.now());

        const atDest = Math.abs(actualY - destY) <= ARRIVE_EPS;
        const progressComplete = controller.isProgressComplete(actualY);
        const dispersionFinal = state.active && state.progress >= 1 - PROGRESS_EPS;
        const target = controller.targetChapter;
        const tops = sectionTopsRef.current;
        const chapterActive = target
          ? tops.length === 0 ||
            chapterFromTops(tops, actualY, Math.max(1, window.innerHeight)) === target
          : true;

        // NOTE: `atDest` alone is NEVER sufficient — the published progress must
        // be final, and even then completion waits for the renderer ack.
        if (atDest && progressComplete && dispersionFinal && chapterActive) {
          finalTokenRef.current += 1;
          controller.requestFinalRender(state, finalTokenRef.current);
          armAckWatchdog();
        }
        return false;
      } catch {
        // Controller/scroll failure: complete navigation through the safe path.
        finishFallback();
        return true;
      }
    },
    [armAckWatchdog, finishFallback, snapToDestination],
  );

  const armWatchdog = useCallback(
    (ms: number) => {
      clearWatchdog();
      const safeMs = Number.isFinite(ms) && ms > 0 ? ms : 5000;
      watchdogRef.current = setTimeout(() => {
        watchdogRef.current = null;
        if (activeRef.current) {
          // Safe fallback only; never assumed to be a successful render.
          finishFallback();
        }
      }, Math.max(safeMs * 1.75, safeMs + WATCHDOG_MARGIN_MS));
    },
    [clearWatchdog, finishFallback],
  );

  /**
   * SINGLE rAF scroll driver. ONE controlled scroll mechanism per frame; actual
   * `window.scrollY` read back and made authoritative for particle progress +
   * completion. No independent particle timer; no second scroll animation.
   */
  const runFrame = useCallback(() => {
    cancelFrame();

    const frame = (now: number) => {
      const controller = controllerRef.current;
      const gen = generationRef.current;
      const plan = scrollPlanRef.current;
      if (!activeRef.current || !controller || !plan) {
        rafRef.current = 0;
        return;
      }

      let shouldContinue = false;
      try {
        // keep viewport-derived stream params current
        const aspect = viewportAspect(window.innerWidth, window.innerHeight);
        const state = transitionRef.current;
        state.aspect = aspect;
        controller.setAspect(aspect, window.innerHeight, window.innerWidth);

        // Once the final state is published, no scroll write may run: the
        // published particle state must survive until the renderer consumes it.
        const awaiting = controller.isAwaitingAck;
        let pacingDone = awaiting;

        if (!awaiting) {
          // ---- ONE scroll write per frame; scroll pacing curve ----
          const t = clamp((now - plan.startedAtMs) / Math.max(1, plan.durationMs), 0, 1);
          const eased = smoothstep01(t);
          let cmdY = plan.fromY + (plan.destY - plan.fromY) * eased;
          if (t >= 1) cmdY = plan.destY;
          plan.commandedY = cmdY;
          try {
            window.scrollTo(0, cmdY);
          } catch {
            /* scroll write must not break particle state; finalization still runs */
          }

          // ---- ACTUAL viewport position is authoritative ----
          const actualY = readScrollY();
          controller.updateFromScroll(actualY, state, now);
          pacingDone = t >= 1;
        }

        // ---- publish final / await render ack / complete ----
        if (pacingDone && activeRef.current) {
          if (tryFinalize(controller, false)) return;
        }

        shouldContinue = controllerRef.current === controller && controller.isActive && activeRef.current && generationRef.current === gen;
      } catch {
        // Particle/scroll failure: complete navigation through the safe path.
        finishFallback();
        return;
      }

      if (shouldContinue) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [cancelFrame, finishFallback, tryFinalize]);

  /** Trigger a boundary by id. Idempotent + locked + exception-safe + bidirectional. */
  const trigger = useCallback(
    (id: string, directionOverride?: TransitionDirection) => {
      if (typeof window === "undefined") return;
      if (activeRef.current || disabledRef.current) return; // ignore rapid repeats
      if (!id || !isCinematicBoundary(id)) return;

      // Fresh measurements so layout shifts can't strand us.
      measure();
      const scrollY = readScrollY();

      // Only a gate that is actually open right now may be triggered, and only
      // in a direction that gate allows. Shared `resolveGate` — exactly the
      // same measured geometry navigation uses.
      const gate = resolveGate(boundariesRef.current, scrollY, gateOpenMargin());
      if (!gate || gate.id !== id) return;
      const direction: TransitionDirection = directionOverride ?? (gate.canGoDown ? 1 : -1);
      if (direction === 1 && !gate.canGoDown) return;
      if (direction === -1 && !gate.canGoUp) return;

      const boundary = gate.boundary;
      const maxScroll = scrollMax();

      // Unreachable destination ⇒ do not start a cinematic transition on stale
      // or impossible coordinates; leave native scrolling in place.
      if (!isDestinationReachable(boundary, direction, maxScroll)) return;

      const target = destinationFor(boundary, direction, maxScroll);
      // Distance in direction of travel; <= tolerance means already arrived.
      const distance = direction === 1 ? target - scrollY : scrollY - target;
      if (distance <= ARRIVE_EPS) return;

      const reducedNow = reducedRef.current;
      activeRef.current = true; // claim the lock
      activeBoundaryRef.current = boundary;
      directionRef.current = direction;
      // State machine: READY → TRANSITIONING. `activeRef` already blocks any
      // duplicate trigger; gesture state is reset by callers.
      if (isMobileViewport()) {
        setLifecycle({ state: "TRANSITIONING", boundaryId: id, canGoDown: false, canGoUp: false });
      }

      try {
        const nav = navigator as Navigator & { deviceMemory?: number };
        const quality = resolveTransitionQuality({
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          deviceMemory: nav.deviceMemory,
          hardwareConcurrency: nav.hardwareConcurrency,
          coarsePointer: window.matchMedia("(pointer: coarse)").matches,
          particleCount: particleCountRef.current,
          measuredFps: transitionRef.current.fps,
          maxQuality: boundary.maxQuality,
          reducedMotion: reducedNow,
        });

        const aspect = viewportAspect(window.innerWidth, window.innerHeight);
        const profile = qualityProfile(quality, {
          convergeMs: boundary.convergeMs,
          flowMs: boundary.flowMs,
          disperseMs: boundary.disperseMs,
        });
        const total = reducedNow ? profile.reducedMs : profile.convergeMs + profile.flowMs + profile.disperseMs;

        // disable native smooth + anchoring BEFORE any scroll control
        lockScroll();

        // ONE coordinated controller; actual scrollY is the source of truth.
        const controller = new CinematicTransitionController({
          reducedMotion: reducedNow,
          quality,
          profile,
          aspect,
          direction,
          onComplete: () => endTransition(),
        });
        controllerRef.current = controller;

        const startY = readScrollY();
        controller.start(boundary, { reducedMotion: reducedNow, aspect, direction, startY, destY: target, maxScroll });

        // captured scroll start; single controlled-scroll plan
        scrollPlanRef.current = {
          fromY: startY,
          destY: target,
          startedAtMs: performance.now(),
          durationMs: Math.max(1, total),
          commandedY: startY,
        };

        const state = transitionRef.current;
        state.active = true;
        state.quality = quality;
        state.reducedMotion = reducedNow;
        state.aspect = aspect;
        state.boundaryId = id;
        state.direction = direction;

        setActiveBoundaryId(id);
        setActiveDirection(direction);
        setTransitioning(true);

        armWatchdog(total);
        notify(true); // deferred + wrapped
        runFrame(); // can throw → caught below
      } catch {
        // Never leave scroll locked and never strand the viewport: complete the
        // navigation even when the particle system cannot start.
        release(true);
      }
    },
    [armWatchdog, endTransition, lockScroll, measure, notify, release, runFrame, setLifecycle],
  );

  // ---- sync props into refs (no render-time writes) ----
  useEffect(() => {
    sourcesRef.current = boundaries;
    measure();
  }, [boundaries, measure]);
  useEffect(() => {
    reducedRef.current = reduced;
    transitionRef.current.reducedMotion = reduced;
    if (reduced && activeRef.current && controllerRef.current) {
      // safe finalization on reduced-motion change; never left locked
      tryFinalize(controllerRef.current, true);
    }
  }, [reduced, tryFinalize]);
  useEffect(() => {
    disabledRef.current = Boolean(disabled);
  }, [disabled]);
  useEffect(() => {
    particleCountRef.current = particleCount;
  }, [particleCount]);
  useEffect(() => {
    onTransitioningChangeRef.current = onTransitioningChange;
  }, [onTransitioningChange]);

  // ---- input handling (non-passive; preventDefault only when it matters) ----
  useEffect(() => {
    if (typeof window === "undefined") return;

    /**
     * MOBILE boundary-triggered trigger check. Readiness comes ONLY from
     * measured section geometry + actual scroll position (state `READY`); the
     * first intentional movement matching the intended direction triggers.
     * No minimum distance, no velocity, no second gesture. Returns true when
     * a transition was started.
     */
    const mobileDirectionalTrigger = (
      direction: TransitionDirection,
      event: { cancelable: boolean; preventDefault: () => void },
      target: EventTarget | null,
    ): boolean => {
      if (disabledRef.current) return false;
      // Never let controls or nested scrollable regions start a transition.
      if (isInteractiveTarget(target) || isScrollableTouchTarget(target)) return false;
      // Fresh measurements + actual scroll position; controller must be READY.
      updateMobileLifecycle();
      const lifecycle = lifecycleRef.current;
      if (lifecycle.state !== "READY") return false;
      const id = lifecycle.boundaryId;
      if (!id) return false;
      // Only trigger when the movement direction matches the intended one.
      if (direction === 1 ? !lifecycle.canGoDown : !lifecycle.canGoUp) return false;
      if (event.cancelable) event.preventDefault();
      trigger(id, direction);
      return true;
    };

    const onWheel = (event: WheelEvent) => {
      if (activeRef.current) {
        event.preventDefault(); // swallow repeats; can't skip sections; input taken control
        return;
      }
      if (disabledRef.current) return;

      // ---- MOBILE: boundary-triggered; direction only, no minimum magnitude ----
      if (isMobileViewport()) {
        // Horizontal-dominated wheel and zero vertical delta are not intent.
        if (event.deltaY === 0) return;
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        const direction: TransitionDirection = event.deltaY > 0 ? 1 : -1;
        mobileDirectionalTrigger(direction, event, event.target);
        return;
      }

      // ---- DESKTOP (unchanged) ----
      const gate = resolveGate(boundariesRef.current, readScrollY(), gateOpenMargin());
      if (!gate) return;

      if (gate.canGoDown && isDownwardWheel(event.deltaY, event.deltaX)) {
        event.preventDefault();
        trigger(gate.id, 1);
        return;
      }
      if (gate.canGoUp && isUpwardWheel(event.deltaY, event.deltaX)) {
        event.preventDefault();
        trigger(gate.id, -1);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (isEditableTarget(event.target)) return;
      // Ignore key input originating from interactive controls on mobile.
      if (isMobileViewport() && isInteractiveTarget(event.target)) return;

      if (activeRef.current) {
        if (SCROLL_KEYS.has(event.key)) event.preventDefault(); // scroll input taken control
        return;
      }
      if (disabledRef.current) return;
      if (event.repeat) return; // keyboard auto-repeat cannot re-trigger / skip

      const gate = resolveGate(boundariesRef.current, readScrollY(), gateOpenMargin());
      if (!gate) return;
      const id = gate.id;

      if (gate.canGoDown && isDownwardKey(event.key)) {
        event.preventDefault();
        trigger(id, 1);
        return;
      }
      if (gate.canGoUp && isUpwardKey(event.key)) {
        event.preventDefault();
        trigger(id, -1);
        return;
      }
      if (event.key === " " || event.key === "Spacebar" || event.key === "Space") {
        const direction = gate.canGoDown ? 1 : gate.canGoUp ? -1 : null;
        if (direction === null) return;
        event.preventDefault();
        trigger(id, direction);
      }
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastX = 0;
    let touchLastY = 0;
    let touchStartT = 0;
    let touchTracking = false;
    let touchArmed: BoundaryGate | null = null;
    /** True once this gesture is clearly vertical (not a horizontal swipe). */
    let touchVertical = false;
    /** True when the gesture was claimed inside a gate (native scroll stopped). */
    let touchClaimed = false;
    /** Largest vertical displacement seen during the gesture. */
    let touchPeak = 0;
    /** True when this gesture began on an excluded target (control / nested scroller). */
    let touchExcluded = false;

    const resetTouch = () => {
      touchTracking = false;
      touchArmed = null;
      touchVertical = false;
      touchClaimed = false;
      touchPeak = 0;
      touchExcluded = false;
    };

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        resetTouch();
        return;
      }
      const mobile = isMobileViewport();
      // Gestures inside a card/list that scrolls on its own belong to it.
      // MOBILE additionally ignores touches on buttons, links, form controls.
      const excluded =
        isEditableTarget(event.target) ||
        isScrollableTouchTarget(event.target) ||
        (mobile && isInteractiveTarget(event.target));
      if (excluded) {
        resetTouch();
        // Remember exclusion so later touchmove/touchend in this gesture can't trigger.
        touchExcluded = true;
        return;
      }
      const t = event.touches[0];
      // MOBILE + desktop: touchstart ONLY records the initial contact position.
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchLastX = t.clientX;
      touchLastY = t.clientY;
      touchStartT = performance.now();
      touchTracking = !activeRef.current;
      touchVertical = false;
      touchClaimed = false;
      touchPeak = 0;
      touchExcluded = false;
      // Arm from the position where the gesture *begins* (desktop path only).
      touchArmed = touchTracking && !mobile ? resolveGate(boundariesRef.current, readScrollY(), gateOpenMargin()) : null;
    };

    // Native scrolling stays untouched until a gesture proves itself vertical
    // inside a transition gate; only then does it claim the gesture.
    const onTouchMove = (event: TouchEvent) => {
      if (activeRef.current) {
        if (event.cancelable) event.preventDefault(); // scroll input taken control
        return;
      }
      if (!touchTracking || event.touches.length !== 1) return;
      const t = event.touches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      // ---- MOBILE: trigger on FIRST intentional directional move when READY ----
      if (isMobileViewport()) {
        if (touchExcluded) return;
        // A tap without movement must not trigger; horizontal-dominated ignored.
        if (dx === 0 && dy === 0) return;
        if (dy === 0) return; // no vertical intent
        if (Math.abs(dy) < Math.abs(dx)) return; // horizontal-dominated
        const direction: TransitionDirection = dy < 0 ? 1 : -1; // finger up → scroll down
        if (mobileDirectionalTrigger(direction, event, event.target)) resetTouch();
        return;
      }

      // ---- DESKTOP touch (unchanged) ----
      touchLastX = t.clientX;
      touchLastY = t.clientY;
      const absY = Math.abs(dy);
      touchPeak = Math.max(touchPeak, absY);
      if (!touchVertical && absY >= TOUCH_INTENT_DISTANCE) {
        touchVertical = absY > Math.abs(dx);
      }
      if (touchClaimed || !touchVertical || !touchArmed) return;

      // The gesture is an intentional vertical swipe inside the gate. Claim it
      // so native scrolling cannot carry the viewport past the measured
      // destination before `touchend` decides. Direction must be allowed by
      // the gate; on-screen gate windows are wide, so this cannot skip content.
      const down = dy < 0;
      const allowed = down ? touchArmed.canGoDown : touchArmed.canGoUp;
      if (!allowed) return;
      if (absY >= TOUCH_INTENT_DISTANCE) {
        touchClaimed = true;
        if (event.cancelable) event.preventDefault();
      }
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (activeRef.current || !touchTracking || disabledRef.current || touchExcluded) {
        resetTouch();
        return;
      }

      // ---- MOBILE: transitions trigger on touchmove, never on touchend/tap ----
      if (isMobileViewport()) {
        resetTouch();
        return;
      }

      // ---- DESKTOP touch swipe classification (unchanged) ----
      touchTracking = false;
      const startGate = touchArmed;
      const t = event.changedTouches[0];
      const endX = t ? t.clientX : touchLastX;
      const endY = t ? t.clientY : touchLastY;
      const peak = touchPeak;
      const vertical = touchVertical;
      resetTouch();
      if (!vertical) return; // horizontal / pinch / tap

      // Resolve against the *current* position first: a swipe that started just
      // before a gate and carried into it must still be recognised, exactly
      // like a wheel tick delivered at the gate. Fall back to the gate armed at
      // touchstart (claimed gestures do not move the viewport at all).
      const gate = resolveGate(boundariesRef.current, readScrollY(), gateOpenMargin()) ?? startGate;
      if (!gate) return;
      const input = {
        startX: touchStartX,
        startY: touchStartY,
        endX,
        endY,
        durationMs: performance.now() - touchStartT,
        peakDistance: peak,
      };
      if (gate.canGoDown && isDownwardSwipe(input)) {
        trigger(gate.id, 1);
        return;
      }
      if (gate.canGoUp && isUpwardSwipe(input)) {
        trigger(gate.id, -1);
      }
    };

    const onTouchCancel = () => {
      resetTouch(); // never leave stale gesture state
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: false });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [trigger, updateMobileLifecycle]);

  // ---- resize + measure + visibility ----
  useEffect(() => {
    if (typeof window === "undefined") return;

    const onResize = () => {
      // rAF-debounced; re-measure + re-fit; keep the transition alive.
      if (resizeRafRef.current) return;
      resizeRafRef.current = requestAnimationFrame(() => {
        resizeRafRef.current = 0;
        measure();
        // Viewport/layout changed: re-derive boundary readiness safely.
        updateMobileLifecycle();
        if (activeRef.current) {
          const aspect = viewportAspect(window.innerWidth, window.innerHeight);
          transitionRef.current.aspect = aspect;
          controllerRef.current?.setAspect(aspect, window.innerHeight, window.innerWidth);
          const active = activeBoundaryRef.current;
          if (active) {
            const fresh = boundariesRef.current.find((b) => b.id === active.id);
            if (fresh) activeBoundaryRef.current = fresh;
            // recompute destination (layout changed); keep captured start (no jump)
            const controller = controllerRef.current;
            const plan = scrollPlanRef.current;
            const freshBoundary = activeBoundaryRef.current ?? active;
            const destY = destinationFor(freshBoundary, directionRef.current, scrollMax());
            if (plan) plan.destY = destY;
            controller?.updateDestination(destY);
          }
        }
      });
    };

    const safeComplete = () => {
      const controller = controllerRef.current;
      if (activeRef.current && controller) {
        // If the final state is already published, the tab was merely suspended:
        // let the scene render + ack it now instead of discarding that frame.
        if (controller.isAwaitingAck) {
          armAckWatchdog();
          return;
        }
        try {
          // rAF was paused mid-flight: safe fallback, never strand the lock.
          finishFallback();
        } catch {
          release(true);
        }
      } else {
        measure();
        updateMobileLifecycle();
      }
    };

    const onVisibility = () => {
      if (document.hidden) return; // hidden pauses rAF; safe-complete on return
      safeComplete();
    };
    const onPageShow = () => safeComplete();

    // Boundary-triggered readiness tracks ACTUAL scroll position; the gate is
    // recomputed from measured geometry on every scroll tick (no scroll-distance
    // accumulation). While TRANSITIONING, scrolls are controller-driven and
    // keep the state machine in TRANSITIONING.
    const onScroll = () => updateMobileLifecycle();

    measure();
    updateMobileLifecycle();
    const raf = requestAnimationFrame(() => {
      measure();
      updateMobileLifecycle();
    });
    const timeout = window.setTimeout(() => {
      measure();
      updateMobileLifecycle();
    }, 400);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibility);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => onResize());
      ro.observe(document.documentElement);
    }

    return () => {
      cancelAnimationFrame(raf);
      if (resizeRafRef.current) cancelAnimationFrame(resizeRafRef.current);
      resizeRafRef.current = 0;
      window.clearTimeout(timeout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibility);
      ro?.disconnect();
    };
  }, [armAckWatchdog, finishFallback, measure, release, updateMobileLifecycle]);

  // react to disabled changes; complete + release any lock
  useEffect(() => {
    if (!disabled) return;
    if (activeRef.current) release(true);
  }, [disabled, release]);

  // cleanup on unmount: cancel rAF, cancel, release scroll lock, notify
  useEffect(() => {
    const state = transitionRef.current;
    return () => {
      const wasActive = activeRef.current;
      generationRef.current += 1;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      if (watchdogRef.current) clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
      if (resizeRafRef.current) cancelAnimationFrame(resizeRafRef.current);
      try {
        controllerRef.current?.cancel(state);
      } catch {
        /* ignore */
      }
      activeRef.current = false;
      scrollPlanRef.current = null;
      controllerRef.current = null;
      activeBoundaryRef.current = null;
      unlockScroll();
      if (wasActive) notify(false);
    };
  }, [notify, unlockScroll]);

  return useMemo<CinematicSectionTransitionsApi>(
    () => ({
      transitionRef,
      activeBoundaryId,
      transitioning,
      activeDirection,
      transitionState,
      trigger,
      measure,
    }),
    [activeBoundaryId, transitioning, activeDirection, transitionState, trigger, measure],
  );
}

// reduced-motion external store (single shared MediaQueryList, cached)
let cachedMql: MediaQueryList | null = null;
function reducedMotionMql(): MediaQueryList | null {
  if (typeof window === "undefined") return null;
  if (!cachedMql) cachedMql = window.matchMedia("(prefers-reduced-motion: reduce)");
  return cachedMql;
}
function reducedMotionSnapshot(): boolean {
  return reducedMotionMql()?.matches ?? false;
}
function reducedMotionServerSnapshot(): boolean {
  return false;
}
function subscribeReducedMotion(onChange: () => void): () => void {
  const mql = reducedMotionMql();
  if (!mql) return () => {};
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
