"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { MutableRefObject } from "react";
import type { CinematicBoundary, CinematicTransitionState, TransitionDirection } from "./types";
import { createCinematicTransitionState } from "./types";
import { CinematicTransitionController } from "./transitionController";
import { resolveTransitionQuality, qualityProfile } from "./quality";
import { viewportAspect } from "./hourglass";
import { isCinematicBoundary } from "./transitions";
import { clamp } from "../math";
import { isDownwardKey, isDownwardSwipe, isDownwardWheel, isEditableTarget, isUpwardKey, isUpwardSwipe, isUpwardWheel } from "./gesture";
import {
  ARRIVE_EPS,
  destinationFor,
  isBoundarySide,
  resolveArmed,
  type ArmedBoundary,
  type MeasuredBoundary,
} from "./boundary";

/** Beyond controller watchdog (wall clock). */
const WATCHDOG_MARGIN_MS = 3000;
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
  indicatorBoundaryId: string | null;
  /** Which side armed the current boundary (+1 down / -1 up). */
  indicatorDirection: TransitionDirection | null;
  /** Explicit direction of the active transition. */
  activeDirection: TransitionDirection | null;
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
  state.hourglassScale = 1;
  state.hourglassScaleY = 1;
  state.boundaryId = null;
}

function scrollMax(): number {
  if (typeof document === "undefined") return 0;
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function parsePx(value: string | null | undefined): number {
  const n = parseFloat(value ?? "");
  return Number.isFinite(n) ? n : 0;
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

/** Scroll stop where a section's top edge reaches the viewport top (sticky-aware). */
function sectionTopStop(el: HTMLElement, scrollY: number, maxScroll: number, scrollPaddingTop: number): number {
  const rect = el.getBoundingClientRect();
  const topDoc = rect.top + scrollY;
  const scrollMarginTop = parsePx(getComputedStyle(el).scrollMarginTop);
  return clampScroll(topDoc - scrollMarginTop - scrollPaddingTop, maxScroll);
}

/** Active chapter id using the SAME midpoint rule as NarrativeExperience. */
function activeChapterId(scrollY: number, viewport: number): string | null {
  if (typeof document === "undefined") return null;
  const sections = document.querySelectorAll<HTMLElement>("section[id]");
  let current: string | null = null;
  const midpoint = scrollY + viewport * 0.5;
  sections.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const top = rect.top + scrollY;
    if (midpoint >= top) current = el.id;
  });
  return current;
}

function isTargetChapterActive(target: string, scrollY: number): boolean {
  if (typeof window === "undefined") return true;
  return activeChapterId(scrollY, Math.max(1, window.innerHeight)) === target;
}

/**
 * Reusable scroll + scene wiring for cinematic hourglass transitions.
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
 *   - indicator + controller share `resolveArmed` on measured geometry;
 *   - completion is deterministic (`tryFinalize`): viewport at `destY` within
 *     tolerance AND target chapter active AND particle dispersion final AND
 *     scroll input restored AND idle; plus a reliable watchdog + safe fallback;
 *   - original scrolling configuration is restored; scroll is never left locked.
 */
export function useCinematicSectionTransitions(options: UseCinematicSectionTransitionsOptions): CinematicSectionTransitionsApi {
  const { boundaries, reducedMotion, disabled, particleCount, onTransitioningChange } = options;

  const transitionRef = useRef<CinematicTransitionState>(createCinematicTransitionState());
  const boundariesRef = useRef<MeasuredBoundary[]>([]);
  const sourcesRef = useRef<readonly CinematicBoundary[]>(boundaries);

  const activeRef = useRef(false);
  const controllerRef = useRef<CinematicTransitionController | null>(null);
  const rafRef = useRef(0);
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const generationRef = useRef(0);
  const lockedRef = useRef(false);
  const savedScrollBehaviorRef = useRef("");
  const savedOverflowAnchorRef = useRef("");

  // single controlled scroll plan
  const scrollPlanRef = useRef<ScrollPlan | null>(null);
  const activeBoundaryRef = useRef<MeasuredBoundary | null>(null);
  const directionRef = useRef<TransitionDirection>(1);
  const resizeRafRef = useRef(0);

  // indicator (ref = synchronous truth for click handling; state = render)
  const indicatorRef = useRef<ArmedBoundary | null>(null);

  // reduced motion (app prop + live system listener combined)
  const systemReduced = useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, reducedMotionServerSnapshot);
  const reduced = reducedMotion || systemReduced;
  const reducedRef = useRef(reduced);

  const disabledRef = useRef(Boolean(disabled));
  const particleCountRef = useRef<number | undefined>(particleCount);
  const onTransitioningChangeRef = useRef(onTransitioningChange);

  const [activeBoundaryId, setActiveBoundaryId] = useState<string | null>(null);
  const [indicatorBoundaryId, setIndicatorBoundaryId] = useState<string | null>(null);
  const [indicatorDirectionState, setIndicatorDirectionState] = useState<TransitionDirection | null>(null);
  const [activeDirection, setActiveDirection] = useState<TransitionDirection | null>(null);
  const [transitioning, setTransitioning] = useState(false);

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
   * Recompute measured boundaries from the live DOM. Document coordinates are
   * scroll-invariant; run on mount / resize / layout change, and re-measure
   * fresh at trigger + completion. Never `offsetTop`.
   */
  const measure = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const scrollY = readScrollY();
    const viewport = Math.max(1, window.innerHeight);
    const maxScroll = scrollMax();
    const root = document.documentElement;
    const scrollPaddingTop = parsePx(getComputedStyle(root).scrollPaddingTop);
    const upLead = Math.max(160, Math.min(420, viewport * 0.4));
    const measured: MeasuredBoundary[] = [];

    for (const boundary of sourcesRef.current) {
      // Only enabled boundaries (single source of truth) are ever measured.
      if (!isCinematicBoundary(boundary.id)) continue;
      try {
        const from = document.getElementById(boundary.from);
        const to = document.getElementById(boundary.to);
        if (!from || !to) continue;
        const fromRect = from.getBoundingClientRect();
        const fromTop = fromRect.top + scrollY;
        const fromEnd = clampScroll(fromTop + fromRect.height - viewport, maxScroll);
        const toStart = sectionTopStop(to, scrollY, maxScroll, scrollPaddingTop);
        // An inverted gate means not vertically adjacent; skip nonsensical range.
        if (fromEnd > toStart) continue;
        measured.push({ ...boundary, fromTop, fromEnd, toStart, upLead });
      } catch {
        /* a broken boundary is skipped; scroll restoration still proceeds */
      }
    }

    measured.sort((a, b) => a.fromEnd - b.fromEnd);
    boundariesRef.current = measured;
  }, []);

  /** Recompute a live boundary's stops (resize / layout) without losing identity. */
  const refreshBoundary = useCallback(
    (id: string): MeasuredBoundary | null => {
      measure();
      return boundariesRef.current.find((b) => b.id === id) ?? null;
    },
    [measure],
  );

  /** Indicator visibility + direction, derived purely from current scroll position. */
  const syncIndicator = useCallback(() => {
    if (typeof window === "undefined") return;
    if (activeRef.current || disabledRef.current) {
      indicatorRef.current = null;
      setIndicatorBoundaryId((cur) => (cur === null ? cur : null));
      setIndicatorDirectionState((cur) => (cur === null ? cur : null));
      return;
    }
    const armed = resolveArmed(boundariesRef.current, readScrollY());
    indicatorRef.current = armed;
    const nextId = armed?.id ?? null;
    const nextDirection = armed?.direction ?? null;
    setIndicatorBoundaryId((cur) => (cur === nextId ? cur : nextId));
    setIndicatorDirectionState((cur) => (cur === nextDirection ? cur : nextDirection));
  }, []);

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
      const boundary = activeBoundaryRef.current;
      const direction = directionRef.current;
      generationRef.current += 1; // invalidate any in-flight frames
      cancelFrame();
      clearWatchdog();
      scrollPlanRef.current = null;
      activeRef.current = false;
      controllerRef.current = null;
      activeBoundaryRef.current = null;

      try {
        if (complete && boundary && typeof window !== "undefined") {
          // The transition is NOT complete until the viewport reaches its
          // destination. Re-measure fresh (layout may have shifted) + exact
          // scroll while still locked.
          const fresh = refreshBoundary(boundary.id) ?? boundary;
          snapToDestination(destinationForBoundary(fresh, direction));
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
        syncIndicator();
      } catch {
        /* indicator sync can't block cleanup */
      }
      notify(false); // consumer callback LAST + deferred + wrapped
    },
    [cancelFrame, clearWatchdog, destinationForBoundary, measure, notify, refreshBoundary, snapToDestination, syncIndicator, unlockScroll],
  );

  const endTransition = useCallback(() => release(true), [release]);

  /**
   * Reliable finalization. Complete ONLY when ALL hold:
   *   1. viewport at `destY` within tolerance;
   *   2. target chapter active;
   *   3. particle dispersion final (`p` == 1);
   *   4. scroll input restored + idle (release, after this returns true).
   * `force` = safe fallback (watchdog / render failure / visibility): snap +
   * verify as much as possible, then complete + unlock; never left locked.
   */
  const tryFinalize = useCallback(
    (controller: CinematicTransitionController, force = false): boolean => {
      if (!activeRef.current || controllerRef.current !== controller) return false;
      const plan = scrollPlanRef.current;
      const boundary = activeBoundaryRef.current;
      if (!plan || !boundary || typeof window === "undefined") return false;

      try {
        // fresh geometry (layout may have shifted); keep captured start
        const fresh = refreshBoundary(boundary.id) ?? boundary;
        activeBoundaryRef.current = fresh;
        controller.refreshTargetChapter(fresh);
        const maxScroll = scrollMax();
        const destY = destinationFor(fresh, directionRef.current, maxScroll);
        plan.destY = destY;
        controller.updateDestination(destY);

        // exact snap (single scroll mechanism; scroll-lock held)
        snapToDestination(destY);
        const actualY = readScrollY();
        controller.updateFromScroll(actualY, transitionRef.current, performance.now());

        const atDest = Math.abs(actualY - destY) <= ARRIVE_EPS;
        const progressComplete = controller.isProgressComplete(actualY) || atDest;
        const dispersionFinal = transitionRef.current.progress >= 1 - 1e-4 || atDest;
        const target = controller.targetChapter;
        const chapterActive = target ? isTargetChapterActive(target, actualY) : true;

        if (force || (atDest && progressComplete && dispersionFinal && chapterActive)) {
          controller.finish(transitionRef.current); // → onComplete → release(true)
          return true;
        }
      } catch {
        // Particle/scroll failure must still complete navigation safely.
        try {
          snapToDestination(plan.destY);
        } catch {
          /* ignore */
        }
        controller.finish(transitionRef.current);
        return true;
      }
      return false;
    },
    [refreshBoundary, snapToDestination],
  );

  const armWatchdog = useCallback(
    (ms: number) => {
      clearWatchdog();
      const safeMs = Number.isFinite(ms) && ms > 0 ? ms : 5000;
      watchdogRef.current = setTimeout(() => {
        const controller = controllerRef.current;
        if (activeRef.current && controller) {
          try {
            // reliable finalization path + safe fallback; never strand locked
            if (!tryFinalize(controller, true)) controller.finish(transitionRef.current);
          } catch {
            release(true); // never strand the viewport
          }
        } else if (activeRef.current) {
          release(true);
        }
      }, Math.max(safeMs * 1.75, safeMs + WATCHDOG_MARGIN_MS));
    },
    [clearWatchdog, release, tryFinalize],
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
        // keep viewport-derived hourglass params current
        const aspect = viewportAspect(window.innerWidth, window.innerHeight);
        const state = transitionRef.current;
        state.aspect = aspect;
        controller.setAspect(aspect, window.innerHeight, window.innerWidth);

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

        // ---- completion check against the actual destination ----
        if (t >= 1 && activeRef.current) {
          if (tryFinalize(controller, false)) return;
        }

        shouldContinue = controllerRef.current === controller && controller.isActive && activeRef.current && generationRef.current === gen;
      } catch {
        // Particle/scroll failure: complete navigation through the safe path.
        release(true);
        return;
      }

      if (shouldContinue) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [cancelFrame, release, tryFinalize]);

  /** Trigger a boundary by id. Idempotent + locked + exception-safe + bidirectional. */
  const trigger = useCallback(
    (id: string, directionOverride?: TransitionDirection) => {
      if (typeof window === "undefined") return;
      if (activeRef.current || disabledRef.current) return; // ignore rapid repeats
      if (!id || !isCinematicBoundary(id)) return;

      // Fresh measurements so layout shifts can't strand us.
      measure();
      const boundary = boundariesRef.current.find((b) => b.id === id);
      if (!boundary) return;

      // Only a boundary actually reachable right now may be triggered. Shared
      // boundary detection (`resolveArmed`) — same logic as the indicator.
      const scrollY = readScrollY();
      const armed = resolveArmed(boundariesRef.current, scrollY);
      const indicator = indicatorRef.current;
      const direction: TransitionDirection | null =
        directionOverride ??
        (armed && armed.id === id ? armed.direction : indicator && indicator.id === id ? indicator.direction : null);
      if (direction === null) return;
      if (!isBoundarySide(boundary, scrollY, direction)) return;

      const maxScroll = scrollMax();
      const target = destinationFor(boundary, direction, maxScroll);
      // Distance in direction of travel; <= tolerance means already arrived.
      const distance = direction === 1 ? target - scrollY : scrollY - target;
      if (distance <= ARRIVE_EPS) return;

      const reducedNow = reducedRef.current;
      activeRef.current = true; // claim the lock
      activeBoundaryRef.current = boundary;
      directionRef.current = direction;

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

        // release any focused hidden button safely
        if (document.activeElement instanceof HTMLElement && document.activeElement.closest("[data-cinematic-transition]")) {
          document.activeElement.blur();
        }

        setActiveBoundaryId(id);
        // Hide the indicator immediately; it stays hidden for the whole run.
        indicatorRef.current = null;
        setIndicatorBoundaryId(null);
        setIndicatorDirectionState(null);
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
    [armWatchdog, endTransition, lockScroll, measure, notify, release, runFrame],
  );

  // ---- sync props into refs (no render-time writes) ----
  useEffect(() => {
    sourcesRef.current = boundaries;
    measure();
    syncIndicator();
  }, [boundaries, measure, syncIndicator]);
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

    const onWheel = (event: WheelEvent) => {
      if (activeRef.current) {
        event.preventDefault(); // swallow repeats; can't skip sections; input taken control
        return;
      }
      if (disabledRef.current) return;
      const armed = resolveArmed(boundariesRef.current, readScrollY());
      if (!armed) return;

      if (armed.direction === 1 && isDownwardWheel(event.deltaY, event.deltaX)) {
        event.preventDefault();
        trigger(armed.id, 1);
        return;
      }
      if (armed.direction === -1 && isUpwardWheel(event.deltaY, event.deltaX)) {
        event.preventDefault();
        trigger(armed.id, -1);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (isEditableTarget(event.target)) return;

      if (activeRef.current) {
        if (SCROLL_KEYS.has(event.key)) event.preventDefault(); // scroll input taken control
        return;
      }
      if (disabledRef.current) return;
      if (event.repeat) return; // keyboard auto-repeat cannot re-trigger / skip

      const armed = resolveArmed(boundariesRef.current, readScrollY());
      if (!armed) return;
      const id = armed.id;
      const dir = armed.direction;

      const onIndicatorButton = event.target instanceof HTMLElement && Boolean(event.target.closest("[data-cinematic-transition]"));
      // On an indicator button, native click (Enter/Space) already fires; don't double-trigger.
      if (onIndicatorButton && (event.key === "Enter" || event.key === " " || event.key === "Spacebar" || event.key === "Space")) return;

      if (dir === 1 && isDownwardKey(event.key)) {
        event.preventDefault();
        trigger(id, 1);
        return;
      }
      if (dir === -1 && isUpwardKey(event.key)) {
        event.preventDefault();
        trigger(id, -1);
        return;
      }
      if (event.key === " " || event.key === "Spacebar" || event.key === "Space") {
        event.preventDefault();
        trigger(id, dir);
      }
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastX = 0;
    let touchLastY = 0;
    let touchStartT = 0;
    let touchTracking = false;
    let touchArmed: ArmedBoundary | null = null;

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchTracking = false;
        touchArmed = null;
        return;
      }
      const t = event.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchLastX = t.clientX;
      touchLastY = t.clientY;
      touchStartT = performance.now();
      touchTracking = !activeRef.current;
      // Arm from the position where the gesture *begins*.
      touchArmed = touchTracking ? resolveArmed(boundariesRef.current, readScrollY()) : null;
    };

    // never preventDefault here unless a transition is active (don't block native scroll).
    const onTouchMove = (event: TouchEvent) => {
      if (activeRef.current) {
        if (event.cancelable) event.preventDefault(); // scroll input taken control
        return;
      }
      if (touchTracking && event.touches.length === 1) {
        touchLastX = event.touches[0].clientX;
        touchLastY = event.touches[0].clientY;
      }
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (activeRef.current) {
        touchTracking = false;
        touchArmed = null;
        return;
      }
      if (!touchTracking || disabledRef.current) {
        touchArmed = null;
        return;
      }
      touchTracking = false;
      const armed = touchArmed;
      touchArmed = null;
      const t = event.changedTouches[0];
      const endX = t ? t.clientX : touchLastX;
      const endY = t ? t.clientY : touchLastY;
      if (!armed) return;
      const input = {
        startX: touchStartX,
        startY: touchStartY,
        endX,
        endY,
        durationMs: performance.now() - touchStartT,
      };
      if (armed.direction === 1 && isDownwardSwipe(input)) {
        trigger(armed.id, 1);
        return;
      }
      if (armed.direction === -1 && isUpwardSwipe(input)) {
        trigger(armed.id, -1);
      }
    };

    const onTouchCancel = () => {
      touchTracking = false;
      touchArmed = null;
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
  }, [trigger]);

  // ---- scroll + resize + measure + visibility ----
  useEffect(() => {
    if (typeof window === "undefined") return;
    let frame = 0;

    const onScroll = () => {
      if (activeRef.current) return; // we drive scroll during transitions; nothing external re-reads
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        syncIndicator();
      });
    };

    const onResize = () => {
      // rAF-debounced; re-measure + re-fit; keep the transition alive.
      if (resizeRafRef.current) return;
      resizeRafRef.current = requestAnimationFrame(() => {
        resizeRafRef.current = 0;
        measure();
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
        syncIndicator();
      });
    };

    const safeComplete = () => {
      const controller = controllerRef.current;
      if (activeRef.current && controller) {
        try {
          // deterministic finalization; never strand scroll lock
          if (!tryFinalize(controller, true)) controller.finish(transitionRef.current);
        } catch {
          release(true);
        }
      } else {
        measure();
        syncIndicator();
      }
    };

    const onVisibility = () => {
      if (document.hidden) return; // hidden pauses rAF; safe-complete on return
      safeComplete();
    };
    const onPageShow = () => safeComplete();

    measure();
    syncIndicator();
    const raf = requestAnimationFrame(() => {
      measure();
      syncIndicator();
    });
    const timeout = window.setTimeout(() => {
      measure();
      syncIndicator();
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
      if (frame) cancelAnimationFrame(frame);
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
  }, [measure, syncIndicator, release, tryFinalize]);

  // react to disabled changes; complete + release any lock
  useEffect(() => {
    if (!disabled) return;
    if (activeRef.current) release(true);
    else syncIndicator();
  }, [disabled, release, syncIndicator]);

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
      indicatorRef.current = null;
      unlockScroll();
      if (wasActive) notify(false);
    };
  }, [notify, unlockScroll]);

  const effectiveIndicatorId = disabled ? null : indicatorBoundaryId;
  const effectiveIndicatorDirection = disabled ? null : indicatorDirectionState;

  return useMemo<CinematicSectionTransitionsApi>(
    () => ({
      transitionRef,
      activeBoundaryId,
      transitioning,
      indicatorBoundaryId: effectiveIndicatorId,
      indicatorDirection: effectiveIndicatorDirection,
      activeDirection,
      trigger,
      measure,
    }),
    [activeBoundaryId, transitioning, effectiveIndicatorId, effectiveIndicatorDirection, activeDirection, trigger, measure],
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
